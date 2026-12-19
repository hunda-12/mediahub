/* MediaHub — Local Node.js Server (Static files + real /api/chat AI endpoint)
 *
 * Usage:
 *   set AI_API_KEY=your_api_key_here
 *   node server.js
 *
 * Serves the app at http://localhost:8000 with real server-side AI integration.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const { handleChatRequest } = require('./api/chat');

const PORT = Number(process.env.PORT) || 8000;
const ROOT = __dirname;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon'
};

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://localhost:${PORT}`);
  const pathname = urlObj.pathname;

  if (pathname === '/api/chat' && req.method === 'GET') {
    const configured = !!(process.env.AI_API_KEY || process.env.OPENAI_API_KEY);
    return sendJson(res, 200, { configured, model: process.env.AI_MODEL || 'gpt-4o-mini' });
  }

  if (pathname === '/api/chat' && req.method === 'POST') {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 200_000) req.destroy();
    });
    req.on('end', async () => {
      let body = {};
      try { body = raw ? JSON.parse(raw) : {}; } catch (e) { return sendJson(res, 400, { error: 'Invalid JSON body.' }); }
      const result = await handleChatRequest(body);
      return sendJson(res, result.status, result.json);
    });
    return;
  }

  // Static file serving
  let safePath = path.normalize(pathname === '/' ? '/index.html' : pathname).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(ROOT, safePath);
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Not found');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  const configured = !!(process.env.AI_API_KEY || process.env.OPENAI_API_KEY);
  console.log(`MediaHub running at http://localhost:${PORT}`);
  console.log(`AI backend (/api/chat): ${configured ? 'CONFIGURED (' + (process.env.AI_MODEL || 'gpt-4o-mini') + ')' : 'NOT CONFIGURED — set AI_API_KEY to enable live AI replies'}`);
});
