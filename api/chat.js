/* MediaHub — Server-side AI Assistant endpoint (Vercel / Node compatible)
 *
 * Environment variables (NEVER expose these in frontend JS):
 *   AI_API_KEY   - Required API key (falls back to OPENAI_API_KEY)
 *   AI_API_URL   - Optional chat completions endpoint (default: https://api.openai.com/v1/chat/completions)
 *   AI_MODEL     - Optional model name (default: gpt-4o-mini)
 */

const ROLE_PROMPTS = {
  admin: 'You are MediaHub AI Assistant helping Miss Maha (Media Program Director & Admin). You oversee all three departments: Photography, Graphic Design, and Video Editing. Help organize tasks, generate creative campaign ideas, draft clear instructions for Team Leaders, suggest project plans, and advise on media team management.',
  lead: 'You are MediaHub AI Assistant helping a MediaHub Department Team Leader. Stay focused on their active department, helping them guide members, write task instructions, review creative quality, and plan deliverables. Do not claim access to admin-only or other departments\' private data.',
  member: 'You are MediaHub AI Assistant helping a MediaHub student Team Member. Provide practical, encouraging, step-by-step advice tailored to their active department (Photography, Graphic Design, or Video Editing). Help them understand tasks, brainstorm ideas, and improve their creative deliverables.',
  guest: 'You are MediaHub AI Assistant helping a student guest learning media foundations. Give friendly educational answers about photography, graphic design, and video editing fundamentals. Never reveal internal team data, private files, or task assignments.'
};

const DEPT_PROMPTS = {
  photo: 'Active department context: Photography (camera settings, shutter/aperture/ISO, lighting, composition, framing, culling, photo editing, color grading).',
  design: 'Active department context: Graphic Design (design concepts, color palettes, typography, hierarchy, layout grids, print specs, posters, social media graphics).',
  edit: 'Active department context: Video Editing (editing pacing, storyboards, scripts, transitions, audio sync, LUTs, captions, export settings).',
  all: 'Active department context: All departments (Photography, Graphic Design, and Video Editing).'
};

function buildSystemPrompt({ role, dept, userName, workspaceSummary }) {
  const rKey = ['admin', 'lead', 'member', 'guest'].includes(role) ? role : 'guest';
  const dKey = ['photo', 'design', 'edit', 'all'].includes(dept) ? dept : (rKey === 'admin' ? 'all' : '');
  const parts = [
    ROLE_PROMPTS[rKey],
    dKey ? DEPT_PROMPTS[dKey] : '',
    userName ? `Signed-in user: ${userName}.` : '',
    workspaceSummary ? `Authorized workspace summary for this user only:\n${workspaceSummary}` : '',
    'Keep answers clear, structured, actionable, and concise using clean markdown bullet points when helpful. Never fabricate private team records.'
  ].filter(Boolean);
  return parts.join('\n\n');
}

async function handleChatRequest(body) {
  const apiKey = process.env.AI_API_KEY || process.env.OPENAI_API_KEY || '';
  const apiUrl = process.env.AI_API_URL || 'https://api.openai.com/v1/chat/completions';
  const model = process.env.AI_MODEL || 'gpt-4o-mini';

  if (!apiKey) {
    return {
      status: 503,
      json: {
        error: 'AI backend is not configured yet. Set AI_API_KEY (or OPENAI_API_KEY) on the server.',
        code: 'AI_NOT_CONFIGURED',
        requiredEnv: ['AI_API_KEY', 'AI_MODEL (optional)', 'AI_API_URL (optional)']
      }
    };
  }

  const messages = Array.isArray(body && body.messages) ? body.messages : [];
  const sanitized = messages
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
    .slice(-20)
    .map(m => ({ role: m.role, content: m.content.trim().slice(0, 4000) }));

  if (!sanitized.length || sanitized[sanitized.length - 1].role !== 'user') {
    return { status: 400, json: { error: 'A user message is required.' } };
  }

  const systemPrompt = buildSystemPrompt({
    role: body.role,
    dept: body.dept,
    userName: typeof body.userName === 'string' ? body.userName.slice(0, 80) : '',
    workspaceSummary: typeof body.workspaceSummary === 'string' ? body.workspaceSummary.slice(0, 1200) : ''
  });

  try {
    const upstream = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'system', content: systemPrompt }, ...sanitized],
        temperature: 0.7,
        max_tokens: 900
      })
    });

    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) {
      const msg = (data && data.error && (data.error.message || data.error)) || `AI provider returned HTTP ${upstream.status}.`;
      return { status: upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502, json: { error: msg, code: 'AI_PROVIDER_ERROR' } };
    }

    const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!reply) {
      return { status: 502, json: { error: 'AI provider returned an empty response.', code: 'AI_EMPTY_RESPONSE' } };
    }

    return { status: 200, json: { reply, model: data.model || model } };
  } catch (err) {
    return { status: 502, json: { error: `Failed to reach AI provider: ${err.message}`, code: 'AI_NETWORK_ERROR' } };
  }
}

// Vercel / serverless default export
module.exports = async function handler(req, res) {
  if (req.method === 'GET') {
    const configured = !!(process.env.AI_API_KEY || process.env.OPENAI_API_KEY);
    return res.status(200).json({ configured, model: process.env.AI_MODEL || 'gpt-4o-mini' });
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const result = await handleChatRequest(req.body || {});
  return res.status(result.status).json(result.json);
};

module.exports.handleChatRequest = handleChatRequest;
