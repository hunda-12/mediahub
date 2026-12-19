/* Media Hub — shell, strict role-based router, sidebars, state, modals, actions & notifications */

const ICONS = {
  aperture:'<circle cx="12" cy="12" r="9"/><path d="M12 3v9l7.5 4.5M12 12 4.5 16.5M12 12l7.5-4.5"/>',
  home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  tasks:'<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 3v3M16 3v3M7.5 11h4M7.5 16h9"/>',
  library:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="8" height="8" rx="2"/><rect x="13" y="13" width="8" height="8" rx="2"/>',
  layers:'<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
  users:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/><path d="M16 5.2A3.2 3.2 0 0 1 16 11"/><path d="M17.5 14.8c2.1.6 3.5 2.3 3.5 4.7"/>',
  sparkle:'<path d="M12 3l1.8 4.9L19 9.7l-5.2 1.8L12 16.4l-1.8-4.9L5 9.7l5.2-1.8z"/><path d="M18.5 15.5l.9 2.3 2.3.9-2.3.9-.9 2.3-.9-2.3-2.3-.9 2.3-.9z"/>',
  shield:'<path d="M12 3l7.5 3v6c0 4.4-3.1 7.9-7.5 9-4.4-1.1-7.5-4.6-7.5-9V6z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  bell:'<path d="M6 9a6 6 0 0 1 12 0c0 4 1.5 5.5 1.5 5.5H4.5S6 13 6 9z"/><path d="M10 18a2 2 0 0 0 4 0"/>',
  chevR:'<path d="M9 5l7 7-7 7"/>',
  arrowLeft:'<path d="M15 5l-7 7 7 7"/>',
  arrowUp:'<path d="M12 19V5M6 11l6-6 6 6"/>',
  arrowDown:'<path d="M12 5v14M6 13l6 6 6-6"/>',
  arrowRight:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  check:'<path d="M4.5 12.5l5 5 10-11"/>',
  checkCircle:'<circle cx="12" cy="12" r="9"/><path d="M8.5 12.2l2.4 2.4 4.6-5"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  file:'<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  download:'<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>',
  folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2.5h6a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  send:'<path d="M4 12l16-8-6 16-3-6z"/><path d="M14 14l-3-2"/>',
  share:'<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/>',
  play:'<path d="M8 5l11 7-11 7z"/>',
  camera:'<path d="M3 8.5A2 2 0 0 1 5 6.5h2l1.5-2h7L17 6.5h2a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/>',
  film:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
  pen:'<path d="M4 20h4L20 8l-4-4L4 16z"/><path d="M14 6l4 4"/>',
  userPlus:'<circle cx="9.5" cy="8" r="3.2"/><path d="M3 20c0-3.4 2.9-5.6 6.5-5.6 1 0 2 .2 2.8.5"/><path d="M18 13v7M14.5 16.5h7"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  message:'<path d="M4 5h16v11H9l-5 4z"/>',
  copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M15 6.5A2.5 2.5 0 0 0 12.5 4H6a2 2 0 0 0-2 2v6.5A2.5 2.5 0 0 0 6.5 15"/>',
  sun:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6"/>',
  moon:'<path d="M20 14.2A8.4 8.4 0 1 1 9.8 4a6.7 6.7 0 0 0 10.2 10.2z"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  inbox:'<path d="M4 13l3-7h10l3 7v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><path d="M4 13h5l2 3h2l2-3h5"/>',
  settings:'<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>'
};

function icon(name, cls) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" class="${cls || ''}">${ICONS[name] || ''}</svg>`;
}

const esc = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (m) => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[m]));

const state = {
  user: null,
  activeDept: null,
  route: '/signin',
  filter: 'all',
  team: 'all',
  reviewTab: 'pending',
  leadSubTab: 'review',
  notifTab: 'all',
  tmDept: 'all',
  tmRole: 'all',
  tmQuery: '',
  cat: 'All',
  query: '',
  chat: [],
  applyTeam: 'design',
  share: null,
  focus: null,
  theme: 'dark',
  notifOpen: false,
  compose: null,        // Create Task form draft (Miss Maha only)
  addMemberModal: null, // Add Member / Create Account modal (Miss Maha only)
  editMemberId: null,   // Edit Departments modal (Miss Maha only)
  profileModalId: null, // View profile modal
  confirmModal: null,   // Confirmation dialog
  previewFile: null,    // Full-size image lightbox
  stagedFiles: [],      // Files staged in member submission form
  subNoteDraft: '',
  showAllAccts: false,
  libTab: 'drive',
  libFolder: 'all',
  libType: 'all',
  libSort: 'newest',
  uploadModal: null,
  editResModal: null,
  folderModal: null,
  catModal: null,
  aiDept: null,
  aiLoading: false,
  aiStatus: { checked: false, configured: false, model: '' }
};

function applyTheme(t, persist) {
  state.theme = t;
  document.documentElement.dataset.theme = t;
  if (persist) { try { localStorage.setItem('mh-theme', t); } catch (e) {} }
}

function P(id) {
  if (!id) return { id:'', name:'Unassigned', initials:'—', title:'Unassigned', team:'', color:'#8a8a95', role:'' };
  return Store.getUser(id) || { id, name: id, initials:'?', title:'', team:'', color:'#8a8a95', role:'member' };
}

function currentUser() {
  if (!state.user) return null;
  return Store.getUser(state.user) || null;
}

/* Single source of truth for the logged-in user's role & active department */
function roleContext() {
  const ctx = Store.getRoleContext(currentUser(), state.activeDept);
  if (ctx.activeDept && ctx.activeDept !== 'all' && state.activeDept !== ctx.activeDept) {
    state.activeDept = ctx.activeDept;
  }
  return ctx;
}

function persistSession(userId, deptId) {
  try {
    if (userId) localStorage.setItem('mh-session-user', userId);
    else localStorage.removeItem('mh-session-user');
    if (deptId) localStorage.setItem('mh-active-dept', deptId);
    else localStorage.removeItem('mh-active-dept');
  } catch (e) {}
}

/* ============================================================
   ROLE-SEPARATED SIDEBARS (exact spec per role)
   ============================================================ */
function navFor(ctx) {
  if (!ctx || !ctx.user) return [];
  if (ctx.isGuest) {
    return [
      { path:'/course', label:'Course', icon:'play' },
      { path:'/status', label:'Status', icon:'file' },
      { path:'/library', label:'Library', icon:'library' },
      { path:'/ai-studio', label:'AI Assistant', icon:'sparkle' },
      { path:'/settings', label:'Settings', icon:'settings' }
    ];
  }
  if (ctx.isAdmin) {
    // Miss Maha sidebar — strictly NO Claim / Available / My Tasks / Member Submissions
    return [
      { path:'/dashboard', label:'Dashboard', icon:'home' },
      { path:'/create-task', label:'Create Task', icon:'plus' },
      { path:'/all-tasks', label:'All Tasks', icon:'tasks' },
      { path:'/submission-reviews', label:'Submission Reviews', icon:'shield' },
      { path:'/join-requests', label:'Join Requests', icon:'userPlus' },
      { path:'/team-management', label:'Team Management', icon:'users' },
      { path:'/library', label:'Library', icon:'library' },
      { path:'/ai-studio', label:'AI Assistant', icon:'sparkle' },
      { path:'/settings', label:'Settings', icon:'settings' }
    ];
  }
  if (ctx.activeRole === 'lead') {
    // Team Leader sidebar — strictly NO Create Task / Join Requests / Team Management / Final Review
    return [
      { path:'/dashboard', label:'Dashboard', icon:'home' },
      { path:'/assigned-tasks', label:'Assigned Tasks', icon:'tasks' },
      { path:'/available-tasks', label:'Available Tasks', icon:'inbox' },
      { path:'/member-submissions', label:'Member Submissions', icon:'eye' },
      { path:'/my-team', label:'My Team', icon:'users' },
      { path:'/library', label:'Library', icon:'library' },
      { path:'/ai-studio', label:'AI Assistant', icon:'sparkle' },
      { path:'/settings', label:'Settings', icon:'settings' }
    ];
  }
  if (ctx.activeRole === 'member') {
    // Member sidebar — strictly NO Admin / Leader management pages
    return [
      { path:'/dashboard', label:'Dashboard', icon:'home' },
      { path:'/my-tasks', label:'My Tasks', icon:'tasks' },
      { path:'/available-tasks', label:'Available Tasks', icon:'inbox' },
      { path:'/my-submissions', label:'My Submissions', icon:'upload' },
      { path:'/library', label:'Library', icon:'library' },
      { path:'/ai-studio', label:'AI Assistant', icon:'sparkle' },
      { path:'/settings', label:'Settings', icon:'settings' }
    ];
  }
  // Account with no departments assigned yet
  return [
    { path:'/dashboard', label:'Dashboard', icon:'home' },
    { path:'/library', label:'Library', icon:'library' },
    { path:'/ai-studio', label:'AI Assistant', icon:'sparkle' },
    { path:'/settings', label:'Settings', icon:'settings' }
  ];
}

/* ============================================================
   STRICT CENTRALIZED ROUTE GUARD (redirects unauthorized users!)
   ============================================================ */
const ROUTE_ALIASES = {
  '/home': '/dashboard',
  '/admin': '/dashboard',
  '/tasks': null, // mapped dynamically by role below
  '/available': '/available-tasks',
  '/reviews': '/submission-reviews',
  '/requests': '/join-requests',
  '/team': '/my-team',
  '/assistant': '/ai-studio',
  '/profile': '/settings'
};

const ROLE_ALLOWED_ROUTES = {
  admin:  ['/dashboard','/create-task','/all-tasks','/submission-reviews','/join-requests','/team-management','/library','/ai-studio','/settings'],
  lead:   ['/dashboard','/assigned-tasks','/available-tasks','/member-submissions','/my-team','/library','/ai-studio','/settings'],
  member: ['/dashboard','/my-tasks','/available-tasks','/my-submissions','/library','/ai-studio','/settings'],
  guest:  ['/course','/status','/apply','/library','/ai-studio','/settings'],
  none:   ['/dashboard','/library','/ai-studio','/settings']
};

function normalizePath(path, ctx) {
  if (!path) return ctx && ctx.isGuest ? '/course' : '/dashboard';
  if (path === '/tasks') {
    if (!ctx || !ctx.user) return '/signin';
    if (ctx.isAdmin) return '/all-tasks';
    if (ctx.activeRole === 'lead') return '/assigned-tasks';
    return '/my-tasks';
  }
  return ROUTE_ALIASES[path] || path;
}

function canVisitRoute(ctx, path) {
  if (!ctx || !ctx.user) return path === '/signin';
  if (path === '/signin') return true;
  if (path.startsWith('/tasks/')) {
    if (ctx.isGuest) return false;
    const parts = path.split('/').filter(Boolean);
    const taskId = parts[1];
    const subId = (parts[2] === 'sub' && parts[3]) ? parts[3] : null;
    const task = Store.getTask(taskId);
    if (!task) return true; // renders clean "not found"
    if (ctx.isAdmin) return true;
    if (subId) {
      const sub = Store.getSubtask(taskId, subId);
      return !!(sub && sub.dept === ctx.activeDept);
    }
    if (task.type === 'tree') return (task.subtasks || []).some(s => s.dept === ctx.activeDept);
    return task.dept === ctx.activeDept;
  }
  const allowed = ROLE_ALLOWED_ROUTES[ctx.activeRole] || [];
  return allowed.includes(path);
}

function pageTitle(path) {
  if (path.startsWith('/tasks/')) return path.includes('/sub/') ? 'Subtask Detail' : 'Task Detail';
  return {
    '/dashboard':'Dashboard',
    '/create-task':'Create Task',
    '/all-tasks':'All Tasks',
    '/submission-reviews':'Submission Reviews',
    '/join-requests':'Join Requests',
    '/team-management':'Team Management',
    '/assigned-tasks':'Assigned Tasks',
    '/available-tasks':'Available Tasks',
    '/member-submissions':'Member Submissions',
    '/my-team':'My Team',
    '/my-tasks':'My Tasks',
    '/my-submissions':'My Submissions',
    '/ai-studio':'AI Assistant',
    '/settings':'Settings',
    '/library':'Library',
    '/course':'Course',
    '/status':'Join Request Status',
    '/apply':'Join the Media Team'
  }[path] || 'Media Hub';
}

function initComposeDraft() {
  state.compose = {
    title: '',
    desc: '',
    type: 'normal',
    priority: 'medium',
    due: '',
    dept: 'photo',
    attachments: [],
    subtasks: [
      { id: 'tmp1', title: '', desc: '', dept: 'photo', priority: 'medium', due: '' }
    ]
  };
}

function closeOverlays() {
  state.addMemberModal = null;
  state.editMemberId = null;
  state.profileModalId = null;
  state.confirmModal = null;
  state.previewFile = null;
  state.uploadModal = null;
  state.editResModal = null;
  state.folderModal = null;
  state.catModal = null;
  state.share = null;
  state.notifOpen = false;
  renderOverlays();
}

function go(rawPath, opts = {}) {
  const ctx = roleContext();
  if (!ctx.user) {
    state.route = '/signin';
    if (location.hash !== '#/signin') { try { history.replaceState(null, '', '#/signin'); } catch (e) {} }
    render();
    return;
  }

  const path = normalizePath(rawPath, ctx);
  const homePath = ctx.isGuest ? '/course' : '/dashboard';

  if (!canVisitRoute(ctx, path)) {
    if (!opts.silent) toast('Access denied — redirected to your dashboard.', true);
    state.route = homePath;
    if (location.hash !== '#' + homePath) { try { history.replaceState(null, '', '#' + homePath); } catch (e) {} }
    closeOverlays();
    render();
    window.scrollTo(0, 0);
    return;
  }

  state.route = path;
  state.stagedFiles = [];
  state.subNoteDraft = '';
  if (path === '/create-task' && !state.compose) initComposeDraft();
  if (path === '/ai-studio' && !state.aiStatus.checked) checkAiBackendStatus();
  if (location.hash !== '#' + path) {
    try { history.replaceState(null, '', '#' + path); }
    catch (e) { location.hash = path; }
  }
  state.focus = null;
  closeOverlays();
  render();
  window.scrollTo(0, 0);
}

/* ---------------- shell & sidebar ---------------- */
function brand() {
  return `<div class="logo">${icon('aperture')}</div><div class="word">Media<em>Hub</em></div>`;
}

function sidebarBadge(path, ctx) {
  if (ctx.isAdmin) {
    if (path === '/submission-reviews') return Store.allWorkUnits().filter(x => x.unit.workflowStatus === 'forwarded_to_admin').length;
    if (path === '/join-requests') return Store.getRequests().length;
    return 0;
  }
  if (ctx.activeRole === 'lead') {
    const ds = deptWorkUnits(ctx.activeDept);
    if (path === '/assigned-tasks') return ds.filter(x => x.unit.workflowStatus === 'assigned_to_lead').length;
    if (path === '/member-submissions') return ds.filter(x => x.unit.workflowStatus === 'submitted').length;
    if (path === '/available-tasks') return ds.filter(x => x.unit.workflowStatus === 'available' && !x.unit.assignee).length;
    return 0;
  }
  if (ctx.activeRole === 'member') {
    const ds = deptWorkUnits(ctx.activeDept);
    if (path === '/available-tasks') return ds.filter(x => x.unit.workflowStatus === 'available' && !x.unit.assignee).length;
    if (path === '/my-tasks') return ds.filter(x => x.unit.assignee === ctx.user.id && x.unit.workflowStatus !== 'approved').length;
    if (path === '/my-submissions') return ds.filter(x => x.unit.assignee === ctx.user.id && ['leader_revision','admin_revision'].includes(x.unit.workflowStatus)).length;
    return 0;
  }
  return 0;
}

function shell(inner) {
  const ctx = roleContext();
  const u = ctx.user;
  const nav = navFor(ctx);
  const path = state.route;
  const isActive = p => path === p || (path.startsWith('/tasks/') && ['/all-tasks','/assigned-tasks','/my-tasks'].includes(p));
  const unread = Store.unreadCount(u.id);
  const roleLabel = ctx.isAdmin ? 'Admin · Miss Maha' : ctx.activeRole === 'lead' ? `Team Leader · ${teamNameByKey(ctx.activeDept)}` : ctx.activeRole === 'member' ? `Member · ${teamNameByKey(ctx.activeDept)}` : ctx.isGuest ? 'Guest' : 'Unassigned';

  const sideNav = nav.map(n => {
    const b = sidebarBadge(n.path, ctx);
    return `<a class="nav-item ${isActive(n.path) ? 'active' : ''}" data-nav="${n.path}">
      ${icon(n.icon)}<span>${esc(n.label)}</span>
      ${b ? `<span class="count badge-num">${b}</span>` : ''}
    </a>`;
  }).join('');

  // Mobile tabbar: keep compact top 5 relevant items
  const tabs = nav.slice(0, 5).map(n => `<button class="tab ${isActive(n.path) ? 'on' : ''}" data-nav="${n.path}">
      ${icon(n.icon)}<span class="lb">${esc(n.label
        .replace('Submission Reviews','Reviews')
        .replace('Team Management','Teams')
        .replace('Member Submissions','Reviews')
        .replace('Available Tasks','Available')
        .replace('Assigned Tasks','Assigned')
        .replace('Join Requests','Requests')
        .replace('My Submissions','Submitted')
        .replace('Create Task','Create'))}</span>
    </button>`).join('');

  return `
  <aside class="sidebar">
    <div class="brand">${brand()}</div>
    <div class="side-id">
      ${av(u, 'sm')}
      <div style="min-width:0">
        <div class="nm">${esc(u.name.split(' ')[0])}</div>
        <div class="rl">${esc(roleLabel)}</div>
      </div>
      <button class="icon-btn" style="width:28px;height:28px;border:0;background:none;margin-left:auto" data-nav="/settings" aria-label="Open settings">${icon('chevR')}</button>
    </div>

    ${!ctx.isAdmin && !ctx.isGuest && ctx.depts.length > 1 ? `
    <div class="side-dept-switch">
      <label for="sideDeptSel">Department</label>
      <select id="sideDeptSel" class="fi" data-act="switchdeptsel">
        ${ctx.memberships.map(m => `<option value="${m.deptId}" ${ctx.activeDept === m.deptId ? 'selected' : ''}>${esc(teamNameByKey(m.deptId))} (${m.deptRole === 'lead' ? 'Lead' : 'Member'})</option>`).join('')}
      </select>
    </div>` : ctx.activeDept && ctx.activeDept !== 'all' ? `<div class="side-team ${ctx.activeDept}"><i></i>${esc(teamNameByKey(ctx.activeDept))}</div>` : ''}

    <div class="nav-list">${sideNav}</div>
    <div class="side-foot">
      <div class="side-user">
        <div style="flex:1;min-width:0"><div class="rl">Prototype · localStorage saved</div></div>
      </div>
    </div>
  </aside>
  <div class="main">
    <header class="topbar">
      <div class="brand">${brand()}</div>
      <div class="top-title">${pageTitle(path)}</div>
      <div class="top-actions">
        ${ctx.isAdmin && path === '/team-management' ? `<button class="btn primary sm" data-act="openaddmember">${icon('userPlus')} + Add Member</button>` : ''}
        <button class="theme-sw" data-act="theme" data-id="toggle" aria-label="Switch theme">${icon(state.theme === 'dark' ? 'sun' : 'moon')}</button>
        <div class="notif-dd-wrap" data-notif-wrap>
          <button class="icon-btn ${state.notifOpen ? 'is-open' : ''}" type="button" data-act="togglenotif" aria-label="Notifications" aria-expanded="${state.notifOpen ? 'true' : 'false'}">${icon('bell')}${unread ? `<span class="dot"></span>` : ''}</button>
          ${state.notifOpen ? notificationsDropdownView() : ''}
        </div>
        <button class="avatar-btn" type="button" data-nav="/settings" aria-label="Open settings">${av(u, 'sm')}</button>
      </div>
    </header>
    ${inner}
  </div>
  <nav class="tabbar">${tabs}</nav>`;
}

/* ---------------- router ---------------- */
function render() {
  const ctx = roleContext();
  const app = document.getElementById('app');
  if (!ctx.user || ctx.user.active === false) {
    if (ctx.user && ctx.user.active === false) { state.user = null; state.activeDept = null; persistSession(null, null); }
    app.innerHTML = signinView();
    markImages(app);
    return;
  }

  let path = normalizePath(state.route, ctx);
  if (!canVisitRoute(ctx, path)) {
    path = ctx.isGuest ? '/course' : '/dashboard';
    state.route = path;
  }

  let inner = '';
  if (path === '/dashboard') inner = dashboardView();
  else if (path === '/create-task') inner = createTaskPageView();
  else if (path === '/all-tasks') inner = allTasksView();
  else if (path === '/submission-reviews') inner = submissionReviewsView();
  else if (path === '/join-requests') inner = joinRequestsView();
  else if (path === '/team-management') inner = teamManagementView();
  else if (path === '/assigned-tasks') inner = assignedTasksView();
  else if (path === '/available-tasks') inner = availableView();
  else if (path === '/member-submissions') inner = memberSubmissionsView();
  else if (path === '/my-team') inner = myTeamView();
  else if (path === '/my-tasks') inner = myTasksView();
  else if (path === '/my-submissions') inner = mySubmissionsView();
  else if (path === '/ai-studio') inner = aiStudioView();
  else if (path === '/settings') inner = settingsView();
  else if (path === '/library') inner = libraryView();
  else if (path === '/course') inner = courseView();
  else if (path === '/status') inner = statusView();
  else if (path === '/apply') inner = applyView();
  else if (path.startsWith('/tasks/')) {
    const parts = path.split('/').filter(Boolean);
    const taskId = parts[1];
    const subId = (parts[2] === 'sub' && parts[3]) ? parts[3] : null;
    inner = taskView(taskId, subId);
  } else {
    inner = dashboardView();
  }

  const wrapped = inner.includes('class="screen') ? inner : `<div class="screen">${inner}</div>`;
  app.innerHTML = shell(wrapped);
  document.body.classList.toggle('chat-lock', path === '/ai-studio');

  if (state.focus === 'libSearch') {
    const el = document.getElementById('libSearch');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }
  if (state.focus === 'tmSearch') {
    const el = document.getElementById('tmSearch');
    if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
  }
  if (state.focus === 'chatInput') {
    const el = document.getElementById('chatInput');
    if (el) el.focus();
  }
  const chatBox = document.querySelector('.chat-screen .chat');
  if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
  renderOverlays();
  markImages(document);
}

/* ---------------- toast ---------------- */
let toastTimer = null;
function toast(msg, isErr) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.toggle('err', !!isErr);
  el.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('on'), 2800);
}

/* ---------------- file reading helper ---------------- */
function fmtBytes(bytes) {
  if (!bytes && bytes !== 0) return '';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function readFilesList(fileList, cb) {
  const files = Array.from(fileList || []);
  if (!files.length) { cb([]); return; }
  const out = [];
  let done = 0;
  files.forEach(file => {
    const isImg = file.type && file.type.startsWith('image/');
    const entry = { name: file.name, type: isImg ? 'img' : 'file', size: fmtBytes(file.size) };
    if (isImg && file.size <= 450 * 1024) {
      const reader = new FileReader();
      reader.onload = () => { entry.src = reader.result; out.push(entry); if (++done === files.length) cb(out); };
      reader.onerror = () => { out.push(entry); if (++done === files.length) cb(out); };
      reader.readAsDataURL(file);
    } else {
      out.push(entry);
      if (++done === files.length) cb(out);
    }
  });
}

/* ---------------- overlays dispatcher ---------------- */
function renderOverlays() {
  const box = document.getElementById('sheet');
  if (!box) return;
  if (state.previewFile) { renderFilePreview(box); return; }
  if (state.confirmModal) { renderConfirmModal(box); return; }
  if (state.uploadModal) { renderUploadResModal(box); return; }
  if (state.editResModal) { renderEditResModal(box); return; }
  if (state.folderModal) { renderNewFolderModal(box); return; }
  if (state.catModal) { renderNewCatModal(box); return; }
  if (state.profileModalId) { renderProfileModal(box); return; }
  if (state.editMemberId) { renderEditMemberModal(box); return; }
  if (state.addMemberModal) { renderAddMemberModal(box); return; }
  if (state.share) { renderShareSheet(box); markImages(box); return; }
  box.innerHTML = '';
}

function submitCompose() {
  const u = currentUser();
  if (!Store.can.canCreateTask(u)) { toast('Access denied. Only Miss Maha can create tasks.', true); return; }
  const c = state.compose;
  if (!c) return;
  const res = Store.createTask({
    title: c.title,
    desc: c.desc,
    type: c.type,
    priority: c.priority,
    due: c.due,
    dept: c.dept,
    attachments: c.attachments,
    subtasks: c.subtasks.filter(s => s.title.trim())
  }, u);
  if (!res.ok) { toast(res.error, true); return; }
  state.compose = null;
  state.filter = 'all';
  toast(c.type === 'tree'
    ? `Tree Task created — ${res.task.subtasks.length} subtask(s) sent to Team Leaders`
    : `Task created & sent to ${teamNameByKey(c.dept)} Team Leader`);
  go(`/tasks/${res.task.id}`);
}

/* ---------------- Team Management Modals (Miss Maha ONLY) ---------------- */
function openAddMemberModal() {
  if (!Store.can.canManageMembers(currentUser())) { toast('Access denied. Only Miss Maha can manage team members.', true); return; }
  const firstUser = Store.getPeople().find(p => p.role !== 'admin');
  state.addMemberModal = {
    mode: 'existing', userId: firstUser ? firstUser.id : '', deptId: 'photo', deptRole: 'member',
    name: '', email: '', username: '', tempPassword: '', title: '', error: ''
  };
  renderOverlays();
}

function renderAddMemberModal(box) {
  const m = state.addMemberModal;
  const people = Store.getPeople().filter(p => p.role !== 'admin');
  const selected = people.find(p => p.id === m.userId) || null;
  const alreadyInDept = selected && Store.isInDept(selected.id, m.deptId);
  const depts = Store.getDeptOrder();

  box.innerHTML = `
  <div class="overlay" data-act="closemodal"></div>
  <div class="sheet compose-sheet wide-sheet">
    <div class="grab"></div>
    <div class="sheet-head">
      <div><div class="eyebrow">Team Management · Miss Maha</div><h2>Add Member</h2></div>
      <button class="icon-btn" data-act="closemodal" aria-label="Close">${icon('x')}</button>
    </div>
    <div class="segment" style="margin-bottom:14px">
      <button class="${m.mode === 'existing' ? 'on' : ''}" data-act="addmmode" data-id="existing">${icon('users')} Add Existing Account</button>
      <button class="${m.mode === 'new' ? 'on' : ''}" data-act="addmmode" data-id="new">${icon('userPlus')} Create New Account</button>
    </div>
    <div class="cs-body">
      ${m.error ? `<div class="form-error">${esc(m.error)}</div>` : ''}
      ${m.mode === 'existing' ? `
        <label class="fl" for="amUser">Select Existing Account</label>
        <select class="fi" id="amUser" data-act="amuser">
          ${people.map(p => `<option value="${esc(p.id)}" ${p.id === m.userId ? 'selected' : ''}>${esc(p.name)} (${esc(p.email || p.id)})</option>`).join('')}
        </select>
        ${selected ? `<div class="selected-user-preview">
          ${av(selected, 'sm')}
          <div style="flex:1;min-width:0">
            <b>${esc(selected.name)}</b><span>${esc(selected.email || '')} · @${esc(selected.username || selected.id)}</span>
            <div style="margin-top:4px;display:flex;gap:5px;flex-wrap:wrap">
              ${Store.userMemberships(selected.id).length
                ? Store.userMemberships(selected.id).map(ms => `<span class="tag ${ms.deptId}">${esc(teamNameByKey(ms.deptId))} · ${ms.deptRole === 'lead' ? 'Lead' : 'Member'}</span>`).join('')
                : `<span class="pill todo">Not in any department yet</span>`}
            </div>
          </div>
        </div>` : ''}
        <div class="form-row-2">
          <div><label class="fl" for="amDept">Department</label>
            <select class="fi" id="amDept" data-act="amdept">${depts.map(d => `<option value="${d}" ${m.deptId === d ? 'selected' : ''}>${esc(teamNameByKey(d))}</option>`).join('')}</select></div>
          <div><label class="fl" for="amRole">Role</label>
            <select class="fi" id="amRole" data-act="amrole">
              <option value="member" ${m.deptRole === 'member' ? 'selected' : ''}>Team Member</option>
              <option value="lead" ${m.deptRole === 'lead' ? 'selected' : ''}>Team Leader</option>
            </select></div>
        </div>
        ${alreadyInDept ? `<div class="form-error" style="margin-top:10px">${esc(selected.name)} is already in ${esc(teamNameByKey(m.deptId))}. Duplicate assignment is blocked.</div>`
          : `<div class="hint">${icon('checkCircle')} Keeps all existing memberships in other departments untouched.</div>`}
      ` : `
        <div class="form-row-2">
          <div><label class="fl">Full Name</label><input class="fi" data-act="nmfield" data-field="name" placeholder="e.g. Tariq Hassan" value="${esc(m.name)}" /></div>
          <div><label class="fl">Username</label><input class="fi" data-act="nmfield" data-field="username" placeholder="e.g. tariq" value="${esc(m.username)}" /></div>
        </div>
        <label class="fl">Email Address</label>
        <input class="fi" type="email" data-act="nmfield" data-field="email" placeholder="e.g. tariq@school.edu" value="${esc(m.email)}" />
        <div class="form-row-2">
          <div><label class="fl">Temporary Password</label><input class="fi" data-act="nmfield" data-field="tempPassword" placeholder="e.g. Welcome2026!" value="${esc(m.tempPassword)}" /></div>
          <div><label class="fl">Title <span class="opt">optional</span></label><input class="fi" data-act="nmfield" data-field="title" placeholder="e.g. Photographer" value="${esc(m.title)}" /></div>
        </div>
        <div class="form-row-2">
          <div><label class="fl">Department</label><select class="fi" data-act="amdept">${depts.map(d => `<option value="${d}" ${m.deptId === d ? 'selected' : ''}>${esc(teamNameByKey(d))}</option>`).join('')}</select></div>
          <div><label class="fl">Role</label><select class="fi" data-act="amrole">
            <option value="member" ${m.deptRole === 'member' ? 'selected' : ''}>Team Member</option>
            <option value="lead" ${m.deptRole === 'lead' ? 'selected' : ''}>Team Leader</option>
          </select></div>
        </div>
        <div class="hint">${icon('lock')} Prototype note: temporary passwords are not stored as real backend credentials.</div>
      `}
    </div>
    <div class="cs-actions">
      <button class="btn" data-act="closemodal">Cancel</button>
      <button class="btn primary" data-act="submitaddmember" ${m.mode === 'existing' && alreadyInDept ? 'disabled' : ''}>
        ${m.mode === 'existing' ? 'Confirm Assignment' : 'Create Account & Assign'}
      </button>
    </div>
  </div>`;
}

function renderEditMemberModal(box) {
  const user = Store.getUser(state.editMemberId);
  if (!user || !Store.can.canManageMembers(currentUser())) { state.editMemberId = null; renderOverlays(); return; }
  const depts = Store.getDeptOrder();
  box.innerHTML = `
  <div class="overlay" data-act="closemodal"></div>
  <div class="sheet compose-sheet wide-sheet">
    <div class="grab"></div>
    <div class="sheet-head"><div><div class="eyebrow">Edit Departments & Roles</div><h2>${esc(user.name)}</h2></div><button class="icon-btn" data-act="closemodal">${icon('x')}</button></div>
    <div class="cs-body">
      ${depts.map(d => {
        const mem = Store.userMemberships(user.id).find(x => x.deptId === d);
        return `<div class="dept-edit-row">
          <div style="flex:1"><b>${esc(teamNameByKey(d))}</b><div style="font-size:12px;color:var(--muted)">${mem ? 'Currently assigned' : 'Not a member'}</div></div>
          ${mem ? `
            <select class="fi" style="width:150px;min-height:40px;padding:8px 10px" data-act="editdeptrole" data-user="${esc(user.id)}" data-dept="${d}">
              <option value="member" ${mem.deptRole === 'member' ? 'selected' : ''}>Team Member</option>
              <option value="lead" ${mem.deptRole === 'lead' ? 'selected' : ''}>Team Leader</option>
            </select>
            <button class="btn sm danger-outline" data-act="confirmremove" data-user="${esc(user.id)}" data-dept="${d}">Remove</button>
          ` : `
            <button class="btn sm primary" data-act="quickadddept" data-user="${esc(user.id)}" data-dept="${d}" data-role="member">${icon('plus')} Member</button>
            <button class="btn sm" data-act="quickadddept" data-user="${esc(user.id)}" data-dept="${d}" data-role="lead">Lead</button>
          `}
        </div>`;
      }).join('')}
      <div class="hint" style="margin-top:12px">${icon('shield')} Removing someone from one department leaves their other departments untouched.</div>
    </div>
    <div class="cs-actions"><button class="btn primary" data-act="closemodal">Done</button></div>
  </div>`;
}

function renderProfileModal(box) {
  const p = Store.getUser(state.profileModalId);
  if (!p) { state.profileModalId = null; renderOverlays(); return; }
  const ms = Store.userMemberships(p.id);
  const mine = Store.allWorkUnits().filter(({ unit }) => unit.assignee === p.id);
  box.innerHTML = `
  <div class="overlay" data-act="closemodal"></div>
  <div class="sheet compose-sheet">
    <div class="grab"></div>
    <div class="sheet-head"><div><div class="eyebrow">Member Profile</div><h2>${esc(p.name)}</h2></div><button class="icon-btn" data-act="closemodal">${icon('x')}</button></div>
    <div class="cs-body">
      <div class="profile-hero" style="padding:12px 0">
        ${av(p, 'lg')}<h2>${esc(p.name)}</h2>
        <div class="r">${esc(p.email || `${p.id}@school.edu`)} · @${esc(p.username || p.id)}</div>
        <div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap;justify-content:center">
          ${userRoleBadge(p)}
          ${ms.map(m => `<span class="tag ${m.deptId}">${esc(teamNameByKey(m.deptId))} · ${m.deptRole === 'lead' ? 'Lead' : 'Member'}</span>`).join('')}
        </div>
      </div>
      <div class="pstat">
        <div class="c"><div class="n">${mine.filter(x => x.unit.workflowStatus !== 'approved').length}</div><div class="k">Active</div></div>
        <div class="c"><div class="n" style="color:var(--ok)">${mine.filter(x => x.unit.workflowStatus === 'approved').length}</div><div class="k">Approved</div></div>
        <div class="c"><div class="n">${ms.length}</div><div class="k">Departments</div></div>
      </div>
      ${Store.can.canManageMembers(currentUser()) && p.role !== 'admin' ? `
      <button class="btn block" style="margin-top:14px" data-act="openeditmember" data-id="${esc(p.id)}">${icon('pen')} Edit Departments</button>` : ''}
    </div>
  </div>`;
}

function renderConfirmModal(box) {
  const cm = state.confirmModal;
  box.innerHTML = `
  <div class="overlay" data-act="closeconfirm"></div>
  <div class="sheet confirm-sheet">
    <div class="grab"></div>
    <div class="sheet-head"><div><div class="eyebrow">Confirm Action</div><h2>${esc(cm.title)}</h2></div><button class="icon-btn" data-act="closeconfirm">${icon('x')}</button></div>
    <p style="font-size:14px;color:var(--muted);line-height:1.5;margin:10px 0 18px">${esc(cm.body)}</p>
    <div class="cs-actions" style="border-top:0;padding-top:0">
      <button class="btn" data-act="closeconfirm">Cancel</button>
      <button class="btn ${cm.danger ? 'danger-btn' : 'primary'}" data-act="executeconfirm">${esc(cm.confirmLabel || 'Confirm')}</button>
    </div>
  </div>`;
}

function renderFilePreview(box) {
  const f = state.previewFile;
  box.innerHTML = `
  <div class="overlay" data-act="closepreview"></div>
  <div class="sheet preview-sheet">
    <div class="sheet-head"><div><div class="eyebrow">Preview</div><h2 style="font-size:17px">${esc(f.name)}</h2></div><button class="icon-btn" data-act="closepreview">${icon('x')}</button></div>
    <div class="pv-wrap"><img src="${esc(f.src)}" alt="${esc(f.name)}" class="loaded" /></div>
  </div>`;
}

function openShare(kind, id) {
  const item = kind === 'task' ? Store.getTask(id) : Store.getLibrary().find(a => a.id === id);
  if (!item) return;
  state.share = { kind, id, img: item.image || item.img || 'assets/img/shoot-track.jpg', title: item.title || item.name, caption: `${item.title || item.name} — Media Hub #MediaHub` };
  renderOverlays();
}

function renderShareSheet(box) {
  const s = state.share;
  box.innerHTML = `
    <div class="overlay" data-act="closeshare"></div>
    <div class="sheet">
      <div class="grab"></div>
      <div class="sheet-head"><div><div class="eyebrow">Share</div><h2>${esc(s.title)}</h2></div><button class="icon-btn" data-act="closeshare">${icon('x')}</button></div>
      <div class="share-prev"><img src="${esc(s.img)}" alt=""></div>
      <label>Caption</label>
      <textarea id="shareCaption" data-act="caption">${esc(s.caption)}</textarea>
      <div class="share-row"><span id="capCount">${s.caption.length} characters</span><button class="btn sm" data-act="copy">${icon('copy')} Copy caption</button></div>
    </div>`;
}

/* ============================================================
   LIBRARY MODALS (Upload, Edit/Replace, Folder, Category)
   Every action strictly checks Store.can.canManageLibrary()
   ============================================================ */
function detectFileType(fileName, mimeType) {
  const m = String(mimeType || '').toLowerCase();
  const ext = String(fileName || '').split('.').pop().toLowerCase();
  if (m.startsWith('image/') || ['jpg','jpeg','png','gif','webp','svg','psd'].includes(ext)) return { type:'img', kind: ext.toUpperCase() || 'IMG' };
  if (m.startsWith('video/') || ['mp4','mov','webm','mkv','avi'].includes(ext)) return { type:'vid', kind: ext.toUpperCase() || 'VID' };
  if (m === 'application/pdf' || ext === 'pdf') return { type:'pdf', kind:'PDF' };
  if (['zip','rar','7z','tar','gz'].includes(ext)) return { type:'zip', kind: ext.toUpperCase() };
  return { type:'file', kind: (ext || 'FILE').toUpperCase().slice(0, 6) };
}

function readLibraryFiles(fileList, cb) {
  const files = Array.from(fileList || []);
  if (!files.length) { cb([]); return; }
  const out = [];
  let done = 0;
  files.forEach(file => {
    const info = detectFileType(file.name, file.type);
    const entry = {
      name: file.name,
      mimeType: file.type || '',
      type: info.type,
      kind: info.kind,
      size: fmtBytes(file.size),
      sizeBytes: file.size
    };
    if (file.type && file.type.startsWith('image/') && file.size <= 450 * 1024) {
      const reader = new FileReader();
      reader.onload = () => { entry.src = reader.result; out.push(entry); if (++done === files.length) cb(out); };
      reader.onerror = () => { out.push(entry); if (++done === files.length) cb(out); };
      reader.readAsDataURL(file);
    } else {
      out.push(entry);
      if (++done === files.length) cb(out);
    }
  });
}

function renderUploadResModal(box) {
  const m = state.uploadModal;
  if (!m || !Store.can.canManageLibrary(currentUser())) { state.uploadModal = null; renderOverlays(); return; }
  const folders = Store.getLibraryFolders();
  const cats = Store.getLibraryCategories();

  box.innerHTML = `
  <div class="overlay" data-act="closemodal"></div>
  <div class="sheet compose-sheet wide-sheet">
    <div class="grab"></div>
    <div class="sheet-head">
      <div><div class="eyebrow">Miss Maha · Shared Library</div><h2>Upload New Resource</h2></div>
      <button class="icon-btn" data-act="closemodal" aria-label="Close">${icon('x')}</button>
    </div>
    <div class="cs-body">
      ${m.error ? `<div class="form-error">${esc(m.error)}</div>` : ''}
      <label class="fl">Select File(s) — images, videos, PDFs, ZIPs, docs (multiple supported, max 100 MB each)</label>
      <label class="file-drop">
        <input type="file" id="libUploadInput" multiple data-act="libpickfiles" />
        ${icon('upload')}
        <span>${m.files.length ? `${m.files.length} file(s) selected — click to add more` : 'Choose one or more files to upload'}</span>
      </label>
      ${m.files.length ? `<div class="staged-list">${m.files.map((f, i) => `
        <div class="staged-item">
          ${f.src ? `<img src="${esc(f.src)}" alt="">` : `<div class="si-ic">${icon(resTypeIcon(f.type))}</div>`}
          <div class="grow"><b>${esc(f.name)}</b><span>${esc(f.kind)} · ${esc(f.size)}</span></div>
          <button type="button" class="icon-btn sm" data-act="libremfile" data-id="${i}">${icon('x')}</button>
        </div>`).join('')}</div>` : ''}

      <div class="form-row-2">
        <div>
          <label class="fl" for="ulSection">Section</label>
          <select class="fi" id="ulSection" data-act="ulfield" data-field="section">
            <option value="drive" ${m.section === 'drive' ? 'selected' : ''}>Team Drive</option>
            <option value="assets" ${m.section === 'assets' ? 'selected' : ''}>Assets</option>
          </select>
        </div>
        <div>
          <label class="fl" for="ulFolder">Destination Folder</label>
          <select class="fi" id="ulFolder" data-act="ulfield" data-field="folderId">
            ${folders.map(f => `<option value="${esc(f.id)}" ${m.folderId === f.id ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}
          </select>
        </div>
      </div>

      <label class="fl" for="ulName">Resource Name <span class="opt">leave blank to use file name</span></label>
      <input class="fi" id="ulName" data-act="ulinput" data-field="name" placeholder="e.g. Official MediaHub Logo Pack" value="${esc(m.name)}" />

      <label class="fl" for="ulDesc">Description <span class="opt">optional</span></label>
      <textarea class="fi ta" style="min-height:68px" id="ulDesc" data-act="ulinput" data-field="desc" placeholder="What is this resource and how should the team use it?">${esc(m.desc)}</textarea>

      <div class="form-row-2">
        <div>
          <label class="fl" for="ulCat">Category</label>
          <select class="fi" id="ulCat" data-act="ulfield" data-field="category">
            ${cats.map(c => `<option value="${esc(c)}" ${m.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="fl" for="ulVis">Visibility</label>
          <select class="fi" id="ulVis" data-act="ulfield" data-field="visibility">
            <option value="team" ${m.visibility === 'team' ? 'selected' : ''}>All Team Members</option>
            <option value="all" ${m.visibility === 'all' ? 'selected' : ''}>Public + Team (incl. Guests)</option>
            <option value="photo" ${m.visibility === 'photo' ? 'selected' : ''}>Photography Only</option>
            <option value="design" ${m.visibility === 'design' ? 'selected' : ''}>Graphic Design Only</option>
            <option value="edit" ${m.visibility === 'edit' ? 'selected' : ''}>Video Editing Only</option>
          </select>
        </div>
      </div>

      <label class="fl" for="ulTags">Tags <span class="opt">comma-separated</span></label>
      <input class="fi" id="ulTags" data-act="ulinput" data-field="tags" placeholder="e.g. logo, poster, print, 2026" value="${esc(m.tags)}" />

      ${m.progress > 0 ? `<div class="ul-prog"><div class="bar"><i style="width:${m.progress}%"></i></div><span>Uploading ${m.progress}%…</span></div>` : ''}
      <div class="hint">${icon('lock')} Prototype storage: metadata & small image previews (≤450 KB) save in <code>localStorage</code>. Connect S3/Supabase/Firebase for permanent large-file hosting.</div>
    </div>
    <div class="cs-actions">
      <button type="button" class="btn" data-act="closemodal">Cancel</button>
      <button type="button" class="btn primary" data-act="submituploadres" ${m.uploading ? 'disabled' : ''}>${icon('upload')} Upload ${m.files.length > 1 ? `(${m.files.length} Files)` : 'Resource'}</button>
    </div>
  </div>`;
}

function renderEditResModal(box) {
  const m = state.editResModal;
  if (!m || !Store.can.canManageLibrary(currentUser())) { state.editResModal = null; renderOverlays(); return; }
  const folders = Store.getLibraryFolders();
  const cats = Store.getLibraryCategories();

  box.innerHTML = `
  <div class="overlay" data-act="closemodal"></div>
  <div class="sheet compose-sheet wide-sheet">
    <div class="grab"></div>
    <div class="sheet-head">
      <div><div class="eyebrow">Edit / Replace Resource</div><h2>${esc(m.name)}</h2></div>
      <button class="icon-btn" data-act="closemodal" aria-label="Close">${icon('x')}</button>
    </div>
    <div class="cs-body">
      ${m.error ? `<div class="form-error">${esc(m.error)}</div>` : ''}
      <label class="fl">Resource Name</label>
      <input class="fi" data-act="erinput" data-field="name" value="${esc(m.name)}" />
      <label class="fl">Description</label>
      <textarea class="fi ta" style="min-height:68px" data-act="erinput" data-field="desc">${esc(m.desc)}</textarea>
      <div class="form-row-2">
        <div><label class="fl">Section</label><select class="fi" data-act="erfield" data-field="section">
          <option value="drive" ${m.section === 'drive' ? 'selected' : ''}>Team Drive</option>
          <option value="assets" ${m.section === 'assets' ? 'selected' : ''}>Assets</option>
        </select></div>
        <div><label class="fl">Folder</label><select class="fi" data-act="erfield" data-field="folderId">
          ${folders.map(f => `<option value="${esc(f.id)}" ${m.folderId === f.id ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}
        </select></div>
      </div>
      <div class="form-row-2">
        <div><label class="fl">Category</label><select class="fi" data-act="erfield" data-field="category">
          ${cats.map(c => `<option value="${esc(c)}" ${m.category === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
        </select></div>
        <div><label class="fl">Visibility</label><select class="fi" data-act="erfield" data-field="visibility">
          <option value="team" ${m.visibility === 'team' ? 'selected' : ''}>All Team Members</option>
          <option value="all" ${m.visibility === 'all' ? 'selected' : ''}>Public + Team (incl. Guests)</option>
          <option value="photo" ${m.visibility === 'photo' ? 'selected' : ''}>Photography Only</option>
          <option value="design" ${m.visibility === 'design' ? 'selected' : ''}>Graphic Design Only</option>
          <option value="edit" ${m.visibility === 'edit' ? 'selected' : ''}>Video Editing Only</option>
        </select></div>
      </div>
      <label class="fl">Tags <span class="opt">comma-separated</span></label>
      <input class="fi" data-act="erinput" data-field="tags" value="${esc(m.tags)}" />
      <label class="fl">Replace File <span class="opt">optional</span></label>
      <label class="file-drop">
        <input type="file" data-act="libreplacefile" />
        ${icon('upload')}
        <span>${m.replaceFile ? `Selected replacement: ${esc(m.replaceFile.name)} (${esc(m.replaceFile.size)})` : 'Choose a new file to replace the existing one'}</span>
      </label>
    </div>
    <div class="cs-actions">
      <button type="button" class="btn" data-act="closemodal">Cancel</button>
      <button type="button" class="btn primary" data-act="submiteditres">Save Changes</button>
    </div>
  </div>`;
}

function renderNewFolderModal(box) {
  const m = state.folderModal;
  if (!m || !Store.can.canManageLibrary(currentUser())) { state.folderModal = null; renderOverlays(); return; }
  box.innerHTML = `
  <div class="overlay" data-act="closemodal"></div>
  <div class="sheet confirm-sheet">
    <div class="grab"></div>
    <div class="sheet-head"><div><div class="eyebrow">Team Drive</div><h2>New Folder</h2></div><button class="icon-btn" data-act="closemodal">${icon('x')}</button></div>
    ${m.error ? `<div class="form-error">${esc(m.error)}</div>` : ''}
    <label class="fl">Folder Name</label>
    <input class="fi" id="nfName" placeholder="e.g. Graduation 2026" value="${esc(m.name)}" />
    <label class="fl">Description <span class="opt">optional</span></label>
    <input class="fi" id="nfDesc" placeholder="Short description…" value="${esc(m.desc)}" />
    <div class="cs-actions" style="border-top:0;padding-top:16px">
      <button type="button" class="btn" data-act="closemodal">Cancel</button>
      <button type="button" class="btn primary" data-act="submitnewfolder">Create Folder</button>
    </div>
  </div>`;
}

function renderNewCatModal(box) {
  const m = state.catModal;
  if (!m || !Store.can.canManageLibrary(currentUser())) { state.catModal = null; renderOverlays(); return; }
  box.innerHTML = `
  <div class="overlay" data-act="closemodal"></div>
  <div class="sheet confirm-sheet">
    <div class="grab"></div>
    <div class="sheet-head"><div><div class="eyebrow">Assets</div><h2>New Category</h2></div><button class="icon-btn" data-act="closemodal">${icon('x')}</button></div>
    ${m.error ? `<div class="form-error">${esc(m.error)}</div>` : ''}
    <label class="fl">Category Name</label>
    <input class="fi" id="ncName" placeholder="e.g. Fonts" value="${esc(m.name)}" />
    <div class="cs-actions" style="border-top:0;padding-top:16px">
      <button type="button" class="btn" data-act="closemodal">Cancel</button>
      <button type="button" class="btn primary" data-act="submitnewcat">Add Category</button>
    </div>
  </div>`;
}

/* ============================================================
   REAL AI ASSISTANT CLIENT (calls server-side /api/chat ONLY)
   No hardcoded fake replies!
   ============================================================ */
function seedChat() { return []; }

async function checkAiBackendStatus() {
  state.aiStatus = { ...state.aiStatus, checked: true };
  try {
    const resp = await fetch('/api/chat', { method: 'GET' });
    if (!resp.ok) {
      state.aiStatus = { checked: true, configured: false, model: '' };
    } else {
      const data = await resp.json();
      state.aiStatus = { checked: true, configured: !!data.configured, model: data.model || '' };
    }
  } catch (e) {
    state.aiStatus = { checked: true, configured: false, model: '' };
  }
  if (state.route === '/ai-studio') render();
}

function buildAuthorizedWorkspaceSummary(ctx, deptKey) {
  if (ctx.isGuest) return 'Guest learner viewing Media Team Foundations and public library assets only.';
  if (ctx.isAdmin) {
    const all = Store.getTasks();
    const units = Store.allWorkUnits();
    const awaiting = units.filter(x => x.unit.workflowStatus === 'forwarded_to_admin').length;
    const reqs = Store.getRequests().length;
    return `Admin view: ${all.length} total tasks, ${awaiting} submissions awaiting final approval, ${reqs} pending join requests.`;
  }
  const units = deptWorkUnits(deptKey);
  const avail = units.filter(x => x.unit.workflowStatus === 'available' && !x.unit.assignee).length;
  if (ctx.activeRole === 'lead' && deptKey === ctx.activeDept) {
    const pub = units.filter(x => x.unit.workflowStatus === 'assigned_to_lead').length;
    const rev = units.filter(x => x.unit.workflowStatus === 'submitted').length;
    return `${teamNameByKey(deptKey)} Team Leader: ${pub} waiting to publish, ${rev} submissions waiting for review, ${avail} available tasks.`;
  }
  const mine = units.filter(x => x.unit.assignee === ctx.user.id && x.unit.workflowStatus !== 'approved').length;
  return `${teamNameByKey(deptKey)} Member: ${mine} active claimed task(s), ${avail} available task(s) in this department.`;
}

async function sendAiPrompt(rawText) {
  const ctx = roleContext();
  if (!Store.can.canUseAiAssistant(ctx.user)) return;
  const text = String(rawText || '').trim();
  if (!text || state.aiLoading) return;

  const deptKey = getAiDeptKey(ctx);
  Store.appendAiMessage(ctx.user.id, deptKey, { role: 'user', content: text });
  state.aiLoading = true;
  render();

  const history = Store.getAiConversation(ctx.user.id, deptKey)
    .filter(m => m.role === 'user' || m.role === 'assistant')
    .slice(-16)
    .map(m => ({ role: m.role, content: m.content }));

  try {
    const resp = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        role: ctx.isAdmin ? 'admin' : ctx.isGuest ? 'guest' : ctx.activeRole,
        dept: deptKey,
        userName: ctx.user.name,
        workspaceSummary: buildAuthorizedWorkspaceSummary(ctx, deptKey),
        messages: history
      })
    });

    const data = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      const errMsg = data && data.error
        ? data.error
        : `AI endpoint unavailable (HTTP ${resp.status}). Start "node server.js" with AI_API_KEY configured on the server.`;
      Store.appendAiMessage(ctx.user.id, deptKey, { role: 'error', content: errMsg });
      if (data && data.code === 'AI_NOT_CONFIGURED') {
        state.aiStatus = { checked: true, configured: false, model: '' };
      }
    } else {
      state.aiStatus = { checked: true, configured: true, model: data.model || '' };
      Store.appendAiMessage(ctx.user.id, deptKey, {
        role: 'assistant',
        content: data.reply,
        model: data.model || ''
      });
    }
  } catch (err) {
    Store.appendAiMessage(ctx.user.id, deptKey, {
      role: 'error',
      content: 'Cannot reach /api/chat. On static hosts (like GitHub Pages), deploy api/chat.js or run "node server.js" locally with AI_API_KEY set in the server environment.'
    });
  } finally {
    state.aiLoading = false;
    state.focus = 'chatInput';
    render();
  }
}

/* ============================================================
   EVENT HANDLERS — every mutation checks Store.can.* strictly!
   ============================================================ */
function handleClick(e) {
  // Close notification dropdown when clicking outside the bell + dropdown wrapper
  if (state.notifOpen && !e.target.closest('[data-notif-wrap]')) {
    state.notifOpen = false;
    const dd = document.querySelector('.notif-dd');
    if (dd) dd.remove();
    const bell = document.querySelector('[data-act="togglenotif"]');
    if (bell) { bell.classList.remove('is-open'); bell.setAttribute('aria-expanded', 'false'); }
  }

  const navEl = e.target.closest('[data-nav]');
  if (navEl) {
    if (navEl.dataset.act === 'settaskfilter' && navEl.dataset.id) {
      state.filter = navEl.dataset.id;
    } else if (navEl.dataset.nav === '/all-tasks' && !navEl.dataset.act) {
      state.filter = 'all';
    }
    go(navEl.dataset.nav);
    return;
  }

  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const id = el.dataset.id;
  const ctx = roleContext();
  const u = ctx.user;

  if (act === 'signin') {
    const p = Store.getUser(id);
    if (!p || p.active === false) { toast('This account is deactivated.', true); return; }
    state.user = id;
    const newCtx = Store.getRoleContext(p, null);
    state.activeDept = newCtx.activeDept;
    persistSession(id, newCtx.activeDept);
    state.chat = seedChat(newCtx);
    state.filter = 'all';
    state.team = 'all';
    state.compose = null;
    go(newCtx.isGuest ? '/course' : '/dashboard', { silent: true });
    return;
  }
  if (act === 'toggleallaccts') { state.showAllAccts = !state.showAllAccts; render(); return; }
  if (act === 'signout') {
    state.user = null;
    state.activeDept = null;
    persistSession(null, null);
    state.chat = [];
    state.compose = null;
    closeOverlays();
    go('/signin', { silent: true });
    return;
  }
  if (act === 'switchdept') {
    if (!ctx.depts.includes(id)) return;
    state.activeDept = id;
    persistSession(u.id, id);
    state.filter = 'all';
    const nextCtx = roleContext();
    state.chat = seedChat(nextCtx);
    toast(`Switched to ${teamNameByKey(id)} (${nextCtx.activeRole === 'lead' ? 'Team Leader' : 'Member'})`);
    go('/dashboard', { silent: true });
    return;
  }
  if (act === 'resetdemo') {
    state.confirmModal = {
      title: 'Reset demo data?',
      body: 'This will restore all sample tasks, memberships, join requests, and notifications to defaults.',
      confirmLabel: 'Reset Data',
      danger: true,
      onConfirm: () => {
        Store.resetDemoData();
        state.user = 'maha';
        state.activeDept = null;
        persistSession('maha', null);
        toast('Demo data reset to defaults');
        go('/dashboard', { silent: true });
      }
    };
    renderOverlays();
    return;
  }

  if (act === 'go') { go(id); return; }
  if (act === 'settaskfilter') { state.filter = id; return; }
  if (act === 'theme') {
    const next = id === 'toggle' ? (state.theme === 'dark' ? 'light' : 'dark') : id;
    applyTheme(next, true);
    render();
    return;
  }
  if (act === 'togglenotif') {
    state.notifOpen = !state.notifOpen;
    render();
    return;
  }
  if (act === 'markread') { Store.markAllNotificationsRead(u.id); render(); toast('All caught up'); return; }
  if (act === 'opennotif') {
    Store.markNotificationRead(id, u.id);
    state.notifOpen = false;
    go(el.dataset.link || '/dashboard');
    return;
  }
  if (act === 'notiftab') { state.notifTab = id; state.notifOpen = true; render(); return; }

  // Overlays
  if (act === 'closemodal') {
    state.addMemberModal = null;
    state.editMemberId = null;
    state.profileModalId = null;
    state.uploadModal = null;
    state.editResModal = null;
    state.folderModal = null;
    state.catModal = null;
    renderOverlays();
    return;
  }
  if (act === 'closeconfirm') { state.confirmModal = null; renderOverlays(); return; }
  if (act === 'executeconfirm') {
    const fn = state.confirmModal && state.confirmModal.onConfirm;
    state.confirmModal = null;
    renderOverlays();
    if (fn) fn();
    return;
  }
  if (act === 'previewfile') { state.previewFile = { name: el.dataset.name || 'Preview', src: el.dataset.src }; renderOverlays(); return; }
  if (act === 'closepreview') { state.previewFile = null; renderOverlays(); return; }

  // Filters
  if (act === 'filter') { state.filter = id; render(); return; }
  if (act === 'teamfilter') { state.team = id; render(); return; }
  if (act === 'reviewtab') { state.reviewTab = id; render(); return; }
  if (act === 'leadsubtab') { state.leadSubTab = id; render(); return; }
  if (act === 'tmdept') { state.tmDept = id; render(); return; }
  if (act === 'libtab') { state.libTab = id; state.cat = 'All'; state.query = ''; state.libFolder = 'all'; state.libType = 'all'; render(); return; }
  if (act === 'libfolder') { state.libFolder = id; render(); return; }
  if (act === 'cat') { state.cat = id; render(); return; }
  if (act === 'clearsearch') { state.query = ''; state.cat = 'All'; state.libFolder = 'all'; state.libType = 'all'; state.libSort = 'newest'; render(); return; }

  // Library Resource Actions (strict RBAC: Miss Maha manages; everyone authorized views/downloads)
  if (act === 'openuploadres') {
    if (!Store.can.canManageLibrary(u)) { toast('Access denied. Only Miss Maha can upload resources.', true); return; }
    state.uploadModal = {
      section: state.libTab || 'drive',
      folderId: (state.libFolder && state.libFolder !== 'all') ? state.libFolder : 'shared',
      category: (state.cat && state.cat !== 'All') ? state.cat : (Store.getLibraryCategories()[0] || 'Docs'),
      name: '', desc: '', tags: '', visibility: 'team',
      files: [], progress: 0, uploading: false, error: ''
    };
    renderOverlays();
    return;
  }
  if (act === 'libremfile' && state.uploadModal) {
    state.uploadModal.files.splice(Number(id), 1);
    renderOverlays();
    return;
  }
  if (act === 'submituploadres') {
    if (!Store.can.canManageLibrary(u)) { toast('Access denied. Only Miss Maha can upload resources.', true); return; }
    const m = state.uploadModal;
    if (!m) return;
    if (!m.files.length && !m.name.trim()) {
      m.error = 'Select at least one file (or enter a resource name).';
      renderOverlays();
      return;
    }
    const maxBytes = 100 * 1024 * 1024;
    const tooBig = m.files.find(f => f.sizeBytes > maxBytes);
    if (tooBig) { m.error = `"${tooBig.name}" exceeds the 100 MB limit.`; renderOverlays(); return; }

    m.uploading = true;
    m.progress = 35;
    m.error = '';
    renderOverlays();

    setTimeout(() => {
      const toCreate = m.files.length ? m.files : [{ name: m.name.trim(), type: 'file', kind: 'FILE', size: '—', sizeBytes: 0, src: '' }];
      let anyFailed = false;
      toCreate.forEach((f, idx) => {
        const resName = (toCreate.length === 1 && m.name.trim()) ? m.name.trim() : f.name;
        const r = Store.addLibraryResource({
          section: m.section,
          folderId: m.folderId,
          category: m.category,
          name: resName,
          desc: m.desc,
          fileName: f.name,
          kind: f.kind,
          type: f.type,
          size: f.size,
          sizeBytes: f.sizeBytes,
          tags: m.tags,
          visibility: m.visibility,
          src: f.src || ''
        }, u);
        if (!r.ok) anyFailed = true;
        m.progress = Math.round(((idx + 1) / toCreate.length) * 100);
      });
      state.uploadModal = null;
      state.libTab = m.section;
      toast(anyFailed ? 'Some files could not be saved.' : `Uploaded ${toCreate.length} resource(s) to Library`);
      render();
    }, 220);
    return;
  }
  if (act === 'openeditres') {
    if (!Store.can.canManageLibrary(u)) { toast('Access denied. Only Miss Maha can edit resources.', true); return; }
    const res = Store.getLibraryResource(id, u);
    if (!res) { toast('Resource not found.', true); return; }
    state.editResModal = {
      id: res.id, name: res.name, desc: res.desc || '', section: res.section,
      folderId: res.folderId || 'shared', category: res.category || 'Docs',
      visibility: res.visibility || 'team', tags: (res.tags || []).join(', '),
      replaceFile: null, error: ''
    };
    renderOverlays();
    return;
  }
  if (act === 'submiteditres') {
    if (!Store.can.canManageLibrary(u)) { toast('Access denied. Only Miss Maha can edit resources.', true); return; }
    const m = state.editResModal;
    if (!m) return;
    const res = Store.updateLibraryResource(m.id, {
      name: m.name, desc: m.desc, section: m.section, folderId: m.folderId,
      category: m.category, visibility: m.visibility, tags: m.tags, replaceFile: m.replaceFile
    }, u);
    if (!res.ok) { m.error = res.error; renderOverlays(); return; }
    state.editResModal = null;
    toast('Resource updated');
    render();
    return;
  }
  if (act === 'confirmdeleteres') {
    if (!Store.can.canManageLibrary(u)) { toast('Access denied. Only Miss Maha can delete resources.', true); return; }
    const res = Store.getLibraryResource(id, u);
    if (!res) return;
    state.confirmModal = {
      title: `Delete "${res.name}"?`,
      body: 'This permanently removes the resource from the shared MediaHub Library.',
      confirmLabel: 'Delete Resource',
      danger: true,
      onConfirm: () => {
        const r = Store.deleteLibraryResource(id, u);
        if (!r.ok) { toast(r.error, true); return; }
        toast('Resource deleted');
        render();
      }
    };
    renderOverlays();
    return;
  }
  if (act === 'opennewfolder') {
    if (!Store.can.canManageLibrary(u)) { toast('Access denied. Only Miss Maha can create folders.', true); return; }
    state.folderModal = { name: '', desc: '', error: '' };
    renderOverlays();
    return;
  }
  if (act === 'submitnewfolder') {
    const nm = document.getElementById('nfName');
    const ds = document.getElementById('nfDesc');
    const r = Store.createLibraryFolder({ name: nm ? nm.value : '', desc: ds ? ds.value : '' }, u);
    if (!r.ok) { state.folderModal.error = r.error; renderOverlays(); return; }
    state.folderModal = null;
    toast(`Folder "${r.folder.name}" created`);
    render();
    return;
  }
  if (act === 'opennewcat') {
    if (!Store.can.canManageLibrary(u)) { toast('Access denied. Only Miss Maha can create categories.', true); return; }
    state.catModal = { name: '', error: '' };
    renderOverlays();
    return;
  }
  if (act === 'submitnewcat') {
    const nm = document.getElementById('ncName');
    const r = Store.createLibraryCategory(nm ? nm.value : '', u);
    if (!r.ok) { state.catModal.error = r.error; renderOverlays(); return; }
    state.catModal = null;
    toast(`Category "${r.category}" added`);
    render();
    return;
  }
  if (act === 'previewres') {
    const res = Store.getLibraryResource(id, u);
    if (!res) { toast('Access denied or resource not found.', true); return; }
    if (res.src || res.img) {
      state.previewFile = { name: res.name, src: res.src || res.img };
      renderOverlays();
    } else {
      toast(`${res.name} (${res.kind}) — connect file storage backend for inline preview.`);
    }
    return;
  }
  if (act === 'downloadres') {
    const res = Store.getLibraryResource(id, u);
    if (!res) { toast('Access denied or resource not found.', true); return; }
    if (res.src && String(res.src).startsWith('data:')) {
      const a = document.createElement('a');
      a.href = res.src;
      a.download = res.fileName || res.name;
      a.click();
      toast(`Downloading ${res.fileName || res.name}`);
    } else {
      toast(`Prototype: download simulated for "${res.fileName || res.name}".`);
    }
    return;
  }
  if (act === 'copyreslink') {
    const res = Store.getLibraryResource(id, u);
    if (!res) { toast('Access denied.', true); return; }
    const url = `${location.origin}${location.pathname}#/library?res=${encodeURIComponent(res.id)}`;
    if (navigator.clipboard) navigator.clipboard.writeText(url).catch(() => {});
    toast('Resource link copied');
    return;
  }

  // Create Task page (Miss Maha ONLY)
  if (act === 'composetype') { if (!Store.can.canCreateTask(u)) return; state.compose.type = id; render(); return; }
  if (act === 'composecreate') { submitCompose(); return; }
  if (act === 'composeremfile') { if (!Store.can.canCreateTask(u)) return; state.compose.attachments.splice(Number(id), 1); render(); return; }
  if (act === 'addsubdraft') {
    if (!Store.can.canCreateTask(u)) return;
    state.compose.subtasks.push({ id: 'tmp_' + Date.now(), title: '', desc: '', dept: 'photo', priority: state.compose.priority || 'medium', due: state.compose.due || '' });
    render();
    return;
  }
  if (act === 'removesubdraft') {
    if (!Store.can.canCreateTask(u)) return;
    if (state.compose.subtasks.length > 1) { state.compose.subtasks.splice(Number(id), 1); render(); }
    return;
  }

  // Task workflow actions — STRICT centralized permission checks
  if (act === 'quickpublish') {
    const res = Store.publishUnit(el.dataset.task, el.dataset.sub || null, '', u);
    if (!res.ok) { toast(res.error, true); return; }
    toast('Published to Available Tasks');
    render();
    return;
  }
  if (act === 'publishunit') {
    const instrEl = document.getElementById('leadInstr');
    const res = Store.publishUnit(el.dataset.task, el.dataset.sub || null, instrEl ? instrEl.value : '', u);
    if (!res.ok) { toast(res.error, true); return; }
    toast('Published to Available Tasks — department members notified');
    render();
    return;
  }
  if (act === 'saveleadinstr') {
    const instrEl = document.getElementById('leadInstrEdit');
    const res = Store.updateLeaderInstructions(el.dataset.task, el.dataset.sub || null, instrEl ? instrEl.value : '', u);
    if (!res.ok) { toast(res.error, true); return; }
    toast('Team instructions updated');
    render();
    return;
  }
  if (act === 'claimunit') {
    if (!Store.can.canClaimTask(u)) { toast('Only department members can claim tasks.', true); return; }
    const res = Store.claimUnit(el.dataset.task, el.dataset.sub || null, u);
    if (!res.ok) { toast(res.error, true); return; }
    toast('Task claimed! Added to My Tasks.');
    render();
    return;
  }
  if (act === 'releaseunit') {
    const taskId = el.dataset.task;
    const subId = el.dataset.sub || null;
    state.confirmModal = {
      title: 'Release task to Available pool?',
      body: 'This unassigns the current member and reopens the task for department members to claim.',
      confirmLabel: 'Release Task',
      danger: false,
      onConfirm: () => {
        const res = Store.releaseUnit(taskId, subId, u);
        if (!res.ok) { toast(res.error, true); return; }
        toast('Released back to Available Tasks');
        render();
      }
    };
    renderOverlays();
    return;
  }
  if (act === 'removestaged') {
    state.stagedFiles.splice(Number(id), 1);
    const sf = document.getElementById('stagedFiles');
    if (sf) sf.innerHTML = renderStagedFiles(state.stagedFiles);
    return;
  }
  if (act === 'submitwork') {
    if (ctx.isAdmin || ctx.activeRole !== 'member') { toast('Only assigned members can submit work.', true); return; }
    const noteEl = document.getElementById('subNote');
    const res = Store.submitWork(el.dataset.task, el.dataset.sub || null, {
      note: noteEl ? noteEl.value : '',
      files: state.stagedFiles.slice()
    }, u);
    if (!res.ok) { toast(res.error, true); return; }
    state.stagedFiles = [];
    state.subNoteDraft = '';
    toast(`Submitted v${res.version} to your Team Leader`);
    render();
    return;
  }
  if (act === 'leadreview' || act === 'leadreviewcard') {
    const noteEl = act === 'leadreviewcard' ? document.getElementById(el.dataset.noteel) : document.getElementById('leadReviewNote');
    const res = Store.leaderReview(el.dataset.task, el.dataset.sub || null, {
      decision: el.dataset.decision,
      note: noteEl ? noteEl.value : ''
    }, u);
    if (!res.ok) { toast(res.error, true); return; }
    toast(el.dataset.decision === 'approve' ? 'Approved & forwarded to Miss Maha' : 'Revision requested — returned to member');
    render();
    return;
  }
  if (act === 'adminreview' || act === 'adminreviewcard') {
    if (!Store.can.canFinalApproveSubmission(u)) { toast('Only Miss Maha can give final approval.', true); return; }
    const noteEl = act === 'adminreviewcard' ? document.getElementById(el.dataset.noteel) : document.getElementById('adminReviewNote');
    const res = Store.adminReview(el.dataset.task, el.dataset.sub || null, {
      decision: el.dataset.decision,
      note: noteEl ? noteEl.value : ''
    }, u);
    if (!res.ok) { toast(res.error, true); return; }
    toast(el.dataset.decision === 'approve' ? 'Final approval granted!' : 'Revision sent back through Team Leader');
    render();
    return;
  }
  if (act === 'comment') {
    const input = document.getElementById('commentInput');
    const res = Store.addComment(el.dataset.task, el.dataset.sub || null, input ? input.value : '', u);
    if (!res.ok) { toast(res.error, true); return; }
    toast('Comment added');
    render();
    return;
  }

  // Team Management (Miss Maha ONLY)
  if (act === 'openaddmember') { openAddMemberModal(); return; }
  if (act === 'addmmode') { state.addMemberModal.mode = id; state.addMemberModal.error = ''; renderOverlays(); return; }
  if (act === 'submitaddmember') {
    if (!Store.can.canManageMembers(u)) { toast('Access denied.', true); return; }
    const m = state.addMemberModal;
    if (!m) return;
    const res = m.mode === 'existing' ? Store.addMembership(m.userId, m.deptId, m.deptRole, u) : Store.createUserAccount(m, u);
    if (!res.ok) { m.error = res.error; renderOverlays(); return; }
    state.addMemberModal = null;
    toast(m.mode === 'existing' ? 'Member assigned to department' : `Account created for ${res.user.name}`);
    render();
    return;
  }
  if (act === 'viewprofile') { state.profileModalId = id; renderOverlays(); return; }
  if (act === 'openeditmember') {
    if (!Store.can.canManageMembers(u)) { toast('Only Miss Maha can edit departments.', true); return; }
    state.profileModalId = null;
    state.editMemberId = id;
    renderOverlays();
    return;
  }
  if (act === 'quickadddept') {
    const res = Store.addMembership(el.dataset.user, el.dataset.dept, el.dataset.role, u);
    if (!res.ok) { toast(res.error, true); return; }
    toast(`Added to ${teamNameByKey(el.dataset.dept)}`);
    renderOverlays();
    render();
    return;
  }
  if (act === 'confirmremove') {
    if (!Store.can.canManageMembers(u)) { toast('Access denied.', true); return; }
    const userId = el.dataset.user, deptId = el.dataset.dept;
    const target = Store.getUser(userId);
    if (!target) return;
    state.confirmModal = {
      title: `Remove from ${teamNameByKey(deptId)}?`,
      body: `Remove ${target.name} from ${teamNameByKey(deptId)}? Their other department memberships remain untouched.`,
      confirmLabel: 'Remove from Department',
      danger: true,
      onConfirm: () => {
        const res = Store.removeMembership(userId, deptId, u);
        if (!res.ok) { toast(res.error, true); return; }
        toast(`${target.name.split(' ')[0]} removed from ${teamNameByKey(deptId)}`);
        render();
      }
    };
    renderOverlays();
    return;
  }
  if (act === 'confirmtoggleactive') {
    if (!Store.can.canManageMembers(u)) { toast('Access denied.', true); return; }
    const target = Store.getUser(id);
    if (!target) return;
    const deactivating = target.active !== false;
    state.confirmModal = {
      title: deactivating ? `Deactivate ${target.name}?` : `Reactivate ${target.name}?`,
      body: deactivating ? 'They cannot sign in until reactivated.' : 'They regain access to their assigned departments.',
      confirmLabel: deactivating ? 'Deactivate' : 'Reactivate',
      danger: deactivating,
      onConfirm: () => {
        const res = Store.toggleUserActive(id, u);
        if (!res.ok) { toast(res.error, true); return; }
        toast(deactivating ? 'Account deactivated' : 'Account reactivated');
        render();
      }
    };
    renderOverlays();
    return;
  }

  // Join Requests (Miss Maha ONLY — reads chosen dept + role!)
  if (act === 'approve') {
    if (!Store.can.canApproveJoinRequests(u)) { toast('Only Miss Maha can approve join requests.', true); return; }
    const deptEl = document.getElementById('jrDept_' + id);
    const roleEl = document.getElementById('jrRole_' + id);
    const res = Store.approveJoinRequest(id, deptEl ? deptEl.value : undefined, roleEl ? roleEl.value : 'member', u);
    if (!res.ok) { toast(res.error, true); return; }
    toast(`Approved & assigned to ${teamNameByKey(res.deptId)} as ${res.deptRole === 'lead' ? 'Team Leader' : 'Team Member'}`);
    render();
    return;
  }
  if (act === 'decline') {
    if (!Store.can.canApproveJoinRequests(u)) { toast('Only Miss Maha can reject join requests.', true); return; }
    const res = Store.declineJoinRequest(id, u);
    if (!res.ok) { toast(res.error, true); return; }
    toast('Join request rejected');
    render();
    return;
  }

  // Guest course & apply
  if (act === 'module') { const done = Store.toggleCourseModule(Number(id)); toast(done ? 'Module complete' : 'Module reopened'); render(); return; }
  if (act === 'applyteam') { state.applyTeam = id; render(); return; }
  if (act === 'apply') {
    const noteEl = document.getElementById('applyNote');
    Store.getRequests().unshift({
      id: 'r_' + Date.now().toString(36),
      person: u.id,
      team: state.applyTeam || 'design',
      when: 'just now',
      note: (noteEl && noteEl.value.trim()) || 'Requested to join the Media Team.'
    });
    Store.notify(Store.getPeople().filter(p => p.role === 'admin').map(p => p.id), {
      icon: 'userPlus',
      title: `${u.name} requested to join ${teamNameByKey(state.applyTeam || 'design')}`,
      detail: 'Review in Join Requests',
      link: '/join-requests'
    });
    Store.saveDB();
    go('/status');
    toast('Join request sent to Miss Maha');
    return;
  }

  // Share / assets
  if (act === 'share') { openShare(el.dataset.kind, id); return; }
  if (act === 'closeshare') { state.share = null; renderOverlays(); return; }
  if (act === 'copy') { if (state.share && navigator.clipboard) navigator.clipboard.writeText(state.share.caption).catch(() => {}); toast('Caption copied'); return; }
  if (act === 'downloadasset') { toast('Prototype: download simulated'); return; }

  // AI Assistant (real server-side /api/chat)
  if (act === 'clearai') {
    const deptKey = getAiDeptKey(ctx);
    Store.clearAiConversation(u.id, deptKey);
    toast('Conversation cleared');
    render();
    return;
  }
  if (act === 'ask') {
    sendAiPrompt(decodeURIComponent(id));
    return;
  }
  if (act === 'chatsend') {
    const input = document.getElementById('chatInput');
    const q = input && input.value.trim();
    if (!q) return;
    input.value = '';
    sendAiPrompt(q);
    return;
  }
}

function handleInput(e) {
  const act = e.target.dataset && e.target.dataset.act;
  if (act === 'search') { state.query = e.target.value; state.focus = 'libSearch'; render(); return; }
  if (act === 'tmsearch') { state.tmQuery = e.target.value; state.focus = 'tmSearch'; render(); return; }
  if (e.target.id === 'subNote') { state.subNoteDraft = e.target.value; return; }
  if (act === 'caption' && state.share) {
    state.share.caption = e.target.value;
    const c = document.getElementById('capCount');
    if (c) c.textContent = e.target.value.length + ' characters';
    return;
  }
  if (state.compose) {
    if (act === 'ctitle') { state.compose.title = e.target.value; updateComposeBtn(); }
    if (act === 'cdesc') state.compose.desc = e.target.value;
    if (act === 'subdrafttitle') { state.compose.subtasks[Number(e.target.dataset.idx)].title = e.target.value; updateComposeBtn(); }
    if (act === 'subdraftdesc') state.compose.subtasks[Number(e.target.dataset.idx)].desc = e.target.value;
  }
  if (state.addMemberModal && act === 'nmfield') {
    state.addMemberModal[e.target.dataset.field] = e.target.value;
  }
  if (state.uploadModal && act === 'ulinput') {
    state.uploadModal[e.target.dataset.field] = e.target.value;
  }
  if (state.editResModal && act === 'erinput') {
    state.editResModal[e.target.dataset.field] = e.target.value;
  }
}

function updateComposeBtn() {
  const btn = document.getElementById('cCreate');
  if (!btn || !state.compose) return;
  const c = state.compose;
  btn.disabled = !(c.title.trim() && (c.type === 'normal' || c.subtasks.some(s => s.title.trim())));
}

function handleChange(e) {
  const act = e.target.dataset && e.target.dataset.act;
  if (act === 'tmrole') { state.tmRole = e.target.value; render(); return; }
  if (act === 'libtype') { state.libType = e.target.value; render(); return; }
  if (act === 'libsort') { state.libSort = e.target.value; render(); return; }
  if (act === 'aidept') { state.aiDept = e.target.value; render(); return; }
  if (act === 'libpickfiles' && state.uploadModal) {
    readLibraryFiles(e.target.files, (files) => {
      state.uploadModal.files = state.uploadModal.files.concat(files);
      state.uploadModal.error = '';
      renderOverlays();
    });
    return;
  }
  if (act === 'libreplacefile' && state.editResModal) {
    readLibraryFiles(e.target.files, (files) => {
      if (files.length) state.editResModal.replaceFile = files[0];
      renderOverlays();
    });
    return;
  }
  if (state.uploadModal && act === 'ulfield') { state.uploadModal[e.target.dataset.field] = e.target.value; return; }
  if (state.editResModal && act === 'erfield') { state.editResModal[e.target.dataset.field] = e.target.value; return; }
  if (act === 'switchdeptsel') {
    const id = e.target.value;
    const ctx = roleContext();
    if (!ctx.depts.includes(id)) return;
    state.activeDept = id;
    persistSession(ctx.user.id, id);
    state.filter = 'all';
    const nextCtx = roleContext();
    state.chat = seedChat(nextCtx);
    toast(`Switched to ${teamNameByKey(id)} (${nextCtx.activeRole === 'lead' ? 'Team Leader' : 'Member'})`);
    go('/dashboard', { silent: true });
    return;
  }
  if (act === 'stagefiles') {
    readFilesList(e.target.files, (files) => {
      state.stagedFiles = state.stagedFiles.concat(files);
      const sf = document.getElementById('stagedFiles');
      if (sf) sf.innerHTML = renderStagedFiles(state.stagedFiles);
    });
    return;
  }
  if (act === 'composefiles' && state.compose) {
    readFilesList(e.target.files, (files) => { state.compose.attachments = state.compose.attachments.concat(files); render(); });
    return;
  }
  if (state.compose) {
    if (act === 'composeprio') { state.compose.priority = e.target.value; return; }
    if (act === 'composedue') { state.compose.due = e.target.value; return; }
    if (act === 'composedept') { state.compose.dept = e.target.value; render(); return; }
    if (act === 'subdraftdept') { state.compose.subtasks[Number(e.target.dataset.idx)].dept = e.target.value; render(); return; }
    if (act === 'subdraftprio') { state.compose.subtasks[Number(e.target.dataset.idx)].priority = e.target.value; return; }
    if (act === 'subdraftdue') { state.compose.subtasks[Number(e.target.dataset.idx)].due = e.target.value; return; }
  }
  if (state.addMemberModal) {
    if (act === 'amuser') { state.addMemberModal.userId = e.target.value; state.addMemberModal.error = ''; renderOverlays(); return; }
    if (act === 'amdept') { state.addMemberModal.deptId = e.target.value; state.addMemberModal.error = ''; renderOverlays(); return; }
    if (act === 'amrole') { state.addMemberModal.deptRole = e.target.value; renderOverlays(); return; }
  }
  if (act === 'editdeptrole') {
    const res = Store.updateMembershipRole(e.target.dataset.user, e.target.dataset.dept, e.target.value, currentUser());
    if (!res.ok) { toast(res.error, true); return; }
    toast('Department role updated');
    renderOverlays();
    render();
    return;
  }
}

function handleKey(e) {
  if (e.key === 'Escape' && state.notifOpen) {
    state.notifOpen = false;
    render();
    return;
  }
  if (e.key === 'Enter' && e.target.id === 'chatInput') {
    e.preventDefault();
    const q = e.target.value.trim();
    if (!q) return;
    e.target.value = '';
    sendAiPrompt(q);
  }
  if (e.key === 'Enter' && e.target.id === 'commentInput') {
    e.preventDefault();
    const btn = e.target.parentElement.querySelector('[data-act="comment"]');
    if (btn) btn.click();
  }
}

function markImages(root) {
  (root || document).querySelectorAll('img').forEach((img) => {
    if (img.complete && img.naturalWidth) img.classList.add('loaded');
    else img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
  });
}

document.addEventListener('error', (e) => {
  const t = e.target;
  if (t && t.tagName === 'IMG') { t.classList.add('img-fail'); t.setAttribute('aria-hidden', 'true'); }
}, true);

/* ---------------- boot ---------------- */
function boot() {
  const appEl = document.getElementById('app');
  const sheetEl = document.getElementById('sheet');
  appEl.addEventListener('click', handleClick);
  appEl.addEventListener('input', handleInput);
  appEl.addEventListener('change', handleChange);
  appEl.addEventListener('keydown', handleKey);
  sheetEl.addEventListener('click', handleClick);
  sheetEl.addEventListener('input', handleInput);
  sheetEl.addEventListener('change', handleChange);

  const params = new URLSearchParams(location.search);
  const forcedTheme = params.get('theme');
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('mh-theme'); } catch (e) {}
  const systemLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
  applyTheme(forcedTheme || savedTheme || (systemLight ? 'light' : 'dark'), !forcedTheme);

  const as = params.get('u');
  let savedUser = null, savedDept = null;
  try {
    savedUser = localStorage.getItem('mh-session-user');
    savedDept = localStorage.getItem('mh-active-dept');
  } catch (e) {}

  const targetUser = (as && Store.getUser(as)) ? as : (savedUser && Store.getUser(savedUser) ? savedUser : null);
  if (targetUser) {
    state.user = targetUser;
    const ctx = Store.getRoleContext(targetUser, savedDept);
    state.activeDept = ctx.activeDept;
    state.chat = seedChat(ctx);
  }

  const hash = (location.hash || '').replace('#', '');
  const ctx = roleContext();
  if (!ctx.user) {
    state.route = '/signin';
  } else {
    const requested = normalizePath(hash || (ctx.isGuest ? '/course' : '/dashboard'), ctx);
    if (canVisitRoute(ctx, requested)) {
      state.route = requested;
    } else {
      state.route = ctx.isGuest ? '/course' : '/dashboard';
    }
    if (state.route === '/create-task' && !state.compose) initComposeDraft();
  }
  if (location.hash !== '#' + state.route) { try { history.replaceState(null, '', '#' + state.route); } catch (e) {} }
  render();

  window.addEventListener('hashchange', () => {
    const h = (location.hash || '').replace('#', '');
    if (!h) return;
    go(h);
  });
}

document.addEventListener('DOMContentLoaded', boot);
