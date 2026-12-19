/* Media Hub — role-separated screens & reusable UI components
   Role separation is enforced by roleContext() from Store.getRoleContext():
   - admin  (Miss Maha): Oversight, Create Task, All Tasks, Submission Reviews, Join Requests, Team Management
   - lead   (Dept Lead): Dept Dashboard, Assigned Tasks, Available Tasks (view-only), Member Submissions, My Team
   - member (Member):    Member Dashboard, My Tasks, Available Tasks (claim), My Submissions
   - guest  (Guest):     Course & Application only */

const DURATIONS = { t1:'00:42', t2:'01:28', t3:'00:18', t4:'00:12', t5:'00:08', t6:'00:22', t7:'00:14', t8:'00:06' };

function av(p, size) {
  if (!p || !p.id) {
    return `<div class="av ${size || ''}" style="background:linear-gradient(145deg,#666,#333)">—</div>`;
  }
  const c = p.color || '#5b6b8c';
  return `<div class="av ${size || ''}" style="background:linear-gradient(145deg,${c},#22242c)">${esc(p.initials || '?')}</div>`;
}

function wfPill(ws) {
  const m = Store.WORKFLOW_META[ws] || Store.WORKFLOW_META.assigned_to_lead;
  return `<span class="pill wf-${m.cls}"><i class="d"></i>${esc(m.label)}</span>`;
}

function priorityPill(p) {
  const k = ['high','medium','low'].includes(p) ? p : 'medium';
  const lbl = { high:'High', medium:'Medium', low:'Low' }[k];
  return `<span class="pill prio-${k}">${lbl}</span>`;
}

function teamTag(key) {
  if (key === 'multi') return `<span class="tag multi">Multi-dept</span>`;
  const t = Store.getTeams()[key];
  if (!t) return '';
  return `<span class="tag ${key}">${esc(t.name)}</span>`;
}

function teamNameByKey(key) {
  if (key === 'multi') return 'Multiple departments';
  const t = Store.getTeams()[key];
  return t ? t.name : 'No department';
}

function userTeamSummary(u) {
  if (!u) return 'No department';
  if (Store.isAdmin(u)) return 'All departments';
  if (Store.isGuest(u)) return 'Guest';
  const ms = Store.userMemberships(u.id);
  if (!ms.length) return 'No department';
  return ms.map(m => `${teamNameByKey(m.deptId)}${m.deptRole === 'lead' ? ' (Lead)' : ''}`).join(' · ');
}

function userRoleBadge(u) {
  if (!u) return '';
  if (u.active === false) return `<span class="pill wf-revision">Deactivated</span>`;
  if (Store.isAdmin(u)) return `<span class="pill accent">Admin · Miss Maha</span>`;
  if (Store.isGuest(u)) return `<span class="pill todo">Guest</span>`;
  const hasLead = Store.leadDepts(u.id).length > 0;
  const hasMem = Store.memberDepts(u.id).length > 0;
  if (hasLead && hasMem) return `<span class="pill wf-adminrev">Leader & Member</span>`;
  if (hasLead) return `<span class="pill accent">Team Leader</span>`;
  if (hasMem) return `<span class="pill wf-progress">Team Member</span>`;
  return `<span class="pill todo">Unassigned</span>`;
}

function isLate(deadline) {
  return String(deadline || '').startsWith('Overdue');
}

function corners() { return `<div class="vf"><i></i><i></i><i></i><i></i></div>`; }

function emptyState(ic, title, desc, actionLabel, action, id) {
  return `<div class="empty">
    <div class="ic">${icon(ic)}</div>
    <div class="t">${esc(title)}</div>
    <div class="d">${esc(desc)}</div>
    ${actionLabel ? `<button class="btn sm" data-act="${action}" data-id="${esc(id || '')}">${esc(actionLabel)}</button>` : ''}
  </div>`;
}

/* Inline department switcher for multi-department users (keeps tasks & submissions separated per department) */
function deptSwitcherBar(ctx) {
  if (!ctx || ctx.isAdmin || ctx.isGuest || ctx.depts.length <= 1) return '';
  return `<div class="dept-switcher-bar">
    <span class="dsb-lbl">${icon('layers')} Active Department:</span>
    <div class="chips wrap" style="margin:0;padding:0">
      ${ctx.memberships.map(m => `
        <button class="chip ${ctx.activeDept === m.deptId ? 'on' : ''}" data-act="switchdept" data-id="${esc(m.deptId)}">
          ${esc(teamNameByKey(m.deptId))} <span class="n">${m.deptRole === 'lead' ? 'Lead' : 'Member'}</span>
        </button>`).join('')}
    </div>
  </div>`;
}

/* Scope helper strictly by active department for non-admins */
function deptWorkUnits(deptId) {
  if (!deptId) return [];
  if (deptId === 'all') return Store.allWorkUnits();
  return Store.allWorkUnits().filter(({ unit }) => unit.dept === deptId);
}

/* ---------------- SIGN IN ---------------- */
function signinView() {
  const people = Store.getPeople();
  const primaryIds = ['maha','nour','omar','youssef','ali','salma','jana','hamza'];
  const roleHint = (p) => {
    if (p.role === 'admin') return 'Admin · Director (Create, Review, Requests, Teams)';
    if (p.role === 'guest') return 'Guest · Course & Join Request only';
    const ms = Store.userMemberships(p.id);
    if (!ms.length) return 'Unassigned account';
    return ms.map(m => `${m.deptRole === 'lead' ? 'Team Leader' : 'Team Member'} · ${teamNameByKey(m.deptId)}`).join(' | ');
  };
  const primary = primaryIds.map(id => people.find(p => p.id === id)).filter(Boolean);
  const others = people.filter(p => !primaryIds.includes(p.id));

  return `
  <div class="auth">
    <div class="auth-top">
      <div class="brand">
        <div class="logo">${icon('aperture')}</div>
        <div class="word">Media<em>Hub</em></div>
      </div>
      <button class="theme-sw" data-act="theme" data-id="toggle" aria-label="Switch theme">${icon(state.theme === 'dark' ? 'sun' : 'moon')}</button>
    </div>

    <div class="auth-head">
      <span class="kicker">School media team</span>
      <h1>Where the<br><em>media team</em><br>ships.</h1>
      <p>Role-separated workspaces for Miss Maha, Department Team Leaders, and Team Members across Photography, Graphic Design, and Video Editing.</p>
    </div>

    <button class="reel-tile" data-act="noop">
      <img src="assets/img/shoot-concert.jpg" alt="">
      <div class="rv"></div>
      <span class="ed-chip" style="position:absolute;top:12px;right:12px"><i></i>REC</span>
      <span class="rp"><span class="pl">${icon('play')}</span> Showreel · 1:12</span>
    </button>

    <div class="auth-card">
      <div class="eyebrow" style="padding:4px 8px 6px">Sign in with a demo account</div>
      ${primary.map(p => `
        <button class="acct ${p.active === false ? 'is-inactive' : ''}" data-act="signin" data-id="${esc(p.id)}" ${p.active === false ? 'disabled' : ''}>
          ${av(p)}
          <div class="grow">
            <div class="nm">${esc(p.name)}${p.active === false ? ' <span class="pill wf-revision" style="margin-left:6px">Deactivated</span>' : ''}</div>
            <div class="rl">${esc(roleHint(p))}</div>
          </div>
          <div class="go">${icon('chevR')}</div>
        </button>`).join('')}

      ${others.length ? `
        <button class="acct-more-btn" data-act="toggleallaccts">
          ${state.showAllAccts ? 'Hide' : 'Show'} ${others.length} more accounts (${others.map(x => x.name.split(' ')[0]).slice(0, 3).join(', ')}${others.length > 3 ? '…' : ''})
          ${icon(state.showAllAccts ? 'arrowUp' : 'arrowDown')}
        </button>
        ${state.showAllAccts ? others.map(p => `
          <button class="acct ${p.active === false ? 'is-inactive' : ''}" data-act="signin" data-id="${esc(p.id)}" ${p.active === false ? 'disabled' : ''}>
            ${av(p)}
            <div class="grow">
              <div class="nm">${esc(p.name)}${p.active === false ? ' <span class="pill wf-revision" style="margin-left:6px">Deactivated</span>' : ''}</div>
              <div class="rl">${esc(roleHint(p))}</div>
            </div>
            <div class="go">${icon('chevR')}</div>
          </button>`).join('') : ''}` : ''}
    </div>

    <div class="auth-foot">Prototype build · localStorage persistence · not real authentication.</div>
  </div>`;
}

/* ============================================================
   ROLE-DISPATCHED DASHBOARD (/dashboard)
   ============================================================ */
function dashboardView() {
  const ctx = roleContext();
  if (ctx.isAdmin) return adminDashboardView(ctx);
  if (ctx.isGuest) return courseView();
  if (ctx.activeRole === 'lead') return leaderDashboardView(ctx);
  if (ctx.activeRole === 'member') return memberDashboardView(ctx);
  return `<div class="screen">${emptyState('users', 'No department assigned yet', 'Miss Maha reviews Join Requests and assigns accounts to Photography, Graphic Design, or Video Editing.', 'Open Settings', 'go', '/settings')}</div>`;
}

/* ---------------- 1. MISS MAHA DASHBOARD (Admin Only) ---------------- */
function adminDashboardView(ctx) {
  const allTasks = Store.getTasks();
  const units = Store.allWorkUnits();
  const awaitingReview = units.filter(x => x.unit.workflowStatus === 'forwarded_to_admin').length;
  const joinReqs = Store.getRequests().length;
  const memberCount = new Set(Store.getMemberships().map(m => m.userId)).size;
  const activity = Store.getActivity().slice(0, 6);

  return `
  <div class="screen" style="padding-top:4px">
    <div class="page-head">
      <div>
        <div class="eyebrow">Administrator · Miss Maha</div>
        <h1 class="ed-display">Dashboard<em style="color:var(--accent)">.</em></h1>
        <p class="ed-sub">Create tasks, review leader-approved submissions, approve student requests, and manage all three departments.</p>
      </div>
      <button class="btn primary" data-nav="/create-task">${icon('plus')} Create Task</button>
    </div>

    <div class="role-kpi-grid admin-kpis">
      <button class="ast ast-btn" data-nav="/all-tasks">
        <div class="n">${allTasks.length}</div>
        <div class="k">Total Tasks</div>
        <div class="dl">${icon('tasks')} all tasks</div>
      </button>
      <button class="ast ast-btn accent-kpi" data-nav="/submission-reviews">
        <div class="n" style="color:var(--accent)">${awaitingReview}</div>
        <div class="k">Pending Reviews</div>
        <div class="dl">${icon('shield')} final approval</div>
      </button>
      <button class="ast ast-btn" data-nav="/join-requests">
        <div class="n">${joinReqs}</div>
        <div class="k">Join Requests</div>
        <div class="dl">${icon('userPlus')} new students</div>
      </button>
      <button class="ast ast-btn" data-nav="/team-management">
        <div class="n" style="color:#7c4dd6">${memberCount}</div>
        <div class="k">Team Members</div>
        <div class="dl">${icon('users')} all departments</div>
      </button>
    </div>

    ${awaitingReview ? `
    <button class="banner-alert lead" style="margin-top:14px" data-nav="/submission-reviews">
      ${icon('shield')}
      <div class="grow">
        <b>${awaitingReview} submission${awaitingReview === 1 ? '' : 's'} ready for your final approval</b>
        <span>Open Submission Reviews to preview files, read Team Leader feedback, approve, or request revisions.</span>
      </div>
      ${icon('chevR')}
    </button>` : ''}

    <div class="dash-2col" style="margin-top:16px">
      <div>
        <div class="section-head" style="margin-top:0">
          <div class="lbl">Overall Department Activity</div>
          <a class="link" data-nav="/team-management">Team Management (${memberCount}) ${icon('chevR')}</a>
        </div>
        <div class="card" style="padding:2px 0">
          ${Store.getDeptOrder().map(k => {
            const ds = units.filter(x => x.unit.dept === k);
            const done = ds.filter(x => x.unit.workflowStatus === 'approved').length;
            const fwd = ds.filter(x => x.unit.workflowStatus === 'forwarded_to_admin').length;
            const inProg = ds.filter(x => x.unit.workflowStatus === 'in_progress').length;
            const pct = ds.length ? Math.round((done / ds.length) * 100) : 0;
            const lead = Store.getDeptLeader(k);
            const memCnt = new Set(Store.getMemberships().filter(m => m.deptId === k).map(m => m.userId)).size;
            return `<div class="team-stat">
              <div class="r1">${lead ? av(lead, 'sm') : ''}<span class="nm">${esc(teamNameByKey(k))}</span><span class="n">${pct}%</span></div>
              <div class="bar ${pct > 70 ? 'ok' : ''}"><i style="width:${pct}%"></i></div>
              <div class="r2"><span>${done}/${ds.length} approved · ${inProg} in progress · ${memCnt} members</span><span>${fwd} awaiting final review</span></div>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div>
        <div class="section-head" style="margin-top:0">
          <div class="lbl">Recent Activity</div>
        </div>
        <div class="card pad" style="padding:6px 14px">
          ${activity.map(a => {
            const p = P(a.who);
            return `<div class="comment">${av(p, 'sm')}
              <div style="flex:1;min-width:0"><div class="who">${esc(p.name.split(' ')[0])} <span class="when">${esc(a.when)}</span></div>
              <div class="txt">${esc(a.text)}</div></div></div>`;
          }).join('')}
        </div>
      </div>
    </div>

    <div class="section-head">
      <div class="lbl">Active Tree Tasks</div>
      <a class="link" data-nav="/all-tasks">All Tasks ${icon('chevR')}</a>
    </div>
    <div class="task-list-grid">
      ${allTasks.filter(t => t.type === 'tree').map(t => taskSummaryCard(t, ctx)).join('')}
    </div>
  </div>`;
}

/* ---------------- 2. TEAM LEADER DASHBOARD (Dept Scoped) ---------------- */
function leaderDashboardView(ctx) {
  const deptId = ctx.activeDept;
  const units = deptWorkUnits(deptId);
  const waitingPublish = units.filter(x => x.unit.workflowStatus === 'assigned_to_lead');
  const available = units.filter(x => x.unit.workflowStatus === 'available');
  const claimed = units.filter(x => x.unit.workflowStatus === 'in_progress');
  const waitingReview = units.filter(x => x.unit.workflowStatus === 'submitted');
  const forwarded = units.filter(x => x.unit.workflowStatus === 'forwarded_to_admin');
  const revisions = units.filter(x => x.unit.workflowStatus === 'leader_revision' || x.unit.workflowStatus === 'admin_revision');
  const memberCount = new Set(Store.getMemberships().filter(m => m.deptId === deptId && m.deptRole === 'member').map(m => m.userId)).size;

  const urgent = [...waitingReview, ...waitingPublish, ...revisions].slice(0, 5);

  return `
  <div class="screen" style="padding-top:4px">
    <div class="page-head">
      <div>
        <div class="eyebrow">Team Leader · ${esc(teamNameByKey(deptId))}</div>
        <h1 class="ed-display">Dashboard<em style="color:var(--accent)">.</em></h1>
        <p class="ed-sub">Distribute tasks from Miss Maha, monitor claimed work, review member submissions, and forward approved work.</p>
      </div>
      ${teamTag(deptId)}
    </div>

    ${deptSwitcherBar(ctx)}

    <div class="role-kpi-grid admin-kpis">
      <button class="ast ast-btn" data-nav="/assigned-tasks">
        <div class="n">${units.length}</div>
        <div class="k">Received from Miss Maha</div>
        <div class="dl">${icon('tasks')} total dept items</div>
      </button>
      <button class="ast ast-btn accent-kpi" data-nav="/assigned-tasks">
        <div class="n" style="color:var(--accent)">${waitingPublish.length}</div>
        <div class="k">Waiting to Distribute</div>
        <div class="dl">${icon('send')} publish to team</div>
      </button>
      <button class="ast ast-btn" data-nav="/available-tasks">
        <div class="n" style="color:#0f9b8e">${available.length}</div>
        <div class="k">Available Tasks</div>
        <div class="dl">${icon('inbox')} open for members</div>
      </button>
      <button class="ast ast-btn" data-nav="/assigned-tasks">
        <div class="n" style="color:#5b9cff">${claimed.length}</div>
        <div class="k">Claimed by Members</div>
        <div class="dl">${icon('users')} in progress</div>
      </button>
      <button class="ast ast-btn accent-kpi" data-nav="/member-submissions">
        <div class="n" style="color:#f5a623">${waitingReview.length}</div>
        <div class="k">Submissions to Review</div>
        <div class="dl">${icon('eye')} action needed</div>
      </button>
      <button class="ast ast-btn" data-nav="/member-submissions">
        <div class="n" style="color:#7c4dd6">${forwarded.length}</div>
        <div class="k">Forwarded to Miss Maha</div>
        <div class="dl">${icon('checkCircle')} awaiting final approval</div>
      </button>
    </div>

    ${(waitingReview.length || waitingPublish.length) ? `
    <button class="banner-alert lead" style="margin-top:14px" data-nav="${waitingReview.length ? '/member-submissions' : '/assigned-tasks'}">
      ${icon('tasks')}
      <div class="grow">
        <b>${waitingReview.length} member submission${waitingReview.length === 1 ? '' : 's'} waiting for review · ${waitingPublish.length} task${waitingPublish.length === 1 ? '' : 's'} ready to publish</b>
        <span>Review submitted work or publish Miss Maha’s assignments to your ${esc(teamNameByKey(deptId))} team.</span>
      </div>
      ${icon('chevR')}
    </button>` : ''}

    <div class="section-head">
      <div class="lbl">Leader Action Queue (${esc(teamNameByKey(deptId))})</div>
      <a class="link" data-nav="/assigned-tasks">Assigned Tasks ${icon('chevR')}</a>
    </div>
    ${urgent.length
      ? urgent.map(({ unit, parent }) => workUnitRow(unit, parent)).join('')
      : emptyState('checkCircle', 'Department queue is clear', 'All assigned tasks are published and all submitted work has been reviewed.', 'View My Team (' + memberCount + ')', 'go', '/my-team')}
  </div>`;
}

/* ---------------- 3. MEMBER DASHBOARD (Dept Scoped) ---------------- */
function memberDashboardView(ctx) {
  const deptId = ctx.activeDept;
  const u = ctx.user;
  const units = deptWorkUnits(deptId);
  const myAssigned = units.filter(x => x.unit.assignee === u.id);
  const myActive = myAssigned.filter(x => x.unit.workflowStatus === 'in_progress');
  const myRevisions = myAssigned.filter(x => x.unit.workflowStatus === 'leader_revision' || x.unit.workflowStatus === 'admin_revision');
  const mySubmitted = myAssigned.filter(x => ['submitted','forwarded_to_admin'].includes(x.unit.workflowStatus));
  const myApproved = myAssigned.filter(x => x.unit.workflowStatus === 'approved');
  const available = units.filter(x => x.unit.workflowStatus === 'available' && !x.unit.assignee);

  return `
  <div class="screen" style="padding-top:4px">
    <div class="page-head">
      <div>
        <div class="eyebrow">Team Member · ${esc(teamNameByKey(deptId))}</div>
        <h1 class="ed-display">Welcome, <em>${esc(u.name.split(' ')[0])}</em>.</h1>
        <p class="ed-sub">Claim available tasks in ${esc(teamNameByKey(deptId))}, submit completed work, and track feedback.</p>
      </div>
      <button class="btn primary" data-nav="/available-tasks">${icon('inbox')} Browse Available (${available.length})</button>
    </div>

    ${deptSwitcherBar(ctx)}

    ${myRevisions.length ? `
    <button class="banner-alert revision" data-nav="/my-submissions">
      ${icon('clock')}
      <div class="grow">
        <b>${myRevisions.length} submission${myRevisions.length === 1 ? '' : 's'} returned for revision</b>
        <span>Open My Submissions or task details to read feedback and upload a revised version.</span>
      </div>
      ${icon('chevR')}
    </button>` : ''}

    <div class="role-kpi-grid">
      <button class="ast ast-btn" data-nav="/my-tasks">
        <div class="n" style="color:#5b9cff">${myActive.length}</div>
        <div class="k">My Active Tasks</div>
        <div class="dl">${icon('tasks')} claimed by you</div>
      </button>
      <button class="ast ast-btn accent-kpi" data-nav="/available-tasks">
        <div class="n" style="color:#0f9b8e">${available.length}</div>
        <div class="k">Available to Claim</div>
        <div class="dl">${icon('inbox')} in ${esc(teamNameByKey(deptId))}</div>
      </button>
      <button class="ast ast-btn" data-nav="/my-submissions">
        <div class="n" style="color:#f5a623">${mySubmitted.length}</div>
        <div class="k">In Review</div>
        <div class="dl">${icon('clock')} leader / Miss Maha</div>
      </button>
      <button class="ast ast-btn" data-nav="/my-submissions">
        <div class="n" style="color:#1f9d63">${myApproved.length}</div>
        <div class="k">Completed</div>
        <div class="dl">${icon('checkCircle')} final approved</div>
      </button>
    </div>

    <div class="section-head">
      <div class="lbl">My Claimed Tasks (${esc(teamNameByKey(deptId))})</div>
      <a class="link" data-nav="/my-tasks">All My Tasks ${icon('chevR')}</a>
    </div>
    ${myAssigned.filter(x => x.unit.workflowStatus !== 'approved').length
      ? myAssigned.filter(x => x.unit.workflowStatus !== 'approved').slice(0, 5).map(({ unit, parent }) => workUnitRow(unit, parent)).join('')
      : emptyState('tasks', 'No active tasks yet', 'Browse Available Tasks to claim your next assignment in ' + teamNameByKey(deptId) + '.', 'Available Tasks', 'go', '/available-tasks')}

    <div class="section-head">
      <div class="lbl">Open to Claim in ${esc(teamNameByKey(deptId))}</div>
      <a class="link" data-nav="/available-tasks">View All ${icon('chevR')}</a>
    </div>
    ${available.length
      ? `<div class="avail-grid">${available.slice(0, 3).map(({ unit, parent }) => renderAvailableCard(unit, parent, ctx)).join('')}</div>`
      : emptyState('checkCircle', 'No open tasks right now', 'When your Team Leader publishes a new task for ' + teamNameByKey(deptId) + ', it will appear here.', '', '', '')}
  </div>`;
}

function workUnitRow(unit, parent) {
  const link = Store.unitLink(unit, parent);
  const late = isLate(unit.deadline);
  return `<button class="task-row" data-nav="${link}">
    <div class="wr-dot wf-${(Store.WORKFLOW_META[unit.workflowStatus] || {}).cls || 'todo'}"></div>
    <div class="grow">
      <div class="t">${esc(unit.title)}</div>
      <div class="m">
        ${teamTag(unit.dept)}
        ${parent ? `<span class="sep"></span><span class="parent-tag">↳ ${esc(parent.title)}</span>` : ''}
      </div>
    </div>
    <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
      ${wfPill(unit.workflowStatus)}
      <span class="due ${late ? 'late' : ''}">${esc(unit.deadline)}</span>
    </div>
  </button>`;
}

/* ============================================================
   MISS MAHA: CREATE TASK DEDICATED PAGE (/create-task)
   ============================================================ */
function createTaskPageView() {
  const ctx = roleContext();
  if (!Store.can.canCreateTask(ctx.user)) return '';
  if (!state.compose) initComposeDraft();
  const c = state.compose;
  const depts = Store.getDeptOrder();
  const leadNameFor = (d) => {
    const l = Store.getDeptLeader(d);
    return l ? l.name : 'No lead assigned yet';
  };
  const validSubs = c.subtasks.filter(s => s.title.trim());
  const canSubmit = c.title.trim() && (c.type === 'normal' || validSubs.length > 0);

  return `
  <div class="screen" style="max-width:860px;margin:0 auto">
    <header style="padding:10px 0 4px">
      <span class="kicker">Miss Maha · Create & Assign</span>
      <h1 class="ed-display" style="margin-top:8px">Create Task<em style="color:var(--accent)">.</em></h1>
      <p class="ed-sub">Create a single-department Normal Task or a multi-department Tree Task. Tasks are routed directly to the assigned Team Leader(s).</p>
    </header>

    <div class="card pad create-task-card" style="margin-top:16px">
      <label class="fl" for="cTitle">Task Title</label>
      <input class="fi" id="cTitle" data-act="ctitle" placeholder="e.g. School Annual Event Coverage" value="${esc(c.title)}" autocomplete="off" />

      <label class="fl" for="cDesc">Description / Original Instructions</label>
      <textarea class="fi ta" id="cDesc" data-act="cdesc" placeholder="Full brief, deliverables, sizes, locations, and expectations…">${esc(c.desc)}</textarea>

      <label class="fl">Task Type</label>
      <div class="type-cards">
        <button type="button" class="type-card ${c.type === 'normal' ? 'on' : ''}" data-act="composetype" data-id="normal">
          <span class="tc-ic">${icon('file')}</span>
          <span class="tc-t">Normal Task</span>
          <span class="tc-d">One task assigned to one department / Team Leader.</span>
          <span class="tc-check">${icon('check')}</span>
        </button>
        <button type="button" class="type-card ${c.type === 'tree' ? 'on' : ''}" data-act="composetype" data-id="tree">
          <span class="tc-ic">${icon('tasks')}</span>
          <span class="tc-t">Tree Task</span>
          <span class="tc-d">Parent task with unlimited subtasks across multiple departments & leaders.</span>
          <span class="tc-check">${icon('check')}</span>
        </button>
      </div>

      <div class="form-row-2">
        <div>
          <label class="fl" for="cPrio">Priority</label>
          <select class="fi" id="cPrio" data-act="composeprio">
            <option value="high" ${c.priority === 'high' ? 'selected' : ''}>High</option>
            <option value="medium" ${c.priority === 'medium' ? 'selected' : ''}>Medium</option>
            <option value="low" ${c.priority === 'low' ? 'selected' : ''}>Low</option>
          </select>
        </div>
        <div>
          <label class="fl" for="cDue">Deadline</label>
          <input class="fi" id="cDue" type="date" data-act="composedue" value="${esc(c.due)}" />
        </div>
      </div>

      <label class="fl">Brief Attachments <span class="opt">optional</span></label>
      <label class="file-drop">
        <input type="file" id="cFiles" multiple data-act="composefiles" />
        ${icon('upload')}
        <span>Attach brief PDFs, reference images, or docs</span>
      </label>
      ${c.attachments.length ? `<div class="staged-list">${c.attachments.map((f, i) => `
        <div class="staged-item">
          ${f.src ? `<img src="${esc(f.src)}" alt="">` : `<div class="si-ic">${icon('file')}</div>`}
          <div class="grow"><b>${esc(f.name)}</b><span>${esc(f.size || '')}</span></div>
          <button type="button" class="icon-btn sm" data-act="composeremfile" data-id="${i}">${icon('x')}</button>
        </div>`).join('')}</div>` : ''}

      ${c.type === 'normal' ? `
      <label class="fl" for="cDept">Assigned Department / Team Leader</label>
      <select class="fi" id="cDept" data-act="composedept">
        ${depts.map(d => `<option value="${d}" ${c.dept === d ? 'selected' : ''}>${esc(teamNameByKey(d))} — Lead: ${esc(leadNameFor(d))}</option>`).join('')}
      </select>
      <div class="hint">${icon('send')} Sent directly to <b>${esc(leadNameFor(c.dept))}</b> to review and publish to Available Tasks.</div>
      ` : `
      <div class="sub-builder-head">
        <label class="fl" style="margin:0">Subtasks (${c.subtasks.length}) — edit, remove, or add unlimited subtasks</label>
        <button type="button" class="btn sm primary" data-act="addsubdraft">${icon('plus')} Add Subtask</button>
      </div>
      <div class="sub-builder">
        ${c.subtasks.map((s, idx) => `
          <div class="sb-card">
            <div class="sb-top">
              <span class="pill accent">Subtask ${idx + 1}</span>
              <span class="sb-lead">${icon('users')} Leader: <b>${esc(leadNameFor(s.dept))}</b></span>
              ${c.subtasks.length > 1 ? `<button type="button" class="btn sm danger-outline" data-act="removesubdraft" data-id="${idx}">${icon('trash')} Remove</button>` : ''}
            </div>
            <input class="fi" data-act="subdrafttitle" data-idx="${idx}" placeholder="Subtask title (e.g. Photograph the event)" value="${esc(s.title)}" />
            <textarea class="fi ta" style="min-height:64px;margin-top:8px" data-act="subdraftdesc" data-idx="${idx}" placeholder="Subtask instructions…">${esc(s.desc)}</textarea>
            <div class="form-row-2" style="margin-top:8px">
              <div>
                <label class="fl" style="margin-top:4px">Department</label>
                <select class="fi" data-act="subdraftdept" data-idx="${idx}">
                  ${depts.map(d => `<option value="${d}" ${s.dept === d ? 'selected' : ''}>${esc(teamNameByKey(d))}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="fl" style="margin-top:4px">Priority</label>
                <select class="fi" data-act="subdraftprio" data-idx="${idx}">
                  <option value="high" ${s.priority === 'high' ? 'selected' : ''}>High</option>
                  <option value="medium" ${s.priority === 'medium' ? 'selected' : ''}>Medium</option>
                  <option value="low" ${s.priority === 'low' ? 'selected' : ''}>Low</option>
                </select>
              </div>
            </div>
            <label class="fl" style="margin-top:8px">Subtask Deadline <span class="opt">optional — defaults to parent deadline</span></label>
            <input class="fi" type="date" data-act="subdraftdue" data-idx="${idx}" value="${esc(s.due)}" />
          </div>
        `).join('')}
      </div>
      <div class="hint">${icon('tasks')} Each Team Leader receives only the subtasks assigned to their department and manages them independently.</div>
      `}

      <div class="wp-actions" style="margin-top:20px;padding-top:16px;border-top:1px solid var(--line)">
        <button type="button" class="btn" data-nav="/dashboard">Cancel</button>
        <button type="button" class="btn primary" id="cCreate" data-act="composecreate" ${canSubmit ? '' : 'disabled'}>
          ${icon('send')} ${c.type === 'tree' ? 'Create Tree Task & Send to Leaders' : 'Create Task & Send to Team Leader'}
        </button>
      </div>
    </div>
  </div>`;
}

/* ============================================================
   MISS MAHA: ALL TASKS (/all-tasks)
   ============================================================ */
function allTasksView() {
  const ctx = roleContext();
  if (!ctx.isAdmin) return '';
  const all = Store.getTasks();
  const teamFiltered = state.team === 'all' ? all : all.filter(t => {
    if (t.type === 'tree') return (t.subtasks || []).some(s => s.dept === state.team);
    return t.dept === state.team;
  });

  const f = state.filter || 'all';
  let list = teamFiltered;
  if (f === 'tree') list = teamFiltered.filter(t => t.type === 'tree');
  else if (f === 'normal') list = teamFiltered.filter(t => t.type === 'normal');
  else if (f === 'awaiting') list = teamFiltered.filter(t => t.workflowStatus === 'forwarded_to_admin' || (t.subtasks || []).some(s => s.workflowStatus === 'forwarded_to_admin'));
  else if (f === 'lead') list = teamFiltered.filter(t => t.workflowStatus === 'assigned_to_lead' || (t.subtasks || []).some(s => s.workflowStatus === 'assigned_to_lead'));
  else if (f === 'done') list = teamFiltered.filter(t => t.workflowStatus === 'approved');

  const counts = {
    all: teamFiltered.length,
    tree: teamFiltered.filter(t => t.type === 'tree').length,
    normal: teamFiltered.filter(t => t.type === 'normal').length,
    lead: teamFiltered.filter(t => t.workflowStatus === 'assigned_to_lead' || (t.subtasks || []).some(s => s.workflowStatus === 'assigned_to_lead')).length,
    awaiting: teamFiltered.filter(t => t.workflowStatus === 'forwarded_to_admin' || (t.subtasks || []).some(s => s.workflowStatus === 'forwarded_to_admin')).length,
    done: teamFiltered.filter(t => t.workflowStatus === 'approved').length
  };

  return `
  <header style="padding:10px 0 4px;display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap">
    <div>
      <span class="kicker">Miss Maha · All Departments</span>
      <h1 class="ed-display" style="margin-top:8px">All Tasks<em style="color:var(--accent)">.</em></h1>
      <p class="ed-sub">${all.length} parent & normal tasks across Photography, Graphic Design, and Video Editing.</p>
    </div>
    <button class="btn primary" data-nav="/create-task">${icon('plus')} Create Task</button>
  </header>

  <div class="segment wrap-seg" style="margin-top:16px">
    ${[['all','All'],['tree','Tree Tasks'],['normal','Normal'],['lead','With Leads'],['awaiting','Awaiting Final Approval'],['done','Completed']].map(([k, lbl]) =>
      `<button class="${f === k ? 'on' : ''}" data-act="filter" data-id="${k}">${lbl} <span style="opacity:.55">${counts[k]}</span></button>`
    ).join('')}
  </div>

  <div class="chips wrap" style="margin-top:12px">
    <button class="chip ${state.team === 'all' ? 'on' : ''}" data-act="teamfilter" data-id="all">All departments</button>
    ${Store.getDeptOrder().map(d => `<button class="chip ${state.team === d ? 'on' : ''}" data-act="teamfilter" data-id="${d}">${esc(teamNameByKey(d))}</button>`).join('')}
  </div>

  <div class="task-list-grid" style="margin-top:16px">
    ${list.length ? list.map(t => taskSummaryCard(t, ctx)).join('') : emptyState('tasks', 'No tasks match', 'Create a new task or adjust your filters.', 'Create Task', 'go', '/create-task')}
  </div>`;
}

/* ============================================================
   TEAM LEADER: ASSIGNED TASKS (/assigned-tasks)
   ============================================================ */
function assignedTasksView() {
  const ctx = roleContext();
  if (ctx.activeRole !== 'lead') return '';
  const deptId = ctx.activeDept;
  const units = deptWorkUnits(deptId);
  const f = state.filter || 'all';

  let list = units;
  if (f === 'publish') list = units.filter(x => x.unit.workflowStatus === 'assigned_to_lead');
  else if (f === 'available') list = units.filter(x => x.unit.workflowStatus === 'available');
  else if (f === 'claimed') list = units.filter(x => x.unit.workflowStatus === 'in_progress');
  else if (f === 'review') list = units.filter(x => x.unit.workflowStatus === 'submitted');
  else if (f === 'revision') list = units.filter(x => x.unit.workflowStatus === 'leader_revision' || x.unit.workflowStatus === 'admin_revision');
  else if (f === 'forwarded') list = units.filter(x => x.unit.workflowStatus === 'forwarded_to_admin');
  else if (f === 'done') list = units.filter(x => x.unit.workflowStatus === 'approved');

  const cnt = (fn) => units.filter(fn).length;

  return `
  <header style="padding:10px 0 4px">
    <span class="kicker">Team Leader · ${esc(teamNameByKey(deptId))}</span>
    <h1 class="ed-display" style="margin-top:8px">Assigned Tasks<em style="color:var(--accent)">.</em></h1>
    <p class="ed-sub">Only tasks & Tree Task subtasks assigned to ${esc(teamNameByKey(deptId))}. Add instructions and publish them to Available Tasks.</p>
  </header>

  ${deptSwitcherBar(ctx)}

  <div class="segment wrap-seg" style="margin-top:14px">
    ${[
      ['all', 'All', units.length],
      ['publish', 'Waiting to Publish', cnt(x => x.unit.workflowStatus === 'assigned_to_lead')],
      ['available', 'Available', cnt(x => x.unit.workflowStatus === 'available')],
      ['claimed', 'Claimed', cnt(x => x.unit.workflowStatus === 'in_progress')],
      ['review', 'Needs Review', cnt(x => x.unit.workflowStatus === 'submitted')],
      ['revision', 'Revision', cnt(x => x.unit.workflowStatus === 'leader_revision' || x.unit.workflowStatus === 'admin_revision')],
      ['forwarded', 'At Miss Maha', cnt(x => x.unit.workflowStatus === 'forwarded_to_admin')],
      ['done', 'Approved', cnt(x => x.unit.workflowStatus === 'approved')]
    ].map(([k, lbl, n]) => `<button class="${f === k ? 'on' : ''}" data-act="filter" data-id="${k}">${lbl} <span style="opacity:.55">${n}</span></button>`).join('')}
  </div>

  <div class="task-list-grid" style="margin-top:16px">
    ${list.length ? list.map(({ unit, parent }) => workUnitCard(unit, parent, ctx)).join('') : emptyState('tasks', 'No tasks in this queue', 'Switch tabs to view other tasks in ' + teamNameByKey(deptId) + '.', 'Show All', 'filter', 'all')}
  </div>`;
}

/* ============================================================
   TEAM LEADER: MEMBER SUBMISSIONS (/member-submissions)
   ============================================================ */
function memberSubmissionsView() {
  const ctx = roleContext();
  if (ctx.activeRole !== 'lead') return '';
  const deptId = ctx.activeDept;
  const units = deptWorkUnits(deptId);
  const f = state.leadSubTab || 'review';

  const toReview = units.filter(x => x.unit.workflowStatus === 'submitted');
  const revisions = units.filter(x => x.unit.workflowStatus === 'leader_revision' || x.unit.workflowStatus === 'admin_revision');
  const forwarded = units.filter(x => x.unit.workflowStatus === 'forwarded_to_admin');
  const approved = units.filter(x => x.unit.workflowStatus === 'approved');
  const shown = f === 'review' ? toReview : f === 'revision' ? revisions : f === 'forwarded' ? forwarded : approved;

  return `
  <header style="padding:10px 0 4px">
    <span class="kicker">Team Leader · ${esc(teamNameByKey(deptId))}</span>
    <h1 class="ed-display" style="margin-top:8px">Member Submissions<em style="color:var(--accent)">.</em></h1>
    <p class="ed-sub">Review work submitted by ${esc(teamNameByKey(deptId))} members. Approve to forward to Miss Maha, or request revisions.</p>
  </header>

  ${deptSwitcherBar(ctx)}

  <div class="segment wrap-seg" style="margin-top:14px">
    <button class="${f === 'review' ? 'on' : ''}" data-act="leadsubtab" data-id="review">Waiting for Review <span style="opacity:.55">${toReview.length}</span></button>
    <button class="${f === 'revision' ? 'on' : ''}" data-act="leadsubtab" data-id="revision">Revision <span style="opacity:.55">${revisions.length}</span></button>
    <button class="${f === 'forwarded' ? 'on' : ''}" data-act="leadsubtab" data-id="forwarded">Forwarded to Miss Maha <span style="opacity:.55">${forwarded.length}</span></button>
    <button class="${f === 'approved' ? 'on' : ''}" data-act="leadsubtab" data-id="approved">Approved <span style="opacity:.55">${approved.length}</span></button>
  </div>

  <div class="review-list" style="margin-top:16px">
    ${shown.length ? shown.map(({ unit, parent }) => {
      const subs = unit.submissions || [];
      const latest = subs.length ? subs[subs.length - 1] : null;
      const member = unit.assignee ? Store.getUser(unit.assignee) : null;
      const pId = parent ? parent.id : unit.id;
      const sId = parent ? unit.id : '';
      const canReview = Store.can.canReviewMemberSubmission(ctx.user, unit);

      return `<article class="review-card card pad">
        <div class="rvc-top">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            ${teamTag(unit.dept)}
            ${parent ? `<span class="tag tree">Subtask</span>` : `<span class="tag">Normal Task</span>`}
            ${wfPill(unit.workflowStatus)}
          </div>
          <button class="btn ghost sm" data-nav="${Store.unitLink(unit, parent)}">Full history ${icon('chevR')}</button>
        </div>
        ${parent ? `<div class="ac-parent" style="margin-top:8px">${icon('tasks')} Parent task: <b>${esc(parent.title)}</b></div>` : ''}
        <h3 class="rvc-title">${esc(unit.title)}</h3>
        <div class="rvc-meta-grid">
          <div><span class="k">Member</span><span class="v">${member ? esc(member.name) : '—'}</span></div>
          <div><span class="k">Version</span><span class="v">${latest ? 'v' + latest.version : '—'}</span></div>
          <div><span class="k">Submitted</span><span class="v">${latest ? esc(latest.at) : '—'}</span></div>
          <div><span class="k">Deadline</span><span class="v">${esc(unit.deadline)}</span></div>
        </div>
        ${latest ? `<div class="rvc-sub-note"><b>Member note:</b> ${esc(latest.note)}</div>` : ''}
        ${latest && (latest.files || []).length ? renderAttachmentList(latest.files) : ''}

        ${canReview ? `
        <div style="margin-top:12px">
          <textarea class="fi ta" style="min-height:68px" id="lrNote_${esc(unit.id)}" placeholder="Write feedback (required when requesting revision)…"></textarea>
          <div class="wp-actions">
            <button class="btn primary" data-act="leadreviewcard" data-decision="approve" data-task="${esc(pId)}" data-sub="${esc(sId)}" data-noteel="lrNote_${esc(unit.id)}">${icon('check')} Approve & Forward to Miss Maha</button>
            <button class="btn danger-outline" data-act="leadreviewcard" data-decision="revision" data-task="${esc(pId)}" data-sub="${esc(sId)}" data-noteel="lrNote_${esc(unit.id)}">${icon('clock')} Request Revision</button>
          </div>
        </div>` : ''}
      </article>`;
    }).join('') : emptyState('checkCircle', 'No submissions in this tab', 'Member submissions for ' + teamNameByKey(deptId) + ' appear here automatically.', '', '', '')}
  </div>`;
}

/* ============================================================
   MEMBER: MY TASKS (/my-tasks)
   ============================================================ */
function myTasksView() {
  const ctx = roleContext();
  if (ctx.activeRole !== 'member') return '';
  const deptId = ctx.activeDept;
  const u = ctx.user;
  const mineAll = deptWorkUnits(deptId).filter(x => x.unit.assignee === u.id);
  const availCount = deptWorkUnits(deptId).filter(x => x.unit.workflowStatus === 'available' && !x.unit.assignee).length;
  const f = state.filter || 'all';

  let list = mineAll;
  if (f === 'active') list = mineAll.filter(x => x.unit.workflowStatus === 'in_progress');
  else if (f === 'revision') list = mineAll.filter(x => x.unit.workflowStatus === 'leader_revision' || x.unit.workflowStatus === 'admin_revision');
  else if (f === 'submitted') list = mineAll.filter(x => x.unit.workflowStatus === 'submitted' || x.unit.workflowStatus === 'forwarded_to_admin');
  else if (f === 'done') list = mineAll.filter(x => x.unit.workflowStatus === 'approved');

  const cnt = (fn) => mineAll.filter(fn).length;

  return `
  <header style="padding:10px 0 4px;display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap">
    <div>
      <span class="kicker">My Tasks · ${esc(teamNameByKey(deptId))}</span>
      <h1 class="ed-display" style="margin-top:8px">My Tasks<em style="color:var(--accent)">.</em></h1>
      <p class="ed-sub">${mineAll.length} claimed task${mineAll.length === 1 ? '' : 's'} in ${esc(teamNameByKey(deptId))} · ${availCount} available to claim</p>
    </div>
    <button class="btn primary" data-nav="/available-tasks">${icon('inbox')} Available Tasks (${availCount})</button>
  </header>

  ${deptSwitcherBar(ctx)}

  <div class="segment wrap-seg" style="margin-top:14px">
    ${[
      ['all', 'All Mine', mineAll.length],
      ['active', 'In Progress', cnt(x => x.unit.workflowStatus === 'in_progress')],
      ['revision', 'Revision Needed', cnt(x => x.unit.workflowStatus === 'leader_revision' || x.unit.workflowStatus === 'admin_revision')],
      ['submitted', 'In Review', cnt(x => x.unit.workflowStatus === 'submitted' || x.unit.workflowStatus === 'forwarded_to_admin')],
      ['done', 'Completed', cnt(x => x.unit.workflowStatus === 'approved')]
    ].map(([k, lbl, n]) => `<button class="${f === k ? 'on' : ''}" data-act="filter" data-id="${k}">${lbl} <span style="opacity:.55">${n}</span></button>`).join('')}
  </div>

  <div class="task-list-grid" style="margin-top:16px">
    ${list.length ? list.map(({ unit, parent }) => workUnitCard(unit, parent, ctx)).join('') : emptyState('tasks', 'No tasks here yet', 'Claim an available task in ' + teamNameByKey(deptId) + ' to start working.', 'Browse Available Tasks', 'go', '/available-tasks')}
  </div>`;
}

/* ============================================================
   MEMBER: MY SUBMISSIONS (/my-submissions)
   ============================================================ */
function mySubmissionsView() {
  const ctx = roleContext();
  if (ctx.activeRole !== 'member') return '';
  const deptId = ctx.activeDept;
  const u = ctx.user;
  const items = deptWorkUnits(deptId).filter(({ unit }) =>
    unit.assignee === u.id && (unit.submissions || []).length > 0
  );

  return `
  <header style="padding:10px 0 4px">
    <span class="kicker">My Submissions · ${esc(teamNameByKey(deptId))}</span>
    <h1 class="ed-display" style="margin-top:8px">My Submissions<em style="color:var(--accent)">.</em></h1>
    <p class="ed-sub">All work you have submitted in ${esc(teamNameByKey(deptId))}, including version history, leader feedback, and Miss Maha’s final decision.</p>
  </header>

  ${deptSwitcherBar(ctx)}

  <div class="review-list" style="margin-top:16px">
    ${items.length ? items.map(({ unit, parent }) => {
      const subs = unit.submissions || [];
      const latest = subs[subs.length - 1];
      const needsRev = unit.workflowStatus === 'leader_revision' || unit.workflowStatus === 'admin_revision';
      return `<article class="review-card card pad">
        <div class="rvc-top">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            ${teamTag(unit.dept)}
            ${parent ? `<span class="tag tree">Subtask</span>` : `<span class="tag">Normal</span>`}
            ${wfPill(unit.workflowStatus)}
          </div>
          <button class="btn ${needsRev ? 'primary' : 'ghost'} sm" data-nav="${Store.unitLink(unit, parent)}">
            ${needsRev ? `${icon('upload')} Revise & Resubmit` : `Open Task ${icon('chevR')}`}
          </button>
        </div>
        ${parent ? `<div class="ac-parent" style="margin-top:8px">${icon('tasks')} Parent: <b>${esc(parent.title)}</b></div>` : ''}
        <h3 class="rvc-title">${esc(unit.title)}</h3>
        ${needsRev && unit.revisionNote ? `<div class="revision-callout" style="margin:8px 0">
          <div class="rc-h">${icon('clock')} ${unit.workflowStatus === 'admin_revision' ? 'Revision from Miss Maha (via Team Leader)' : 'Revision from Team Leader'}</div>
          <div class="rc-b">${esc(unit.revisionNote)}</div>
        </div>` : ''}
        <div class="rvc-sub-note"><b>Latest (v${latest.version} · ${esc(latest.at)}):</b> ${esc(latest.note)}</div>
        ${(latest.files || []).length ? renderAttachmentList(latest.files) : ''}
        <div class="hint" style="margin-top:8px">${icon('file')} ${subs.length} version${subs.length === 1 ? '' : 's'} submitted</div>
      </article>`;
    }).join('') : emptyState('upload', 'No submissions yet', 'Once you claim a task in ' + teamNameByKey(deptId) + ' and submit your work, every version and feedback appears here.', 'Go to My Tasks', 'go', '/my-tasks')}
  </div>`;
}

/* ============================================================
   AVAILABLE TASKS (/available-tasks) — Leader (view) & Member (claim)
   Miss Maha is blocked & redirected from this route!
   ============================================================ */
function availableView() {
  const ctx = roleContext();
  if (ctx.isAdmin || ctx.isGuest || !ctx.activeDept) return '';
  const deptId = ctx.activeDept;
  const items = deptWorkUnits(deptId).filter(({ unit }) => unit.workflowStatus === 'available' && !unit.assignee);
  const isMember = ctx.activeRole === 'member';

  return `
  <header style="padding:10px 0 4px">
    <span class="kicker">${isMember ? 'Claim Tasks' : 'Leader Oversight'} · ${esc(teamNameByKey(deptId))}</span>
    <h1 class="ed-display" style="margin-top:8px">Available Tasks<em style="color:var(--accent)">.</em></h1>
    <p class="ed-sub">${isMember
      ? `${items.length} published task${items.length === 1 ? '' : 's'} ready to claim in ${teamNameByKey(deptId)}. Once claimed, a task locks exclusively to you.`
      : `${items.length} task${items.length === 1 ? '' : 's'} currently live for ${teamNameByKey(deptId)} members to claim.`}</p>
  </header>

  ${deptSwitcherBar(ctx)}

  <div class="avail-grid" style="margin-top:16px">
    ${items.length
      ? items.map(({ unit, parent }) => renderAvailableCard(unit, parent, ctx)).join('')
      : emptyState('checkCircle', 'No available tasks right now', isMember ? 'Check back when your Team Leader publishes new tasks.' : 'Publish tasks from Assigned Tasks to make them available to your members.', isMember ? 'Go to My Tasks' : 'Go to Assigned Tasks', 'go', isMember ? '/my-tasks' : '/assigned-tasks')}
  </div>`;
}

function renderAvailableCard(unit, parent, ctx) {
  const canClaim = Store.can.canClaimTask(ctx.user, unit);
  const leader = Store.getUser(unit.leaderId) || Store.getDeptLeader(unit.dept);
  const late = isLate(unit.deadline);
  return `<article class="avail-card team-${unit.dept}" data-pool="${esc(unit.id)}">
    <div class="ac-top">
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
        ${teamTag(unit.dept)}
        ${priorityPill(unit.priority)}
        ${parent ? `<span class="tag tree">Subtask</span>` : `<span class="tag">Normal</span>`}
      </div>
      <span class="due ${late ? 'late' : ''}">${icon('clock')} ${esc(unit.deadline)}</span>
    </div>
    ${parent ? `<div class="ac-parent">${icon('tasks')} Parent: <b>${esc(parent.title)}</b></div>` : ''}
    <h3 class="ac-title">${esc(unit.title)}</h3>
    <p class="ac-desc">${esc(unit.desc)}</p>
    ${unit.leaderInstructions ? `<div class="ac-note"><b>Leader note:</b> ${esc(unit.leaderInstructions)}</div>` : ''}
    <div class="ac-foot">
      <div class="ac-lead">
        ${leader ? av(leader, 'xs') : ''}
        <span>Published by <b>${leader ? esc(leader.name.split(' ')[0]) : 'Team Leader'}</b></span>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <button class="btn sm ghost" data-nav="${Store.unitLink(unit, parent)}">Details</button>
        ${canClaim
          ? `<button class="claim-btn" data-act="claimunit" data-task="${esc(parent ? parent.id : unit.id)}" data-sub="${esc(parent ? unit.id : '')}">${icon('plus')} Claim Task</button>`
          : ctx.activeRole === 'lead' ? `<span class="pill wf-available">Open for members</span>` : ''}
      </div>
    </div>
  </article>`;
}

/* ---------------- shared task cards ---------------- */
function taskSummaryCard(t, ctx) {
  if (t.type === 'tree') {
    const st = Store.treeStats(t);
    return `<button class="task-card wf-tree-card" data-nav="/tasks/${t.id}">
      <div class="top">
        ${t.image ? `<img class="thumb" src="${t.image}" alt="">` : `<div class="icn">${icon('tasks')}</div>`}
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            <span class="tag tree">Tree Task</span>
            ${priorityPill(t.priority)}
            ${st.depts.map(d => teamTag(d)).join('')}
          </div>
          <div class="ttl">${esc(t.title)}</div>
          <div class="meta"><span>${st.total} subtasks</span><span>·</span><span>Due ${esc(t.deadline)}</span></div>
        </div>
      </div>
      <div class="tree-mini-stats">
        <span><b>${st.approved}</b> approved</span>
        <span><b>${st.inProgress}</b> in progress</span>
        <span><b>${st.waitingLeaderReview}</b> leader review</span>
        <span><b>${st.awaitingAdmin}</b> final review</span>
      </div>
      <div class="foot">
        <div class="prog"><div class="bar"><i style="width:${st.pct}%"></i></div><span class="n">${st.approved}/${st.total} (${st.pct}%)</span></div>
        ${wfPill(t.workflowStatus)}
      </div>
    </button>`;
  }
  return workUnitCard(t, null, ctx);
}

function workUnitCard(unit, parent, ctx) {
  const link = Store.unitLink(unit, parent);
  const who = unit.assignee ? Store.getUser(unit.assignee) : null;
  const late = isLate(unit.deadline);
  const canQuickPublish = Store.can.canPublishTask(ctx.user, unit);
  const subCount = (unit.submissions || []).length;

  return `<div class="task-card team-${unit.dept} wf-card">
    <button class="wc-main" data-nav="${link}">
      <div class="top">
        <div class="icn dept-ic-${unit.dept}">${icon(unit.dept === 'photo' ? 'camera' : unit.dept === 'edit' ? 'film' : 'pen')}</div>
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
            ${teamTag(unit.dept)}
            ${priorityPill(unit.priority)}
            ${parent ? `<span class="tag tree">Subtask</span>` : `<span class="tag">Normal</span>`}
            ${late ? `<span class="pill overdue-pill">Overdue</span>` : ''}
          </div>
          ${parent ? `<div class="wc-parent">↳ ${esc(parent.title)}</div>` : ''}
          <div class="ttl">${esc(unit.title)}</div>
          <div class="meta">
            ${who ? `${av(who, 'xs')} <span>${esc(who.name.split(' ')[0])}</span>` : `<span>${unit.workflowStatus === 'assigned_to_lead' ? 'With Team Leader' : 'Unclaimed'}</span>`}
            <span>·</span><span>${esc(unit.deadline)}</span>
            ${subCount ? `<span>·</span><span>${subCount} submission${subCount === 1 ? '' : 's'}</span>` : ''}
          </div>
        </div>
      </div>
    </button>
    <div class="foot">
      ${wfPill(unit.workflowStatus)}
      <div style="display:flex;gap:8px;align-items:center;margin-left:auto">
        ${canQuickPublish ? `<button class="btn primary sm" data-act="quickpublish" data-task="${esc(parent ? parent.id : unit.id)}" data-sub="${esc(parent ? unit.id : '')}">${icon('send')} Publish</button>` : ''}
        <button class="btn ghost sm" data-nav="${link}">Open ${icon('chevR')}</button>
      </div>
    </div>
  </div>`;
}

/* ============================================================
   TASK / SUBTASK DETAIL VIEW (/tasks/:id & /tasks/:id/sub/:subId)
   Strictly scoped by roleContext — never shows disallowed buttons!
   ============================================================ */
function workflowStepper(ws) {
  const isRev = ws === 'leader_revision' || ws === 'admin_revision';
  const curStep = (Store.WORKFLOW_META[ws] || {}).step ?? 0;
  const steps = ['Assigned to Lead', 'Available', 'In Progress', 'Leader Review', 'Miss Maha', 'Completed'];
  return `<div class="wf-stepper">
    ${steps.map((lbl, i) => {
      const cls = i < curStep ? 'done' : i === curStep ? (isRev ? 'rev' : 'now') : 'todo';
      return `<div class="ws-step ${cls}">
        <span class="ws-dot">${i < curStep ? icon('check') : (i + 1)}</span>
        <span class="ws-lbl">${lbl}</span>
      </div>`;
    }).join('')}
  </div>`;
}

function taskView(taskId, subId) {
  const ctx = roleContext();
  const task = Store.getTask(taskId);
  const backRoute = ctx.isAdmin ? '/all-tasks' : (ctx.activeRole === 'lead' ? '/assigned-tasks' : '/my-tasks');
  if (!task) return `<div class="screen">${emptyState('tasks', 'Task not found', 'This task may have been removed.', 'Back', 'go', backRoute)}</div>`;

  if (task.type === 'tree' && !subId) {
    if (!ctx.isAdmin && !(task.subtasks || []).some(s => s.dept === ctx.activeDept)) {
      return '';
    }
    return treeParentView(task, ctx, backRoute);
  }

  const resolved = Store.getUnit(taskId, subId);
  if (!resolved) return `<div class="screen">${emptyState('tasks', 'Subtask not found', 'This subtask may have been removed.', 'Back', 'go', `/tasks/${taskId}`)}</div>`;
  const { unit, parent } = resolved;
  if (!ctx.isAdmin && unit.dept !== ctx.activeDept) {
    return '';
  }
  return workUnitDetailView(unit, parent, ctx, backRoute);
}

function treeParentView(task, ctx, backRoute) {
  const st = Store.treeStats(task);
  const visibleSubs = ctx.isAdmin ? (task.subtasks || []) : (task.subtasks || []).filter(s => s.dept === ctx.activeDept);
  const hiddenCount = (task.subtasks || []).length - visibleSubs.length;

  return `
  <div class="screen flush" style="padding-top:0">
    <div class="detail-hero">
      ${task.image ? `<img src="${task.image}" alt="">` : ''}
      <div class="ed-veil"></div>
      ${corners()}
      <button class="back" data-nav="${backRoute}">${icon('arrowLeft')}</button>
    </div>

    <div class="detail-titlecard">
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
        <span class="tag tree">Tree Task</span>
        ${priorityPill(task.priority)}
        ${st.depts.map(d => teamTag(d)).join('')}
      </div>
      <h1>${esc(task.title)}</h1>
      <div class="dmeta">
        ${wfPill(task.workflowStatus)}
        <span>${icon('clock')} Due ${esc(task.deadline)}</span>
        <span>Created by ${esc((Store.getUser(task.createdBy) || {}).name || 'Miss Maha')}</span>
      </div>
    </div>

    <div class="detail-body">
      <p class="sub" style="margin-top:12px">${esc(task.desc)}</p>

      <div class="tree-progress-card">
        <div class="tpc-head">
          <div>
            <div class="eyebrow">Overall Tree Progress</div>
            <div class="tpc-title">${st.approved} of ${st.total} subtasks finally approved (${st.pct}%)</div>
          </div>
          ${st.approved === st.total && st.total > 0
            ? `<span class="pill wf-done">${icon('checkCircle')} Completed</span>`
            : `<span class="pill wf-progress">Waiting for all approvals</span>`}
        </div>
        <div class="bar lg" style="margin:12px 0"><i style="width:${st.pct}%"></i></div>
        <div class="tpc-grid">
          <div class="tpc-stat"><span class="n">${st.total}</span><span class="k">Total</span></div>
          <div class="tpc-stat ok"><span class="n">${st.approved}</span><span class="k">Completed</span></div>
          <div class="tpc-stat prog"><span class="n">${st.inProgress}</span><span class="k">In Progress</span></div>
          <div class="tpc-stat rev"><span class="n">${st.waitingLeaderReview}</span><span class="k">Leader Review</span></div>
          <div class="tpc-stat adm"><span class="n">${st.awaitingAdmin}</span><span class="k">Final Review</span></div>
          <div class="tpc-stat open"><span class="n">${st.available + st.assignedToLead}</span><span class="k">To Start</span></div>
        </div>
        <div class="hint" style="margin-top:10px">${icon('shield')} Parent Tree Task completes only after every subtask receives Miss Maha’s final approval.</div>
      </div>

      ${(task.attachments || []).length ? `
      <div class="section-head"><div class="lbl">Brief Attachments</div><span class="link">${task.attachments.length} file${task.attachments.length === 1 ? '' : 's'}</span></div>
      ${renderAttachmentList(task.attachments)}` : ''}

      <div class="section-head">
        <div class="lbl">${ctx.isAdmin ? 'All Subtasks' : `${esc(teamNameByKey(ctx.activeDept))} Subtasks`}</div>
        <span class="link">${visibleSubs.length} shown${hiddenCount > 0 ? ` · ${hiddenCount} in other departments` : ''}</span>
      </div>
      <div class="task-list-grid">
        ${visibleSubs.map(sub => workUnitCard(sub, task, ctx)).join('')}
      </div>

      ${renderCommentsBlock(task, null)}
    </div>
  </div>`;
}

function workUnitDetailView(unit, parent, ctx, backRoute) {
  const u = ctx.user;
  const leader = Store.getUser(unit.leaderId) || Store.getDeptLeader(unit.dept);
  const owner = unit.assignee ? Store.getUser(unit.assignee) : null;
  const heroImg = (parent && parent.image) || unit.image || null;

  // Strict centralized permission checks
  const canPublish = Store.can.canPublishTask(u, unit);
  const canEditLead = Store.can.editLeaderInstructions(u, unit);
  const canClaim = !ctx.isAdmin && Store.can.canClaimTask(u, unit);
  const canRelease = Store.can.releaseUnit(u, unit);
  const canSubmit = !ctx.isAdmin && ctx.activeRole === 'member' && Store.can.submitUnit(u, unit);
  const canLeadReview = !ctx.isAdmin && Store.can.canReviewMemberSubmission(u, unit);
  const canAdminReview = Store.can.canFinalApproveSubmission(u, unit);

  const subs = unit.submissions || [];
  const latestSub = subs.length ? subs[subs.length - 1] : null;
  const pId = parent ? parent.id : unit.id;
  const sId = parent ? unit.id : '';

  return `
  <div class="screen flush" style="padding-top:0">
    <div class="detail-hero ${heroImg ? '' : 'no-img'}">
      ${heroImg ? `<img src="${heroImg}" alt="">` : ''}
      <div class="ed-veil"></div>
      ${corners()}
      <button class="back" data-nav="${parent ? `/tasks/${parent.id}` : backRoute}">${icon('arrowLeft')}</button>
    </div>

    <div class="detail-titlecard">
      ${parent ? `<button class="parent-crumb" data-nav="/tasks/${parent.id}">${icon('tasks')} Parent Tree Task: <b>${esc(parent.title)}</b></button>` : ''}
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
        ${teamTag(unit.dept)}
        ${priorityPill(unit.priority)}
        ${parent ? `<span class="tag tree">Subtask</span>` : `<span class="tag">Normal Task</span>`}
      </div>
      <h1>${esc(unit.title)}</h1>
      <div class="dmeta">
        ${wfPill(unit.workflowStatus)}
        <span>${icon('clock')} Due ${esc(unit.deadline)}</span>
      </div>
    </div>

    <div class="detail-body">
      ${workflowStepper(unit.workflowStatus)}

      ${unit.revisionNote && ['leader_revision', 'admin_revision'].includes(unit.workflowStatus) ? `
      <div class="revision-callout">
        <div class="rc-h">${icon('clock')} ${unit.workflowStatus === 'admin_revision' ? 'Revision requested by Miss Maha (via Team Leader)' : 'Revision requested by Team Leader'}</div>
        <div class="rc-b">${esc(unit.revisionNote)}</div>
      </div>` : ''}

      <div class="info-card">
        <div class="eyebrow">Original Instructions from Miss Maha</div>
        <p class="sub" style="margin-top:6px;color:var(--text)">${esc(unit.desc)}</p>
      </div>

      <div class="kv">
        <div class="cell"><div class="k">Department</div><div class="v">${esc(teamNameByKey(unit.dept))}</div></div>
        <div class="cell"><div class="k">Team Leader</div><div class="v">${leader ? `${av(leader, 'sm')} ${esc(leader.name.split(' ')[0])}` : 'Unassigned'}</div></div>
        <div class="cell"><div class="k">Assigned Member</div><div class="v">${owner ? `${av(owner, 'sm')} ${esc(owner.name.split(' ')[0])}` : '<span style="color:var(--muted)">Unclaimed</span>'}</div></div>
        <div class="cell"><div class="k">Deadline</div><div class="v">${esc(unit.deadline)}</div></div>
      </div>

      ${(unit.attachments || []).length ? `
      <div class="section-head"><div class="lbl">Brief Attachments</div><span class="link">${unit.attachments.length} file${unit.attachments.length === 1 ? '' : 's'}</span></div>
      ${renderAttachmentList(unit.attachments)}` : ''}

      <!-- Team Leader Instructions -->
      <div class="section-head"><div class="lbl">Team Leader Instructions</div></div>
      ${canPublish ? `
      <div class="wf-panel">
        <div class="wp-head">${icon('send')} Ready to Publish to Available Tasks</div>
        <p class="wp-sub">Add optional guidance for your ${esc(teamNameByKey(unit.dept))} members, then publish this task.</p>
        <label class="fl" for="leadInstr">Additional instructions for your team <span class="opt">optional</span></label>
        <textarea class="fi ta" id="leadInstr" placeholder="e.g. Equipment notes, framing specs, file naming rules…">${esc(unit.leaderInstructions || '')}</textarea>
        <div class="wp-actions">
          <button class="btn primary" data-act="publishunit" data-task="${esc(pId)}" data-sub="${esc(sId)}">${icon('send')} Publish to Available Tasks</button>
        </div>
      </div>` : `
      <div class="info-card">
        <p style="font-size:13.5px;line-height:1.5;color:${unit.leaderInstructions ? 'var(--text)' : 'var(--dim)'}">${unit.leaderInstructions ? esc(unit.leaderInstructions) : 'No additional team instructions added yet.'}</p>
        ${canEditLead ? `
          <div style="margin-top:10px;display:flex;gap:8px;flex-direction:column">
            <textarea class="fi ta" id="leadInstrEdit" style="min-height:70px" placeholder="Update team instructions…">${esc(unit.leaderInstructions || '')}</textarea>
            <button class="btn sm" style="align-self:flex-start" data-act="saveleadinstr" data-task="${esc(pId)}" data-sub="${esc(sId)}">Save instructions</button>
          </div>` : ''}
      </div>`}

      <!-- Member Claim panel (STRICTLY Members only — NEVER shown to Miss Maha!) -->
      ${canClaim ? `
      <div class="wf-panel accent">
        <div class="wp-head">${icon('inbox')} Available to Claim</div>
        <p class="wp-sub">Claim this task to lock it exclusively to you and move it to My Tasks.</p>
        <button class="btn primary" data-act="claimunit" data-task="${esc(pId)}" data-sub="${esc(sId)}">${icon('plus')} Claim Task</button>
      </div>` : ''}

      <!-- Leader / Admin explicit release -->
      ${canRelease && ctx.activeRole === 'lead' ? `
      <div style="margin-top:12px">
        <button class="btn sm ghost" data-act="releaseunit" data-task="${esc(pId)}" data-sub="${esc(sId)}">${icon('arrowLeft')} Release task back to Available pool</button>
      </div>` : ''}

      <!-- Member Submit Work (STRICTLY Assigned Member only — NEVER shown to Miss Maha!) -->
      ${canSubmit ? `
      <div class="wf-panel primary-panel">
        <div class="wp-head">${icon('upload')} ${subs.length ? 'Submit Revised Version (v' + (subs.length + 1) + ')' : 'Submit Completed Work'}</div>
        <p class="wp-sub">Upload deliverables and add a note for ${leader ? esc(leader.name) : 'your Team Leader'}. You cannot approve your own work.</p>
        <label class="fl">Completed work files</label>
        <label class="file-drop">
          <input type="file" id="subFileInput" multiple data-act="stagefiles" />
          ${icon('upload')}
          <span>Choose files to attach (images show instant preview)</span>
        </label>
        <div id="stagedFiles">${renderStagedFiles(state.stagedFiles)}</div>
        <label class="fl" for="subNote">Submission note</label>
        <textarea class="fi ta" id="subNote" placeholder="Describe what you delivered or revised…">${esc(state.subNoteDraft || '')}</textarea>
        <div class="wp-actions">
          <button class="btn primary" data-act="submitwork" data-task="${esc(pId)}" data-sub="${esc(sId)}">${icon('send')} ${subs.length ? 'Resubmit to Team Leader' : 'Submit to Team Leader'}</button>
        </div>
      </div>` : ''}

      <!-- Team Leader Review Panel -->
      ${canLeadReview && latestSub ? `
      <div class="wf-panel review-panel">
        <div class="wp-head">${icon('eye')} Review Member Submission (v${latestSub.version})</div>
        <p class="wp-sub">Submitted by <b>${esc((Store.getUser(latestSub.by) || {}).name || latestSub.by)}</b> on ${esc(latestSub.at)}.</p>
        <div class="sub-preview-box">
          <div class="spb-note">${esc(latestSub.note)}</div>
          ${(latestSub.files || []).length ? renderAttachmentList(latestSub.files) : ''}
        </div>
        <label class="fl" for="leadReviewNote">Feedback <span class="opt">required when requesting revision</span></label>
        <textarea class="fi ta" id="leadReviewNote" placeholder="Write review comments or specific revision instructions…"></textarea>
        <div class="wp-actions">
          <button class="btn primary" data-act="leadreview" data-decision="approve" data-task="${esc(pId)}" data-sub="${esc(sId)}">${icon('check')} Approve & Forward to Miss Maha</button>
          <button class="btn danger-outline" data-act="leadreview" data-decision="revision" data-task="${esc(pId)}" data-sub="${esc(sId)}">${icon('clock')} Request Revision</button>
        </div>
      </div>` : ''}

      <!-- Miss Maha Final Approval Panel -->
      ${canAdminReview && latestSub ? `
      <div class="wf-panel admin-panel">
        <div class="wp-head">${icon('shield')} Final Approval — Miss Maha</div>
        <p class="wp-sub">Forwarded by <b>${leader ? esc(leader.name) : 'Team Leader'}</b> · Submitted by <b>${esc((Store.getUser(latestSub.by) || {}).name || latestSub.by)}</b> (v${latestSub.version})</p>
        <div class="sub-preview-box">
          <div class="spb-note">${esc(latestSub.note)}</div>
          ${(latestSub.files || []).length ? renderAttachmentList(latestSub.files) : ''}
        </div>
        <label class="fl" for="adminReviewNote">Final review feedback <span class="opt">required when requesting revision</span></label>
        <textarea class="fi ta" id="adminReviewNote" placeholder="Write approval note or revision feedback (returns via Team Leader)…"></textarea>
        <div class="wp-actions">
          <button class="btn primary" data-act="adminreview" data-decision="approve" data-task="${esc(pId)}" data-sub="${esc(sId)}">${icon('checkCircle')} Give Final Approval</button>
          <button class="btn danger-outline" data-act="adminreview" data-decision="revision" data-task="${esc(pId)}" data-sub="${esc(sId)}">${icon('clock')} Request Revision</button>
        </div>
      </div>` : ''}

      ${unit.workflowStatus === 'approved' ? `
      <div class="approved-callout">
        ${icon('checkCircle')}
        <div>
          <b>Final Approval Granted</b>
          <span>Approved by ${esc((Store.getUser(unit.finalApprovedBy) || {}).name || 'Miss Maha')}${unit.finalApprovedAt ? ' · ' + esc(unit.finalApprovedAt) : ''}</span>
        </div>
      </div>` : ''}

      <div class="section-head">
        <div class="lbl">Submission & Review History</div>
        <span class="link">${subs.length} version${subs.length === 1 ? '' : 's'}</span>
      </div>
      ${subs.length ? renderSubmissionHistory(subs) : `<div class="card pad"><p class="sub" style="margin:0;color:var(--dim)">No submissions yet.</p></div>`}

      ${renderCommentsBlock(unit, parent)}
    </div>
  </div>`;
}

function renderAttachmentList(files) {
  return `<div class="attachments">
    ${files.map(a => a.src && (a.type === 'img' || String(a.src).startsWith('data:image'))
      ? `<button type="button" class="att att-btn" data-act="previewfile" data-name="${esc(a.name)}" data-src="${esc(a.src)}">
          <img src="${esc(a.src)}" alt="">
          <div class="nm">${esc(a.name)}</div>
        </button>`
      : `<div class="att file">${icon('file')}<div class="nm">${esc(a.name)}</div>${a.size ? `<div class="sz">${esc(a.size)}</div>` : ''}</div>`
    ).join('')}
  </div>`;
}

function renderStagedFiles(files) {
  if (!files || !files.length) return '';
  return `<div class="staged-list">
    ${files.map((f, i) => `<div class="staged-item">
      ${f.src ? `<img src="${esc(f.src)}" alt="">` : `<div class="si-ic">${icon('file')}</div>`}
      <div class="grow"><b>${esc(f.name)}</b><span>${esc(f.size || '')}</span></div>
      <button type="button" class="icon-btn sm" data-act="removestaged" data-id="${i}" aria-label="Remove">${icon('x')}</button>
    </div>`).join('')}
  </div>`;
}

function renderSubmissionHistory(subs) {
  return `<div class="sub-history">
    ${subs.slice().reverse().map(s => {
      const by = Store.getUser(s.by);
      return `<div class="sub-card">
        <div class="sc-head">
          <span class="pill accent">v${s.version}</span>
          ${by ? av(by, 'xs') : ''}
          <b>${by ? esc(by.name) : esc(s.by)}</b>
          <span class="sc-at">${esc(s.at)}</span>
        </div>
        <div class="sc-note">${esc(s.note)}</div>
        ${(s.files || []).length ? renderAttachmentList(s.files) : ''}
        ${(s.reviews || []).length ? `<div class="sc-reviews">
          ${s.reviews.map(rv => {
            const reviewer = Store.getUser(rv.by);
            const ok = rv.decision === 'approve';
            return `<div class="sc-rev ${ok ? 'ok' : 'rev'}">
              <div class="scr-h">
                ${icon(ok ? 'checkCircle' : 'clock')}
                <b>${reviewer ? esc(reviewer.name) : esc(rv.by)}</b>
                <span>${rv.role === 'admin' ? 'Miss Maha · Final Review' : 'Team Leader'}</span>
                <span class="pill ${ok ? 'wf-done' : 'wf-revision'}">${ok ? (rv.role === 'admin' ? 'Final Approved' : 'Forwarded') : 'Revision Requested'}</span>
                <span class="sc-at">${esc(rv.at)}</span>
              </div>
              <div class="scr-n">${esc(rv.note)}</div>
            </div>`;
          }).join('')}
        </div>` : `<div class="hint" style="margin-top:8px">${icon('clock')} Waiting for review</div>`}
      </div>`;
    }).join('')}
  </div>`;
}

function renderCommentsBlock(unit, parent) {
  const comments = unit.comments || [];
  const pId = parent ? parent.id : unit.id;
  const sId = parent ? unit.id : '';
  return `
  <div class="section-head"><div class="lbl">Comments</div><span class="link">${comments.length}</span></div>
  <div class="card pad" style="padding:4px 14px">
    ${comments.length ? comments.map(c2 => {
      const p = P(c2.who);
      return `<div class="comment">${av(p, 'sm')}<div><div class="who">${esc(p.name.split(' ')[0])} <span class="when">${esc(c2.when)}</span></div><div class="txt">${esc(c2.text)}</div></div></div>`;
    }).join('') : `<div class="comment" style="border:0"><div class="txt" style="color:var(--dim)">No comments yet.</div></div>`}
  </div>
  <div class="comment-input">
    <input id="commentInput" placeholder="Write a comment…" />
    <button class="send-btn" data-act="comment" data-task="${esc(pId)}" data-sub="${esc(sId)}">${icon('send')}</button>
  </div>`;
}

/* ============================================================
   MISS MAHA: SUBMISSION REVIEWS (/submission-reviews)
   ============================================================ */
function submissionReviewsView() {
  const ctx = roleContext();
  if (!Store.can.canFinalApproveSubmission(ctx.user)) return '';
  const f = state.reviewTab || 'pending';
  const units = Store.allWorkUnits();
  const pending = units.filter(x => x.unit.workflowStatus === 'forwarded_to_admin');
  const sentBack = units.filter(x => x.unit.workflowStatus === 'admin_revision');
  const approved = units.filter(x => x.unit.workflowStatus === 'approved');
  const shown = f === 'pending' ? pending : f === 'revision' ? sentBack : approved;

  return `
  <header style="padding:10px 0 4px">
    <span class="kicker">Miss Maha · Final Approval</span>
    <h1 class="ed-display" style="margin-top:8px">Submission Reviews<em style="color:var(--accent)">.</em></h1>
    <p class="ed-sub">Work forwarded ONLY after Team Leader review. Only Miss Maha can give final approval.</p>
  </header>

  <div class="segment" style="margin-top:16px">
    <button class="${f === 'pending' ? 'on' : ''}" data-act="reviewtab" data-id="pending">Awaiting Final Approval <span style="opacity:.55">${pending.length}</span></button>
    <button class="${f === 'revision' ? 'on' : ''}" data-act="reviewtab" data-id="revision">Revision Requested <span style="opacity:.55">${sentBack.length}</span></button>
    <button class="${f === 'approved' ? 'on' : ''}" data-act="reviewtab" data-id="approved">Final Approved <span style="opacity:.55">${approved.length}</span></button>
  </div>

  <div class="review-list" style="margin-top:16px">
    ${shown.length ? shown.map(({ unit, parent }) => {
      const subs = unit.submissions || [];
      const latest = subs.length ? subs[subs.length - 1] : null;
      const leader = Store.getUser(unit.leaderId) || Store.getDeptLeader(unit.dept);
      const member = unit.assignee ? Store.getUser(unit.assignee) : null;
      const leadRev = latest && (latest.reviews || []).filter(r => r.role === 'lead').slice(-1)[0];
      const pId = parent ? parent.id : unit.id;
      const sId = parent ? unit.id : '';

      return `<article class="review-card card pad">
        <div class="rvc-top">
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
            ${teamTag(unit.dept)}
            ${parent ? `<span class="tag tree">Subtask</span>` : `<span class="tag">Normal Task</span>`}
            ${wfPill(unit.workflowStatus)}
          </div>
          <button class="btn ghost sm" data-nav="${Store.unitLink(unit, parent)}">Full history ${icon('chevR')}</button>
        </div>
        ${parent ? `<div class="ac-parent" style="margin-top:8px">${icon('tasks')} Parent task: <b>${esc(parent.title)}</b></div>` : ''}
        <h3 class="rvc-title">${esc(unit.title)}</h3>
        <div class="rvc-meta-grid">
          <div><span class="k">Team Leader</span><span class="v">${leader ? esc(leader.name) : '—'}</span></div>
          <div><span class="k">Member</span><span class="v">${member ? esc(member.name) : '—'}</span></div>
          <div><span class="k">Submitted</span><span class="v">${latest ? esc(latest.at) : '—'}</span></div>
          <div><span class="k">Versions</span><span class="v">${subs.length}</span></div>
        </div>
        ${leadRev ? `<div class="rvc-lead-note"><b>Team Leader feedback (${leader ? esc(leader.name.split(' ')[0]) : 'Lead'}):</b> ${esc(leadRev.note)}</div>` : ''}
        ${latest ? `<div class="rvc-sub-note"><b>Member submission (v${latest.version}):</b> ${esc(latest.note)}</div>` : ''}
        ${latest && (latest.files || []).length ? renderAttachmentList(latest.files) : ''}
        ${unit.workflowStatus === 'forwarded_to_admin' ? `
        <div style="margin-top:12px">
          <textarea class="fi ta" style="min-height:68px" id="rvNote_${esc(unit.id)}" placeholder="Optional approval note, or required feedback when requesting revision…"></textarea>
          <div class="wp-actions">
            <button class="btn primary" data-act="adminreviewcard" data-decision="approve" data-task="${esc(pId)}" data-sub="${esc(sId)}" data-noteel="rvNote_${esc(unit.id)}">${icon('checkCircle')} Give Final Approval</button>
            <button class="btn danger-outline" data-act="adminreviewcard" data-decision="revision" data-task="${esc(pId)}" data-sub="${esc(sId)}" data-noteel="rvNote_${esc(unit.id)}">${icon('clock')} Request Revision</button>
          </div>
        </div>` : ''}
      </article>`;
    }).join('') : emptyState('checkCircle', f === 'pending' ? 'No submissions waiting for review' : 'Nothing here yet', 'Team Leaders forward approved submissions here for Miss Maha’s final approval.', '', '', '')}
  </div>`;
}

/* ============================================================
   MISS MAHA: JOIN REQUESTS (/join-requests)
   Miss Maha can pick BOTH Department & Role before approving!
   ============================================================ */
function joinRequestsView() {
  const ctx = roleContext();
  if (!Store.can.canApproveJoinRequests(ctx.user)) return '';
  const reqs = Store.getRequests();
  const depts = Store.getDeptOrder();

  return `
  <header style="padding:10px 0 4px">
    <span class="kicker">Miss Maha · Onboarding</span>
    <h1 class="ed-display" style="margin-top:8px">Join Requests<em style="color:var(--accent)">.</em></h1>
    <p class="ed-sub">Review new students requesting to join the Media Team. Assign department & role upon approval.</p>
  </header>

  <div style="margin-top:16px">
    ${reqs.length ? reqs.map(r => {
      const p = P(r.person);
      return `<div class="request card pad" style="margin-bottom:12px">
        <div class="top">
          ${av(p, 'lg')}
          <div style="flex:1;min-width:0">
            <div class="nm">${esc(p.name)}</div>
            <div class="m">${esc(p.email || `${p.id}@school.edu`)} · @${esc(p.username || p.id)} · requested ${esc(r.when)}</div>
          </div>
          <span class="tag ${r.team}">Preferred: ${esc(teamNameByKey(r.team))}</span>
        </div>
        <p class="quote">${esc(r.note)}</p>
        <div class="jr-controls">
          <div>
            <label class="fl" style="margin:0 0 5px">Assign Department</label>
            <select class="fi" id="jrDept_${esc(r.id)}" style="min-height:42px;padding:9px 12px">
              ${depts.map(d => `<option value="${d}" ${r.team === d ? 'selected' : ''}>${esc(teamNameByKey(d))}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="fl" style="margin:0 0 5px">Assign Role</label>
            <select class="fi" id="jrRole_${esc(r.id)}" style="min-height:42px;padding:9px 12px">
              <option value="member" selected>Team Member</option>
              <option value="lead">Team Leader</option>
            </select>
          </div>
        </div>
        <div class="acts" style="margin-top:12px">
          <button class="btn primary sm" data-act="approve" data-id="${esc(r.id)}">${icon('check')} Approve & Assign</button>
          <button class="btn danger-outline sm" data-act="decline" data-id="${esc(r.id)}">${icon('x')} Reject Request</button>
        </div>
      </div>`;
    }).join('') : emptyState('checkCircle', 'No pending join requests', 'When students submit a request to join the Media Team, they appear here for Miss Maha to approve or reject.', '', '', '')}
  </div>`;
}

/* ============================================================
   MISS MAHA: TEAM MANAGEMENT (/team-management)
   ============================================================ */
function teamManagementView() {
  const ctx = roleContext();
  if (!Store.can.canManageMembers(ctx.user)) return '';

  const allPeople = Store.getPeople().filter(p => p.role !== 'admin');
  const memberships = Store.getMemberships();
  const teamMemberIds = new Set(memberships.map(m => m.userId));
  const leaderIds = new Set(memberships.filter(m => m.deptRole === 'lead').map(m => m.userId));
  const countDept = (d) => new Set(memberships.filter(m => m.deptId === d).map(m => m.userId)).size;

  const deptTab = state.tmDept || 'all';
  const roleFilter = state.tmRole || 'all';
  const q = (state.tmQuery || '').trim().toLowerCase();

  let list = allPeople.filter(p => {
    const ms = Store.userMemberships(p.id);
    if (deptTab !== 'all' && !ms.some(m => m.deptId === deptTab)) return false;
    if (roleFilter === 'lead') {
      if (deptTab === 'all' ? !ms.some(m => m.deptRole === 'lead') : !ms.some(m => m.deptId === deptTab && m.deptRole === 'lead')) return false;
    } else if (roleFilter === 'member') {
      if (deptTab === 'all' ? !ms.some(m => m.deptRole === 'member') : !ms.some(m => m.deptId === deptTab && m.deptRole === 'member')) return false;
    } else if (roleFilter === 'guest') {
      if (ms.length > 0) return false;
    } else if (roleFilter === 'inactive') {
      if (p.active !== false) return false;
    }
    if (q) {
      const hay = `${p.name} ${p.email || ''} ${p.username || p.id}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  list.sort((a, b) => {
    const aL = Store.leadDepts(a.id).length ? 0 : 1;
    const bL = Store.leadDepts(b.id).length ? 0 : 1;
    if (aL !== bL) return aL - bL;
    return a.name.localeCompare(b.name);
  });

  return `
  <header style="padding:10px 0 4px;display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap">
    <div>
      <span class="kicker">Admin Only · Miss Maha</span>
      <h1 class="ed-display" style="margin-top:8px">Team Management<em style="color:var(--accent)">.</em></h1>
      <p class="ed-sub">Add existing accounts, create new accounts, assign multi-department memberships, edit roles, or remove members.</p>
    </div>
    <button class="btn primary" data-act="openaddmember">${icon('userPlus')} + Add Member</button>
  </header>

  <div class="tm-stats" style="margin-top:16px">
    <div class="ast"><div class="n">${teamMemberIds.size}</div><div class="k">Total Media Members</div><div class="dl">Unique accounts</div></div>
    <div class="ast dept-top-photo"><div class="n">${countDept('photo')}</div><div class="k">Photography</div><div class="dl">Team members</div></div>
    <div class="ast dept-top-design"><div class="n">${countDept('design')}</div><div class="k">Graphic Design</div><div class="dl">Team members</div></div>
    <div class="ast dept-top-edit"><div class="n">${countDept('edit')}</div><div class="k">Video Editing</div><div class="dl">Team members</div></div>
    <div class="ast"><div class="n" style="color:var(--accent)">${leaderIds.size}</div><div class="k">Team Leaders</div><div class="dl">Across 3 depts</div></div>
  </div>

  <div class="segment wrap-seg" style="margin-top:16px">
    <button class="${deptTab === 'all' ? 'on' : ''}" data-act="tmdept" data-id="all">All Accounts <span style="opacity:.55">${allPeople.length}</span></button>
    <button class="${deptTab === 'photo' ? 'on' : ''}" data-act="tmdept" data-id="photo">Photography Team <span style="opacity:.55">${countDept('photo')}</span></button>
    <button class="${deptTab === 'design' ? 'on' : ''}" data-act="tmdept" data-id="design">Graphic Design Team <span style="opacity:.55">${countDept('design')}</span></button>
    <button class="${deptTab === 'edit' ? 'on' : ''}" data-act="tmdept" data-id="edit">Video Editing Team <span style="opacity:.55">${countDept('edit')}</span></button>
  </div>

  <div class="tm-toolbar">
    <div class="search" style="flex:1;min-width:220px">
      ${icon('search')}
      <input id="tmSearch" placeholder="Search by name, email or username…" value="${esc(state.tmQuery || '')}" data-act="tmsearch">
    </div>
    <select class="fi tm-role-sel" id="tmRoleSel" data-act="tmrole">
      <option value="all" ${roleFilter === 'all' ? 'selected' : ''}>All roles</option>
      <option value="lead" ${roleFilter === 'lead' ? 'selected' : ''}>Team Leaders</option>
      <option value="member" ${roleFilter === 'member' ? 'selected' : ''}>Team Members</option>
      <option value="guest" ${roleFilter === 'guest' ? 'selected' : ''}>Not in any team</option>
      <option value="inactive" ${roleFilter === 'inactive' ? 'selected' : ''}>Deactivated</option>
    </select>
  </div>

  <div class="tm-list">
    ${list.length ? list.map(p => {
      const ms = Store.userMemberships(p.id);
      const isInactive = p.active === false;
      return `<article class="tm-card ${isInactive ? 'inactive' : ''}">
        <div class="tmc-head">
          ${av(p, 'lg')}
          <div style="flex:1;min-width:0">
            <div class="tmc-name">${esc(p.name)} ${isInactive ? '<span class="pill wf-revision">Deactivated</span>' : ''}</div>
            <div class="tmc-email">${esc(p.email || `${p.id}@school.edu`)} · @${esc(p.username || p.id)}</div>
            <div class="tmc-badges">
              ${ms.length ? ms.map(m => `
                <span class="dept-role-chip ${m.deptId}">
                  <b>${esc(teamNameByKey(m.deptId))}</b> · ${m.deptRole === 'lead' ? 'Team Leader' : 'Member'}
                  <button type="button" class="drc-x" title="Remove from ${esc(teamNameByKey(m.deptId))}" data-act="confirmremove" data-user="${esc(p.id)}" data-dept="${esc(m.deptId)}">${icon('x')}</button>
                </span>`).join('') : `<span class="pill todo">${p.role === 'guest' ? 'Guest' : 'No departments'}</span>`}
            </div>
          </div>
        </div>
        <div class="tmc-actions">
          <button class="btn sm ghost" data-act="viewprofile" data-id="${esc(p.id)}">${icon('eye')} Profile</button>
          <button class="btn sm" data-act="openeditmember" data-id="${esc(p.id)}">${icon('pen')} Edit Departments</button>
          <button class="btn sm ghost" data-act="confirmtoggleactive" data-id="${esc(p.id)}">${isInactive ? 'Reactivate' : 'Deactivate'}</button>
        </div>
      </article>`;
    }).join('') : emptyState('users', 'No accounts match', 'Try clearing your search or role filter, or add a new member.', '+ Add Member', 'openaddmember', '')}
  </div>`;
}

/* ---------------- TEAM LEADER: MY TEAM (/my-team — read-only!) ---------------- */
function myTeamView() {
  const ctx = roleContext();
  if (ctx.activeRole !== 'lead') return '';
  const deptId = ctx.activeDept;
  const t = Store.getTeams()[deptId];
  const ms = Store.getMemberships().filter(m => m.deptId === deptId && Store.isActiveUser(m.userId));
  const leads = ms.filter(m => m.deptRole === 'lead').map(m => Store.getUser(m.userId)).filter(Boolean);
  const members = ms.filter(m => m.deptRole === 'member').map(m => Store.getUser(m.userId)).filter(Boolean);

  return `
  <div class="page-head">
    <div>
      <div class="eyebrow">My Department · Read-only</div>
      <h1 class="display">${esc(t.name)} Team</h1>
      <div class="sub">${ms.length} member${ms.length === 1 ? '' : 's'} in your department</div>
    </div>
  </div>

  ${deptSwitcherBar(ctx)}

  <div class="info-card" style="margin-bottom:14px;display:flex;align-items:center;gap:10px">
    ${icon('lock')}
    <span style="font-size:12.5px;color:var(--muted)">Only Miss Maha can add, remove, or edit team memberships and roles.</span>
  </div>

  <div class="team-block">
    <div class="team-head">
      <div class="dept-av ${deptId}">${icon(deptId === 'photo' ? 'camera' : deptId === 'edit' ? 'film' : 'pen')}</div>
      <div style="flex:1">
        <div class="nm">${esc(t.name)}</div>
        <div class="rl">${leads.length ? 'Led by ' + esc(leads.map(l => l.name).join(', ')) : 'No Team Leader assigned'}</div>
      </div>
      <span class="pill accent">${ms.length} people</span>
    </div>
    ${leads.map(l => `<button class="member" data-act="viewprofile" data-id="${esc(l.id)}">
      ${av(l)}
      <div class="grow"><div class="nm">${esc(l.name)}</div><div class="rl">${esc(l.email || '')}</div></div>
      <span class="pill accent">Team Leader</span>
    </button>`).join('')}
    ${members.map(m => {
      const open = Store.allWorkUnits().filter(({ unit }) => unit.dept === deptId && unit.assignee === m.id && unit.workflowStatus !== 'approved').length;
      return `<button class="member" data-act="viewprofile" data-id="${esc(m.id)}">
        ${av(m)}
        <div class="grow"><div class="nm">${esc(m.name)}</div><div class="rl">${esc(m.email || '')}</div></div>
        <div style="text-align:right"><div class="st"><i></i>${open} active</div></div>
      </button>`;
    }).join('')}
  </div>`;
}

/* ============================================================
   NOTIFICATIONS DROPDOWN (opened ONLY from topbar bell icon)
   ============================================================ */
function notificationsDropdownView() {
  const ctx = roleContext();
  const all = Store.notificationsFor(ctx.user.id);
  const tab = state.notifTab || 'all';
  const list = tab === 'unread' ? all.filter(n => !n.read) : all;
  const unread = all.filter(n => !n.read).length;

  return `
  <div class="notif-dd" role="dialog" aria-label="Notifications">
    <div class="notif-dd-head">
      <div>
        <b>Notifications</b>
        <span class="notif-dd-sub">${unread} unread</span>
      </div>
      ${unread ? `<button type="button" class="notif-dd-mark" data-act="markread">${icon('check')} Mark all read</button>` : ''}
    </div>
    <div class="notif-dd-tabs">
      <button type="button" class="${tab === 'all' ? 'on' : ''}" data-act="notiftab" data-id="all">All <span>${all.length}</span></button>
      <button type="button" class="${tab === 'unread' ? 'on' : ''}" data-act="notiftab" data-id="unread">Unread <span>${unread}</span></button>
    </div>
    <div class="notif-dd-list">
      ${list.length ? list.map(n => `
        <button type="button" class="notif-dd-item ${n.read ? '' : 'unread'}" data-act="opennotif" data-id="${esc(n.id)}" data-link="${esc(n.link)}">
          <div class="ic">${icon(n.icon || 'bell')}</div>
          <div class="nd-body">
            <div class="t">${esc(n.title)}</div>
            ${n.detail ? `<div class="m">${esc(n.detail)}</div>` : ''}
            <div class="tm">${esc(n.at)}</div>
          </div>
          ${n.read ? '' : '<span class="unread-dot"></span>'}
        </button>`).join('')
      : `<div class="notif-dd-empty">${icon('bell')}<div>${tab === 'unread' ? 'All caught up!' : 'No notifications yet.'}</div></div>`}
    </div>
  </div>`;
}

/* ============================================================
   SETTINGS PAGE (/settings)
   ============================================================ */
function settingsView() {
  const ctx = roleContext();
  const u = ctx.user;
  const ms = Store.userMemberships(u.id);

  return `
  <div class="screen" style="max-width:740px;margin:0 auto">
    <div class="page-head">
      <div><div class="eyebrow">Account</div><h1 class="ed-display">Settings<em style="color:var(--accent)">.</em></h1></div>
    </div>

    <div class="profile-hero">
      ${av(u, 'lg')}
      <h2>${esc(u.name)}</h2>
      <div class="r">${esc(u.email || `${u.id}@school.edu`)} · @${esc(u.username || u.id)}</div>
      <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap;justify-content:center">
        ${userRoleBadge(u)}
        ${ms.map(m => `<span class="tag ${m.deptId}">${esc(teamNameByKey(m.deptId))} · ${m.deptRole === 'lead' ? 'Team Leader' : 'Team Member'}</span>`).join('')}
      </div>
    </div>

    ${deptSwitcherBar(ctx)}

    <div class="section-head"><div class="lbl">Appearance</div></div>
    <div class="card pad" style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
      <div style="flex:1"><div style="font-size:13.5px;font-weight:600">Theme</div>
      <div style="font-size:12px;color:var(--dim);margin-top:2px">Choose dark or light mode.</div></div>
      <div class="segment" style="margin:0">
        <button class="${state.theme === 'dark' ? 'on' : ''}" data-act="theme" data-id="dark">${icon('moon')} Dark</button>
        <button class="${state.theme === 'light' ? 'on' : ''}" data-act="theme" data-id="light">${icon('sun')} Light</button>
      </div>
    </div>

    <div class="section-head"><div class="lbl">Account Details</div></div>
    <div class="card pad">
      <div class="prow"><span class="k">Role</span><span class="v">${esc(ctx.isAdmin ? 'Admin (Miss Maha)' : ctx.activeRole === 'lead' ? 'Team Leader' : ctx.activeRole === 'member' ? 'Team Member' : 'Guest')}</span></div>
      <div class="prow"><span class="k">Username</span><span class="v">@${esc(u.username || u.id)}</span></div>
      <div class="prow"><span class="k">Email</span><span class="v">${esc(u.email || `${u.id}@school.edu`)}</span></div>
      <div class="prow"><span class="k">Departments</span><span class="v">${esc(userTeamSummary(u))}</span></div>
    </div>

    ${!ctx.isGuest ? `
    <div class="section-head"><div class="lbl">Shared Assets</div></div>
    <button class="card pad" style="width:100%;display:flex;align-items:center;gap:12px;text-align:left" data-nav="/library">
      <div style="width:36px;height:36px;border-radius:11px;background:rgba(139,135,148,.12);display:grid;place-items:center">${icon('library')}</div>
      <div style="flex:1"><b style="font-size:13.5px">Team Library & Drive</b><div style="font-size:12px;color:var(--muted)">Logos, LUTs, templates, and shared footage.</div></div>
      ${icon('chevR')}
    </button>` : ''}

    <div class="section-head"><div class="lbl">Session</div></div>
    <button class="btn block" data-act="signout" style="height:48px;background:linear-gradient(150deg,#ff6a2e,#f4304f);border:0;color:#fff;font-weight:650">
      ${icon('arrowLeft')} Switch account / Sign out
    </button>
    <button class="btn ghost block" style="margin-top:10px" data-act="resetdemo">Reset demo data (clear localStorage)</button>
    <div class="fine" style="text-align:center;margin-top:12px">Prototype · changes persist in browser localStorage only.</div>
  </div>`;
}

/* ============================================================
   AI ASSISTANT (/ai-studio) — ALL ROLES, REAL /api/chat BACKEND
   Never uses hardcoded fake AI replies.
   ============================================================ */
function formatAiText(raw) {
  let s = esc(raw || '');
  s = s.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  const lines = s.split('\n');
  let out = '';
  let inList = false;
  lines.forEach(line => {
    const m = line.match(/^\s*[-*•]\s+(.*)$/);
    if (m) {
      if (!inList) { out += '<ul>'; inList = true; }
      out += `<li>${m[1]}</li>`;
    } else {
      if (inList) { out += '</ul>'; inList = false; }
      out += line.trim() ? `<p style="margin:0 0 6px">${line}</p>` : '';
    }
  });
  if (inList) out += '</ul>';
  return out || s;
}

function getAiDeptKey(ctx) {
  if (ctx.isAdmin) return state.aiDept || 'all';
  if (ctx.isGuest) return 'guest';
  if (state.aiDept && ctx.depts.includes(state.aiDept)) return state.aiDept;
  return ctx.activeDept || 'general';
}

function aiSuggestedPrompts(ctx, deptKey) {
  if (ctx.isAdmin) {
    return [
      'Plan a 3-department campaign for the School Annual Event',
      'Draft clear instructions for the Photography Team Leader',
      'Suggest creative themes for next month’s social media',
      'Give me a checklist to review student media submissions'
    ];
  }
  if (deptKey === 'photo') {
    return [
      'Best camera settings for indoor sports photography?',
      'Give me 5 lighting tips for studio staff portraits',
      'How should I compose opening ceremony event shots?',
      'Suggest a clean Lightroom grading recipe for school events'
    ];
  }
  if (deptKey === 'design') {
    return [
      'Suggest a bold color palette for a Book Fair A3 poster',
      'How do I build strong typography hierarchy on an Instagram carousel?',
      'Give me 3 creative concepts for a Winter Concert thumbnail',
      'Print checklist: bleed, CMYK, and safe margins for A3 posters'
    ];
  }
  if (deptKey === 'edit') {
    return [
      'Write a 60-second storyboard for an event highlight reel',
      'Best transitions & pacing tips for a 30s vertical teaser',
      'How do I sync 3 camera angles cleanly without drift?',
      'Write punchy on-screen captions for our sports recap video'
    ];
  }
  return [
    'How do I start learning photography, design, or video editing?',
    'Explain the rule of thirds with a simple school event example',
    'What makes a good 30-second recap video?'
  ];
}

function aiStudioView() {
  const ctx = roleContext();
  const deptKey = getAiDeptKey(ctx);
  const conv = Store.getAiConversation(ctx.user.id, deptKey);
  const scopeLabel = deptKey === 'all' ? 'All departments' : deptKey === 'guest' ? 'Guest · Foundations' : teamNameByKey(deptKey);
  const status = state.aiStatus || { checked: false, configured: false, model: '' };
  const chips = aiSuggestedPrompts(ctx, deptKey);

  const deptOptions = ctx.isAdmin
    ? [['all', 'All Departments'], ['photo', 'Photography'], ['design', 'Graphic Design'], ['edit', 'Video Editing']]
    : ctx.depts.length > 1
      ? ctx.depts.map(d => [d, teamNameByKey(d)])
      : [];

  return `
  <div class="chat-screen">
    <div class="chat-head">
      <div class="page-head" style="align-items:center;gap:12px;flex-wrap:wrap">
        <div>
          <div class="eyebrow">Ask Media Hub · AI Assistant</div>
          <h1 class="display">AI Assistant<em style="color:var(--accent)">.</em></h1>
        </div>
        <div class="ai-head-actions">
          ${deptOptions.length ? `
            <select class="fi ai-dept-sel" data-act="aidept" aria-label="AI Department Context">
              ${deptOptions.map(([k, lbl]) => `<option value="${k}" ${deptKey === k ? 'selected' : ''}>${esc(lbl)}</option>`).join('')}
            </select>` : `<span class="pill accent">${esc(scopeLabel)}</span>`}
          <span class="ai-status-pill ${status.configured ? 'on' : 'off'}">
            <i></i>${status.configured ? esc('Live · ' + (status.model || 'AI')) : 'API not configured'}
          </span>
          ${conv.length ? `<button type="button" class="btn sm ghost" data-act="clearai">${icon('trash')} Clear</button>` : ''}
        </div>
      </div>
      ${!status.configured ? `
        <div class="ai-config-banner">
          ${icon('lock')}
          <div>
            <b>Real AI backend is ready, not connected yet.</b>
            <span>Start <code>node server.js</code> (or deploy <code>api/chat.js</code>) with <code>AI_API_KEY</code> set in your server environment. Optional: <code>AI_MODEL</code>, <code>AI_API_URL</code>. API keys are never exposed in the browser.</span>
          </div>
        </div>` : ''}
    </div>

    <div class="chat" id="chatLog">
      <div class="chat-intro">
        <div class="ci-av">${icon('sparkle')}</div>
        <div class="ci-tx">
          <div class="ci-t">Welcome, ${esc(ctx.user.name.split(' ')[0])} — ${esc(scopeLabel)} context</div>
          <div class="ci-s">${ctx.isAdmin
            ? 'Brainstorm campaigns, organize tasks, and draft instructions for all three departments.'
            : ctx.isGuest
              ? 'Ask questions about photography, graphic design, and video editing fundamentals.'
              : `Ask for ${esc(teamNameByKey(ctx.activeDept === deptKey ? ctx.activeDept : deptKey))} techniques, scripts, palettes, concepts, and task help.`}</div>
        </div>
      </div>

      ${conv.map(m => {
        if (m.role === 'user') {
          return `<div class="msg user"><div class="bub">${esc(m.content)}</div></div>`;
        }
        if (m.role === 'error') {
          return `<div class="msg ai"><div class="ai-av err">${icon('x')}</div><div class="bub err-bub">${esc(m.content)}</div></div>`;
        }
        return `<div class="msg ai"><div class="ai-av">${icon('sparkle')}</div><div class="bub">${formatAiText(m.content)}${m.model ? `<div class="ai-meta">${esc(m.model)}</div>` : ''}</div></div>`;
      }).join('')}

      ${state.aiLoading ? `
        <div class="msg ai">
          <div class="ai-av">${icon('sparkle')}</div>
          <div class="bub ai-typing"><span></span><span></span><span></span><em>Thinking…</em></div>
        </div>` : ''}
    </div>

    <div class="chat-dock">
      <div class="suggests">
        ${chips.map(s => `<button type="button" class="suggest" data-act="ask" data-id="${encodeURIComponent(s)}">${esc(s)}</button>`).join('')}
      </div>
      <div class="composer">
        <div class="in">
          <input id="chatInput" placeholder="Ask MediaHub AI about ${esc(scopeLabel)}…" ${state.aiLoading ? 'disabled' : ''}>
          <button type="button" class="send" data-act="chatsend" ${state.aiLoading ? 'disabled' : ''} aria-label="Send message">${icon('send')}</button>
        </div>
        <div class="hint">Server-side API via <code>POST /api/chat</code> · Enter to send · No scripted fake replies</div>
      </div>
    </div>
  </div>`;
}

/* ============================================================
   SHARED MEDIA LIBRARY (/library)
   - Miss Maha: FULL management (upload, folders, categories, edit, delete)
   - Everyone else: VIEW, PREVIEW, DOWNLOAD, COPY LINK ONLY
   ============================================================ */
function resTypeIcon(type) {
  if (type === 'img') return 'camera';
  if (type === 'vid') return 'film';
  if (type === 'zip') return 'folder';
  return 'file';
}

function visibilityLabel(v) {
  return { all:'Public + Team', team:'All Team Members', photo:'Photography Only', design:'Graphic Design Only', edit:'Video Editing Only' }[v] || 'Team';
}

function libraryResourceCard(res, canManage) {
  const uploader = Store.getUser(res.uploadedBy);
  const folder = Store.getLibraryFolders().find(f => f.id === res.folderId);
  const hasPreview = !!(res.src && (res.type === 'img' || String(res.src).startsWith('data:image')));

  return `<article class="lib-rcard">
    <div class="lr-thumb ${res.type}">
      ${res.img || hasPreview
        ? `<img src="${esc(res.src || res.img)}" alt="${esc(res.name)}">`
        : `<div class="lr-ph">${icon(resTypeIcon(res.type))}</div>`}
      <span class="lr-badge ${res.type}">${esc(res.kind || res.type.toUpperCase())}</span>
      ${canManage ? `<span class="lr-vis">${esc(visibilityLabel(res.visibility))}</span>` : ''}
    </div>
    <div class="lr-body">
      <div class="lr-cat-row">
        <span class="tag">${esc(res.category || 'Docs')}</span>
        ${folder ? `<span class="lr-folder">${icon('folder')} ${esc(folder.name)}</span>` : ''}
      </div>
      <h3 class="lr-title">${esc(res.name)}</h3>
      ${res.desc ? `<p class="lr-desc">${esc(res.desc)}</p>` : ''}
      ${(res.tags || []).length ? `<div class="lr-tags">${res.tags.slice(0, 4).map(t => `<span>#${esc(t)}</span>`).join('')}</div>` : ''}
      <div class="lr-meta">
        <span>${esc(res.size || '—')}</span>
        <span>·</span>
        <span>${esc(res.uploadedAt || '—')}</span>
        <span>·</span>
        <span>${uploader ? esc(uploader.name.split(' ')[0]) : 'Miss Maha'}</span>
      </div>
      <div class="lr-actions">
        <button type="button" class="btn sm ghost" data-act="previewres" data-id="${esc(res.id)}">${icon('eye')} Preview</button>
        <button type="button" class="btn sm" data-act="downloadres" data-id="${esc(res.id)}">${icon('download')} Download</button>
        <button type="button" class="icon-btn sm" data-act="copyreslink" data-id="${esc(res.id)}" title="Copy link" aria-label="Copy link">${icon('copy')}</button>
        ${canManage ? `
          <button type="button" class="icon-btn sm" data-act="openeditres" data-id="${esc(res.id)}" title="Edit / Replace" aria-label="Edit">${icon('pen')}</button>
          <button type="button" class="icon-btn sm danger-ic" data-act="confirmdeleteres" data-id="${esc(res.id)}" title="Delete" aria-label="Delete">${icon('trash')}</button>
        ` : ''}
      </div>
    </div>
  </article>`;
}

function libraryView() {
  const ctx = roleContext();
  const u = ctx.user;
  const canManage = Store.can.canManageLibrary(u);
  const tab = state.libTab || 'drive';
  const folders = Store.getLibraryFolders();
  const categories = ['All', ...Store.getLibraryCategories()];
  const allVisible = Store.getLibraryResources(u);
  const sectionItems = allVisible.filter(r => r.section === tab);

  let items = sectionItems.slice();
  if (tab === 'drive' && state.libFolder && state.libFolder !== 'all') {
    items = items.filter(r => r.folderId === state.libFolder);
  }
  if (state.cat && state.cat !== 'All') {
    items = items.filter(r => r.category === state.cat);
  }
  if (state.libType && state.libType !== 'all') {
    items = items.filter(r => r.type === state.libType);
  }
  if (state.query) {
    const q = state.query.toLowerCase();
    items = items.filter(r => `${r.name} ${r.desc || ''} ${r.category || ''} ${(r.tags || []).join(' ')} ${r.fileName || ''}`.toLowerCase().includes(q));
  }
  const sort = state.libSort || 'newest';
  if (sort === 'newest') items.sort((a, b) => String(b.uploadedAt || '').localeCompare(String(a.uploadedAt || '')));
  else if (sort === 'oldest') items.sort((a, b) => String(a.uploadedAt || '').localeCompare(String(b.uploadedAt || '')));
  else if (sort === 'name') items.sort((a, b) => a.name.localeCompare(b.name));

  return `
  <header style="padding:10px 0 4px;display:flex;align-items:flex-end;justify-content:space-between;gap:12px;flex-wrap:wrap">
    <div>
      <span class="kicker">${canManage ? 'Miss Maha · Full Management' : (ctx.isGuest ? 'Public Resources Only' : 'Shared Resources · View & Download')}</span>
      <h1 class="ed-display" style="margin-top:8px">Library<em style="color:var(--accent)">.</em></h1>
      <p class="ed-sub">${canManage ? 'Upload, organize, edit, and manage shared files across Team Drive and Assets.' : 'Browse, preview, search, and download shared resources approved by Miss Maha.'}</p>
    </div>
    ${canManage ? `
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${tab === 'drive'
          ? `<button type="button" class="btn sm" data-act="opennewfolder">${icon('folder')} New Folder</button>`
          : `<button type="button" class="btn sm" data-act="opennewcat">${icon('plus')} New Category</button>`}
        <button type="button" class="btn primary" data-act="openuploadres">${icon('upload')} Upload New Resource</button>
      </div>` : `<span class="pill todo">${icon('lock')} View & Download Only</span>`}
  </header>

  <div class="segment" style="margin-top:16px">
    <button type="button" class="${tab === 'drive' ? 'on' : ''}" data-act="libtab" data-id="drive">${icon('folder')} Team Drive <span style="opacity:.6">${allVisible.filter(r => r.section === 'drive').length}</span></button>
    <button type="button" class="${tab === 'assets' ? 'on' : ''}" data-act="libtab" data-id="assets">${icon('layers')} Assets <span style="opacity:.6">${allVisible.filter(r => r.section === 'assets').length}</span></button>
  </div>

  ${tab === 'drive' ? `
    <div class="lib-folders">
      <button type="button" class="lib-folder-pill ${(state.libFolder || 'all') === 'all' ? 'on' : ''}" data-act="libfolder" data-id="all">
        ${icon('folder')} All Folders <span>${sectionItems.length}</span>
      </button>
      ${folders.map(f => {
        const cnt = sectionItems.filter(r => r.folderId === f.id).length;
        return `<button type="button" class="lib-folder-pill ${state.libFolder === f.id ? 'on' : ''}" data-act="libfolder" data-id="${esc(f.id)}">
          ${icon('folder')} ${esc(f.name)} <span>${cnt}</span>
        </button>`;
      }).join('')}
    </div>` : ''}

  <div class="lib-toolbar">
    <div class="search" style="flex:1;min-width:220px;margin:0">
      ${icon('search')}
      <input id="libSearch" placeholder="Search resources by name, tag, or type…" value="${esc(state.query || '')}" data-act="search">
    </div>
    <select class="fi lib-sel" data-act="libtype" aria-label="Filter by file type">
      <option value="all" ${(state.libType || 'all') === 'all' ? 'selected' : ''}>All Types</option>
      <option value="img" ${state.libType === 'img' ? 'selected' : ''}>Images</option>
      <option value="vid" ${state.libType === 'vid' ? 'selected' : ''}>Videos</option>
      <option value="pdf" ${state.libType === 'pdf' ? 'selected' : ''}>PDF / Docs</option>
      <option value="zip" ${state.libType === 'zip' ? 'selected' : ''}>ZIP / Packs</option>
      <option value="file" ${state.libType === 'file' ? 'selected' : ''}>Other Files</option>
    </select>
    <select class="fi lib-sel" data-act="libsort" aria-label="Sort resources">
      <option value="newest" ${(state.libSort || 'newest') === 'newest' ? 'selected' : ''}>Sort: Newest</option>
      <option value="oldest" ${state.libSort === 'oldest' ? 'selected' : ''}>Sort: Oldest</option>
      <option value="name" ${state.libSort === 'name' ? 'selected' : ''}>Sort: Name A–Z</option>
    </select>
  </div>

  <div class="chips wrap" style="margin-top:12px">
    ${categories.map(c2 => `<button type="button" class="chip ${(state.cat || 'All') === c2 ? 'on' : ''}" data-act="cat" data-id="${esc(c2)}">${esc(c2)}</button>`).join('')}
  </div>

  ${items.length
    ? `<div class="lib-grid">${items.map(r => libraryResourceCard(r, canManage)).join('')}</div>`
    : emptyState('library', 'No resources match', 'Try clearing your search, folder, or category filters.', 'Clear filters', 'clearsearch', '')}

  <div class="hint" style="margin-top:18px">${icon('lock')} Storage note: Prototype mode saves uploaded metadata and small image previews (≤450 KB) in browser <code>localStorage</code>. For permanent multi-user file hosting, connect an object storage backend (e.g. S3 / Supabase / Firebase Storage) via your API layer.</div>`;
}

/* ---------------- guest course & application ---------------- */
function courseView() {
  const mods = DATA.course.modules;
  const done = mods.filter(m => Store.isCourseModuleDone(m.n, m.done)).length;
  const pct = Math.round(done / mods.length * 100);
  return `
  <div class="screen flush" style="padding-top:0">
    <div class="course-hero">
      <img src="assets/img/shoot-concert.jpg" alt="">
      ${corners()}
      <div class="over"><span class="pill accent">Guest course</span><h1>${esc(DATA.course.title)}</h1></div>
    </div>
    <div class="detail-body">
      <p class="sub" style="margin-top:0">${esc(DATA.course.blurb)}</p>
      <div class="card pad" style="margin-top:14px;display:flex;align-items:center;gap:14px">
        <div class="ring" style="background:conic-gradient(var(--accent) ${pct * 3.6}deg,rgba(255,255,255,.08) 0)"><span>${pct}%</span></div>
        <div style="flex:1"><div style="font-size:13px;font-weight:600">${done} of ${mods.length} modules</div><div class="sub" style="font-size:11.5px;margin-top:3px">Finish the course to apply.</div></div>
      </div>
      <button class="btn primary block" style="margin-top:14px;height:46px" data-nav="/apply">${icon('userPlus')} Request to Join the Media Team</button>
      <div class="section-head"><div class="lbl">Modules</div><span class="link">~52 min</span></div>
      <div class="card" style="padding:0">
        ${mods.map(m => {
          const isDone = Store.isCourseModuleDone(m.n, m.done);
          return `<button class="module ${isDone ? 'done' : ''}" data-act="module" data-id="${m.n}">
            <div class="num">${isDone ? icon('check') : m.n}</div>
            <div class="grow"><div class="t">${esc(m.title)}</div><div class="m">${esc(m.meta)}</div></div>
            <div class="ic">${icon(isDone ? 'checkCircle' : 'play')}</div>
          </button>`;
        }).join('')}
      </div>
    </div>
  </div>`;
}

function statusView() {
  return `
  <div class="screen" style="max-width:680px;margin:0 auto">
    <div class="page-head"><div><div class="eyebrow">Guest</div><h1 class="display">Join Request Status</h1></div><span class="pill review">In review</span></div>
    <div class="card pad">
      <p class="sub" style="margin:0">Your application is waiting for Miss Maha to review in Join Requests. Once approved, you’ll receive your department assignment and team access.</p>
    </div>
    <button class="btn block" style="margin-top:14px" data-nav="/course">${icon('play')} Back to Course</button>
  </div>`;
}

function applyView() {
  const team = state.applyTeam || 'design';
  return `
  <div class="screen" style="max-width:680px;margin:0 auto">
    <div class="page-head"><div><div class="eyebrow">Application</div><h1 class="display">Join the Media Team</h1></div><button class="icon-btn" data-nav="/course">${icon('x')}</button></div>
    <div class="apply-form">
      <div class="field">
        <label>Preferred Department</label>
        <div class="role-pick">
          <button class="${team === 'photo' ? 'on' : ''}" data-act="applyteam" data-id="photo">${icon('camera')} Photo</button>
          <button class="${team === 'design' ? 'on' : ''}" data-act="applyteam" data-id="design">${icon('pen')} Design</button>
          <button class="${team === 'edit' ? 'on' : ''}" data-act="applyteam" data-id="edit">${icon('film')} Video</button>
        </div>
      </div>
      <div class="field"><label>Why you</label><textarea class="inp" id="applyNote">I would love to join the media team and contribute to upcoming school events.</textarea></div>
      <button class="btn primary block" style="margin-top:20px;height:46px" data-act="apply">${icon('send')} Submit Join Request</button>
    </div>
  </div>`;
}
