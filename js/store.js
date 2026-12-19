/* Media Hub — Store: persistence (localStorage), workflow engine, strict RBAC & targeted notifications.
   Note: Prototype-only client-side persistence. Swap this layer with a real API/backend for production. */

const Store = (() => {
  const STORAGE_KEY = 'mh-store-v3';

  const WORKFLOW_META = {
    assigned_to_lead:   { label: 'Assigned to Lead',     cls: 'todo',     short: 'To Publish',       step: 0 },
    available:          { label: 'Available',            cls: 'available',short: 'Available',        step: 1 },
    in_progress:        { label: 'In Progress',          cls: 'progress', short: 'In Progress',      step: 2 },
    submitted:          { label: 'Submitted / In Review',cls: 'review',   short: 'Leader Review',    step: 3 },
    leader_revision:    { label: 'Revision Requested',   cls: 'revision', short: 'Leader Revision',  step: 2 },
    forwarded_to_admin: { label: 'Awaiting Miss Maha',   cls: 'adminrev', short: 'Final Review',     step: 4 },
    admin_revision:     { label: 'Revision (Miss Maha)', cls: 'revision', short: 'Admin Revision',   step: 2 },
    approved:           { label: 'Completed',            cls: 'done',     short: 'Approved',         step: 5 }
  };

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function nowStamp() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function fmtDue(iso) {
    if (!iso) return 'No deadline';
    const d = new Date(iso + 'T12:00:00');
    if (isNaN(d.getTime())) return 'No deadline';
    const wd = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];
    const mo = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()];
    return `${wd} ${d.getDate()} ${mo}`;
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function makeInitialDB() {
    return {
      version: 3,
      teams: deepClone(DATA.teams),
      deptOrder: deepClone(DATA.DEPT_ORDER),
      people: deepClone(DATA.people),
      memberships: deepClone(DATA.memberships),
      tasks: deepClone(DATA.tasks),
      requests: deepClone(DATA.requests),
      activity: deepClone(DATA.activity),
      notifications: deepClone(DATA.notifications),
      libraryFolders: deepClone(DATA.libraryFolders),
      libraryCategories: deepClone(DATA.libraryCategories),
      libraryResources: deepClone(DATA.libraryResources),
      library: deepClone(DATA.library),
      drive: deepClone(DATA.drive),
      aiConversations: {},
      courseProgress: {},
      counters: { task: 100, sub: 100 }
    };
  }

  let db = loadDB();

  function loadDB() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === 3 && Array.isArray(parsed.tasks) && Array.isArray(parsed.people) && Array.isArray(parsed.memberships)) {
          if (!Array.isArray(parsed.libraryFolders)) parsed.libraryFolders = deepClone(DATA.libraryFolders);
          if (!Array.isArray(parsed.libraryCategories)) parsed.libraryCategories = deepClone(DATA.libraryCategories);
          if (!Array.isArray(parsed.libraryResources)) parsed.libraryResources = deepClone(DATA.libraryResources);
          if (!parsed.aiConversations || typeof parsed.aiConversations !== 'object') parsed.aiConversations = {};
          return parsed;
        }
      }
    } catch (e) {
      // ignore storage errors
    }
    return makeInitialDB();
  }

  function saveDB() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
      return true;
    } catch (e) {
      // Quota exceeded (e.g. very large inline file previews). Strip inline data URIs only on copy?
      // Better: warn caller cleanly without crashing.
      console.warn('MediaHub: localStorage save failed', e);
      return false;
    }
  }

  function resetDemoData() {
    db = makeInitialDB();
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    saveDB();
    return db;
  }

  /* ---------------- read helpers ---------------- */
  function getDB() { return db; }
  function getTeams() { return db.teams; }
  function getDeptOrder() { return db.deptOrder || ['photo', 'design', 'edit']; }
  function getPeople() { return db.people; }
  function getMemberships() { return db.memberships; }
  function getTasks() { return db.tasks; }
  function getRequests() { return db.requests; }
  function getActivity() { return db.activity; }
  function getLibrary() { return db.library; }
  function getDrive() { return db.drive; }

  function getUser(id) {
    if (!id) return null;
    return db.people.find(p => p.id === id) || null;
  }

  function getDeptLeader(deptId) {
    const m = db.memberships.find(x => x.deptId === deptId && x.deptRole === 'lead' && isActiveUser(x.userId));
    if (m) return getUser(m.userId);
    const t = db.teams[deptId];
    return t && t.lead ? getUser(t.lead) : null;
  }

  function getDeptLeaderIds(deptId) {
    const ids = db.memberships
      .filter(x => x.deptId === deptId && x.deptRole === 'lead' && isActiveUser(x.userId))
      .map(x => x.userId);
    if (!ids.length && db.teams[deptId] && db.teams[deptId].lead) {
      if (isActiveUser(db.teams[deptId].lead)) ids.push(db.teams[deptId].lead);
    }
    return Array.from(new Set(ids));
  }

  function getDeptMemberIds(deptId, includeLeads = false) {
    return Array.from(new Set(
      db.memberships
        .filter(x => x.deptId === deptId && (includeLeads || x.deptRole === 'member') && isActiveUser(x.userId))
        .map(x => x.userId)
    ));
  }

  function isActiveUser(userId) {
    const u = getUser(userId);
    return !!(u && u.active !== false);
  }

  function userMemberships(userId) {
    return db.memberships.filter(m => m.userId === userId);
  }

  function userDepts(userId) {
    return Array.from(new Set(userMemberships(userId).map(m => m.deptId)));
  }

  function leadDepts(userId) {
    return Array.from(new Set(userMemberships(userId).filter(m => m.deptRole === 'lead').map(m => m.deptId)));
  }

  function memberDepts(userId) {
    return Array.from(new Set(userMemberships(userId).filter(m => m.deptRole === 'member').map(m => m.deptId)));
  }

  function isAdmin(u) {
    const user = typeof u === 'string' ? getUser(u) : u;
    return !!(user && user.role === 'admin' && user.active !== false);
  }

  function isGuest(u) {
    const user = typeof u === 'string' ? getUser(u) : u;
    return !!(user && user.role === 'guest');
  }

  function isLeadOf(userId, deptId) {
    return db.memberships.some(m => m.userId === userId && m.deptId === deptId && m.deptRole === 'lead');
  }

  function isMemberOf(userId, deptId) {
    return db.memberships.some(m => m.userId === userId && m.deptId === deptId && m.deptRole === 'member');
  }

  function isInDept(userId, deptId) {
    return db.memberships.some(m => m.userId === userId && m.deptId === deptId);
  }

  function hasAnyLeadRole(u) {
    const user = typeof u === 'string' ? getUser(u) : u;
    if (!user || isAdmin(user) || isGuest(user)) return false;
    return leadDepts(user.id).length > 0;
  }

  function hasAnyMemberRole(u) {
    const user = typeof u === 'string' ? getUser(u) : u;
    if (!user || isAdmin(user) || isGuest(user)) return false;
    return memberDepts(user.id).length > 0;
  }

  function getPrimaryDept(userId) {
    const ms = userMemberships(userId);
    const lead = ms.find(m => m.deptRole === 'lead');
    if (lead) return lead.deptId;
    return ms.length ? ms[0].deptId : null;
  }

  function getPrimaryRoleType(u) {
    const user = typeof u === 'string' ? getUser(u) : u;
    if (!user) return 'guest';
    if (user.role === 'admin') return 'admin';
    if (user.role === 'guest') return 'guest';
    if (leadDepts(user.id).length > 0) return 'lead';
    return 'member';
  }

  /* Sync legacy user.team/title helpers and team.lead pointer after membership updates */
  function syncLegacyPointers() {
    getDeptOrder().forEach(deptId => {
      const leadM = db.memberships.find(m => m.deptId === deptId && m.deptRole === 'lead' && isActiveUser(m.userId));
      db.teams[deptId].lead = leadM ? leadM.userId : null;
    });
    db.people.forEach(p => {
      if (p.role === 'admin') { p.team = 'all'; return; }
      const ms = userMemberships(p.id);
      if (ms.length) {
        p.role = 'member'; // system role; department role lives in memberships
        p.team = getPrimaryDept(p.id);
      } else if (p.role !== 'guest') {
        p.team = 'none';
      }
    });
  }

  /* ---------------- task / unit resolution ---------------- */
  function getTask(taskId) {
    return db.tasks.find(t => t.id === taskId) || null;
  }

  function getSubtask(taskId, subId) {
    const t = getTask(taskId);
    if (!t || !Array.isArray(t.subtasks)) return null;
    return t.subtasks.find(s => s.id === subId) || null;
  }

  function getUnit(taskId, subId) {
    if (subId) {
      const parent = getTask(taskId);
      const sub = parent && Array.isArray(parent.subtasks) ? parent.subtasks.find(s => s.id === subId) : null;
      return sub ? { unit: sub, parent, isSubtask: true } : null;
    }
    const task = getTask(taskId);
    return task ? { unit: task, parent: null, isSubtask: false } : null;
  }

  function unitLink(unit, parent) {
    return parent ? `/tasks/${parent.id}/sub/${unit.id}` : `/tasks/${unit.id}`;
  }

  /* Flattens all actionable work units: normal tasks + every subtask of tree tasks */
  function allWorkUnits() {
    const out = [];
    db.tasks.forEach(t => {
      if (t.type === 'tree') {
        (t.subtasks || []).forEach(s => out.push({ unit: s, parent: t, isSubtask: true }));
      } else {
        out.push({ unit: t, parent: null, isSubtask: false });
      }
    });
    return out;
  }

  function treeStats(task) {
    if (!task || task.type !== 'tree') return null;
    const subs = task.subtasks || [];
    const total = subs.length;
    const approved = subs.filter(s => s.workflowStatus === 'approved').length;
    const assignedToLead = subs.filter(s => s.workflowStatus === 'assigned_to_lead').length;
    const available = subs.filter(s => s.workflowStatus === 'available').length;
    const inProgress = subs.filter(s => s.workflowStatus === 'in_progress').length;
    const waitingLeaderReview = subs.filter(s => s.workflowStatus === 'submitted').length;
    const awaitingAdmin = subs.filter(s => s.workflowStatus === 'forwarded_to_admin').length;
    const revision = subs.filter(s => s.workflowStatus === 'leader_revision' || s.workflowStatus === 'admin_revision').length;
    const pct = total ? Math.round((approved / total) * 100) : 0;
    const depts = Array.from(new Set(subs.map(s => s.dept).filter(Boolean)));
    return { total, approved, done: approved, assignedToLead, available, inProgress, waitingLeaderReview, awaitingAdmin, revision, pct, depts };
  }

  function recomputeParentStatus(parent) {
    if (!parent || parent.type !== 'tree') return;
    const st = treeStats(parent);
    if (st.total > 0 && st.approved === st.total) {
      parent.workflowStatus = 'approved';
      parent.status = 'done';
      if (!parent.finalApprovedAt) {
        parent.finalApprovedBy = 'maha';
        parent.finalApprovedAt = nowStamp();
      }
    } else if (st.awaitingAdmin > 0) {
      parent.workflowStatus = 'forwarded_to_admin';
      parent.status = 'review';
      parent.finalApprovedAt = null;
    } else if (st.waitingLeaderReview > 0) {
      parent.workflowStatus = 'submitted';
      parent.status = 'review';
      parent.finalApprovedAt = null;
    } else if (st.revision > 0) {
      parent.workflowStatus = 'in_progress';
      parent.status = 'progress';
      parent.finalApprovedAt = null;
    } else if (st.inProgress > 0 || st.approved > 0) {
      parent.workflowStatus = 'in_progress';
      parent.status = 'progress';
      parent.finalApprovedAt = null;
    } else if (st.available > 0) {
      parent.workflowStatus = 'available';
      parent.status = 'todo';
      parent.finalApprovedAt = null;
    } else {
      parent.workflowStatus = 'assigned_to_lead';
      parent.status = 'todo';
      parent.finalApprovedAt = null;
    }
  }

  function syncLegacyStatus(unit) {
    const map = {
      assigned_to_lead: 'todo',
      available: 'todo',
      in_progress: 'progress',
      leader_revision: 'progress',
      admin_revision: 'progress',
      submitted: 'review',
      forwarded_to_admin: 'review',
      approved: 'done'
    };
    unit.status = map[unit.workflowStatus] || 'todo';
  }

  function getRoleContext(u, preferredDept) {
    const user = typeof u === 'string' ? getUser(u) : u;
    if (!user) return { user: null, isAdmin: false, isGuest: false, memberships: [], depts: [], activeDept: null, activeRole: 'guest' };
    if (user.role === 'admin' && user.active !== false) {
      return { user, isAdmin: true, isGuest: false, memberships: [], depts: getDeptOrder(), activeDept: 'all', activeRole: 'admin' };
    }
    if (user.role === 'guest') {
      return { user, isAdmin: false, isGuest: true, memberships: [], depts: [], activeDept: null, activeRole: 'guest' };
    }
    const ms = userMemberships(user.id);
    const depts = Array.from(new Set(ms.map(m => m.deptId)));
    const activeDept = (preferredDept && depts.includes(preferredDept))
      ? preferredDept
      : (getPrimaryDept(user.id) || null);
    const activeMembership = activeDept ? ms.find(m => m.deptId === activeDept) : null;
    const activeRole = activeMembership ? activeMembership.deptRole : 'none';
    return { user, isAdmin: false, isGuest: false, memberships: ms, depts, activeDept, activeRole };
  }

  /* ---------------- strict permission checks ---------------- */
  const can = {
    // Canonical centralized permissions (Section 6)
    canCreateTask(u) { return isAdmin(u); },
    canClaimTask(u, unit) {
      if (!u || isAdmin(u) || isGuest(u)) return false;
      if (!unit) return hasAnyMemberRole(u);
      if (unit.workflowStatus !== 'available' || unit.assignee) return false;
      return isMemberOf(u.id, unit.dept);
    },
    canPublishTask(u, unit) {
      if (!u || isAdmin(u) || isGuest(u)) return false;
      if (!unit) return hasAnyLeadRole(u);
      return isLeadOf(u.id, unit.dept) && unit.workflowStatus === 'assigned_to_lead';
    },
    canReviewMemberSubmission(u, unit) {
      if (!u || isAdmin(u) || isGuest(u)) return false;
      if (!unit) return hasAnyLeadRole(u);
      if (!isLeadOf(u.id, unit.dept)) return false;
      if (unit.assignee === u.id) return false;
      return unit.workflowStatus === 'submitted';
    },
    canFinalApproveSubmission(u, unit) {
      if (!isAdmin(u)) return false;
      if (!unit) return true;
      return unit.workflowStatus === 'forwarded_to_admin';
    },
    canManageMembers(u) { return isAdmin(u); },
    canApproveJoinRequests(u) { return isAdmin(u); },
    canManageLibrary(u) { return isAdmin(u); },
    canUseAiAssistant(u) { return !!(u && u.active !== false); },
    canViewLibraryResource(u, res) {
      if (!u || !res || u.active === false) return false;
      if (isAdmin(u)) return true;
      const vis = res.visibility || 'team';
      if (vis === 'all') return true;
      if (isGuest(u)) return false; // Guests never see private team or dept resources
      if (vis === 'team') return userDepts(u.id).length > 0;
      if (['photo', 'design', 'edit'].includes(vis)) return isInDept(u.id, vis);
      return false;
    },

    // Back-compatible helper aliases pointing to the exact same guards
    createTask(u) { return this.canCreateTask(u); },
    addSubtask(u) { return this.canCreateTask(u); },
    assignLeader(u) { return this.canCreateTask(u); },
    manageTeam(u) { return this.canManageMembers(u); },
    viewAllDepts(u) { return isAdmin(u); },
    finalApprove(u) { return this.canFinalApproveSubmission(u); },
    viewFinalReviews(u) { return this.canFinalApproveSubmission(u); },
    viewApprovals(u) { return this.canApproveJoinRequests(u); },
    publishUnit(u, unit) { return this.canPublishTask(u, unit); },
    editLeaderInstructions(u, unit) {
      if (!u || !unit || isAdmin(u) || isGuest(u)) return false;
      return isLeadOf(u.id, unit.dept);
    },
    claimUnit(u, unit) { return this.canClaimTask(u, unit); },
    releaseUnit(u, unit) {
      if (!u || !unit || isAdmin(u) || isGuest(u) || !unit.assignee || unit.workflowStatus === 'approved') return false;
      return isLeadOf(u.id, unit.dept);
    },
    submitUnit(u, unit) {
      if (!u || !unit || isAdmin(u) || isGuest(u)) return false;
      if (unit.assignee !== u.id) return false;
      return ['in_progress', 'leader_revision', 'admin_revision'].includes(unit.workflowStatus);
    },
    leaderReviewUnit(u, unit) {
      if (!u || !unit || isAdmin(u) || isGuest(u)) return false;
      if (!isLeadOf(u.id, unit.dept)) return false;
      if (unit.assignee === u.id) return false; // cannot approve own submission
      return unit.workflowStatus === 'submitted';
    },
    adminReviewUnit(u, unit) {
      if (!u || !unit) return false;
      return isAdmin(u) && unit.workflowStatus === 'forwarded_to_admin';
    },
    viewTask(u, task) {
      if (!u || !task || isGuest(u)) return false;
      if (isAdmin(u)) return true;
      const depts = userDepts(u.id);
      if (!depts.length) return false;
      if (task.type === 'tree') {
        return (task.subtasks || []).some(s => depts.includes(s.dept));
      }
      return depts.includes(task.dept || task.team);
    },
    viewUnit(u, unit) {
      if (!u || !unit || isGuest(u)) return false;
      if (isAdmin(u)) return true;
      return isInDept(u.id, unit.dept || unit.team);
    }
  };

  /* ---------------- notifications ---------------- */
  function notify(userIds, { icon, title, detail, link }) {
    const unique = Array.from(new Set((userIds || []).filter(Boolean))).filter(isActiveUser);
    const stamp = 'Just now';
    unique.forEach(userId => {
      db.notifications.unshift({
        id: uid('n'),
        userId,
        icon: icon || 'bell',
        title,
        detail: detail || '',
        link: link || '/tasks',
        at: stamp,
        createdAt: nowStamp(),
        read: false
      });
    });
    if (db.notifications.length > 200) db.notifications = db.notifications.slice(0, 200);
  }

  function pushActivity(userId, text) {
    db.activity.unshift({ who: userId, text, when: 'now' });
    if (db.activity.length > 30) db.activity = db.activity.slice(0, 30);
  }

  function notificationsFor(userId) {
    return db.notifications.filter(n => n.userId === userId);
  }

  function unreadCount(userId) {
    return db.notifications.filter(n => n.userId === userId && !n.read).length;
  }

  function markNotificationRead(notifId, userId) {
    const n = db.notifications.find(x => x.id === notifId && x.userId === userId);
    if (n) { n.read = true; saveDB(); }
  }

  function markAllNotificationsRead(userId) {
    db.notifications.forEach(n => { if (n.userId === userId) n.read = true; });
    saveDB();
  }

  /* ---------------- task mutations ---------------- */
  function createTask(payload, actor) {
    if (!can.createTask(actor)) return { ok: false, error: 'Only Miss Maha can create tasks.' };
    const title = (payload.title || '').trim();
    if (!title) return { ok: false, error: 'Task title is required.' };
    const type = payload.type === 'tree' ? 'tree' : 'normal';
    const priority = ['high', 'medium', 'low'].includes(payload.priority) ? payload.priority : 'medium';
    const due = payload.due || '';
    const deadline = fmtDue(due);
    const desc = (payload.desc || '').trim() || 'No description provided.';
    const attachments = Array.isArray(payload.attachments) ? payload.attachments : [];
    const createdAt = nowStamp();

    db.counters.task = (db.counters.task || 100) + 1;
    const taskId = `t${db.counters.task}_${Date.now().toString(36).slice(-4)}`;

    if (type === 'tree') {
      const rawSubs = Array.isArray(payload.subtasks) ? payload.subtasks.filter(s => (s.title || '').trim()) : [];
      if (!rawSubs.length) return { ok: false, error: 'Add at least one subtask for a Tree Task.' };

      const builtSubs = rawSubs.map((s, idx) => {
        const dept = db.teams[s.dept] ? s.dept : 'photo';
        const leader = s.leaderId && isLeadOf(s.leaderId, dept) ? s.leaderId : (getDeptLeaderIds(dept)[0] || null);
        const subDue = s.due || due || '';
        const subId = `${taskId}-s${idx + 1}`;
        return {
          id: subId,
          parentId: taskId,
          title: s.title.trim(),
          desc: (s.desc || '').trim() || 'No subtask instructions yet.',
          dept,
          team: dept,
          leaderId: leader,
          leaderInstructions: '',
          priority: ['high', 'medium', 'low'].includes(s.priority) ? s.priority : priority,
          due: subDue,
          deadline: fmtDue(subDue),
          workflowStatus: 'assigned_to_lead',
          status: 'todo',
          assignee: null,
          claimedAt: null,
          attachments: [],
          submissions: [],
          revisionNote: '',
          finalApprovedBy: null,
          finalApprovedAt: null,
          comments: []
        };
      });

      const task = {
        id: taskId,
        type: 'tree',
        dept: null,
        team: 'multi',
        title,
        desc,
        createdBy: actor.id,
        createdAt,
        priority,
        due,
        deadline,
        image: payload.image || pickDefaultImage(builtSubs[0].dept),
        workflowStatus: 'assigned_to_lead',
        status: 'todo',
        assignee: null,
        leaderId: null,
        leaderInstructions: '',
        attachments,
        submissions: [],
        subtasks: builtSubs,
        comments: []
      };

      recomputeParentStatus(task);
      db.tasks.unshift(task);

      // Notify each assigned Team Leader about ONLY their department's subtasks
      const byLeader = {};
      builtSubs.forEach(s => {
        const targetLeaders = s.leaderId ? [s.leaderId] : getDeptLeaderIds(s.dept);
        targetLeaders.forEach(lid => {
          if (!byLeader[lid]) byLeader[lid] = [];
          byLeader[lid].push(s);
        });
      });
      Object.keys(byLeader).forEach(lid => {
        const list = byLeader[lid];
        const first = list[0];
        notify([lid], {
          icon: 'tasks',
          title: list.length === 1
            ? `New subtask assigned: “${first.title}”`
            : `${list.length} new subtasks assigned in “${title}”`,
          detail: `${title} · Review and publish to Available Tasks`,
          link: list.length === 1 ? `/tasks/${task.id}/sub/${first.id}` : `/tasks/${task.id}`
        });
      });

      pushActivity(actor.id, `created Tree Task “${title}” with ${builtSubs.length} subtasks`);
      saveDB();
      return { ok: true, task };
    }

    // Normal task
    const dept = db.teams[payload.dept] ? payload.dept : 'photo';
    const leaderId = payload.leaderId && isLeadOf(payload.leaderId, dept) ? payload.leaderId : (getDeptLeaderIds(dept)[0] || null);
    const task = {
      id: taskId,
      type: 'normal',
      dept,
      team: dept,
      leaderId,
      title,
      desc,
      createdBy: actor.id,
      createdAt,
      priority,
      due,
      deadline,
      image: payload.image || pickDefaultImage(dept),
      leaderInstructions: '',
      workflowStatus: 'assigned_to_lead',
      status: 'todo',
      assignee: null,
      claimedAt: null,
      attachments,
      submissions: [],
      revisionNote: '',
      finalApprovedBy: null,
      finalApprovedAt: null,
      comments: []
    };

    db.tasks.unshift(task);

    const targets = leaderId ? [leaderId] : getDeptLeaderIds(dept);
    notify(targets, {
      icon: 'tasks',
      title: `New task assigned: “${title}”`,
      detail: `${db.teams[dept].name} · Review and publish to Available Tasks`,
      link: `/tasks/${task.id}`
    });
    pushActivity(actor.id, `assigned “${title}” to ${db.teams[dept].name}`);
    saveDB();
    return { ok: true, task };
  }

  function pickDefaultImage(dept) {
    return {
      photo: 'assets/img/shoot-track.jpg',
      design: 'assets/img/asset-brand.jpg',
      edit: 'assets/img/shoot-concert.jpg'
    }[dept] || 'assets/img/shoot-bookfair.jpg';
  }

  function publishUnit(taskId, subId, leaderInstructions, actor) {
    const res = getUnit(taskId, subId);
    if (!res) return { ok: false, error: 'Task not found.' };
    const { unit, parent } = res;
    if (!can.publishUnit(actor, unit)) return { ok: false, error: 'Only this department’s Team Leader can publish this task.' };

    if (typeof leaderInstructions === 'string') unit.leaderInstructions = leaderInstructions.trim();
    unit.workflowStatus = 'available';
    syncLegacyStatus(unit);
    if (parent) recomputeParentStatus(parent);

    const members = getDeptMemberIds(unit.dept, false);
    notify(members, {
      icon: 'tasks',
      title: `New available task: “${unit.title}”`,
      detail: `${db.teams[unit.dept].name}${parent ? ` · ${parent.title}` : ''} · ready to claim`,
      link: '/available-tasks'
    });
    pushActivity(actor.id, `published “${unit.title}” to Available Tasks`);
    saveDB();
    return { ok: true, unit };
  }

  function updateLeaderInstructions(taskId, subId, text, actor) {
    const res = getUnit(taskId, subId);
    if (!res) return { ok: false, error: 'Task not found.' };
    const { unit } = res;
    if (!can.editLeaderInstructions(actor, unit)) return { ok: false, error: 'Only this department’s Team Leader can edit team instructions.' };
    unit.leaderInstructions = (text || '').trim();
    saveDB();
    return { ok: true, unit };
  }

  function claimUnit(taskId, subId, actor) {
    const res = getUnit(taskId, subId);
    if (!res) return { ok: false, error: 'Task not found.' };
    const { unit, parent } = res;
    if (unit.assignee) return { ok: false, error: 'This task has already been claimed by another member.' };
    if (!can.claimUnit(actor, unit)) return { ok: false, error: 'Only members of this department can claim available tasks.' };

    unit.assignee = actor.id;
    unit.claimedAt = nowStamp();
    unit.workflowStatus = 'in_progress';
    syncLegacyStatus(unit);
    if (parent) recomputeParentStatus(parent);

    const leads = getDeptLeaderIds(unit.dept);
    notify(leads, {
      icon: 'users',
      title: `${actor.name.split(' ')[0]} claimed “${unit.title}”`,
      detail: `${db.teams[unit.dept].name}${parent ? ` · ${parent.title}` : ''}`,
      link: unitLink(unit, parent)
    });
    pushActivity(actor.id, `claimed “${unit.title}”`);
    saveDB();
    return { ok: true, unit };
  }

  function releaseUnit(taskId, subId, actor) {
    const res = getUnit(taskId, subId);
    if (!res) return { ok: false, error: 'Task not found.' };
    const { unit, parent } = res;
    if (!can.releaseUnit(actor, unit)) return { ok: false, error: 'Only the Team Leader or Miss Maha can release a claimed task.' };

    const prevOwner = unit.assignee;
    unit.assignee = null;
    unit.claimedAt = null;
    unit.workflowStatus = 'available';
    syncLegacyStatus(unit);
    if (parent) recomputeParentStatus(parent);

    notify(getDeptMemberIds(unit.dept, false), {
      icon: 'tasks',
      title: `Task reopened in Available Tasks: “${unit.title}”`,
      detail: `${db.teams[unit.dept].name} · available to claim`,
      link: '/available-tasks'
    });
    if (prevOwner && prevOwner !== actor.id) {
      notify([prevOwner], {
        icon: 'clock',
        title: `“${unit.title}” was released back to the team pool`,
        detail: `Released by ${actor.name.split(' ')[0]}`,
        link: '/available-tasks'
      });
    }
    pushActivity(actor.id, `released “${unit.title}” back to Available Tasks`);
    saveDB();
    return { ok: true, unit };
  }

  function submitWork(taskId, subId, { note, files }, actor) {
    const res = getUnit(taskId, subId);
    if (!res) return { ok: false, error: 'Task not found.' };
    const { unit, parent } = res;
    if (!can.submitUnit(actor, unit)) return { ok: false, error: 'You cannot submit work for this task right now.' };

    const cleanNote = (note || '').trim();
    const cleanFiles = Array.isArray(files) ? files : [];
    if (!cleanNote && !cleanFiles.length) return { ok: false, error: 'Add a submission note or attach at least one file.' };

    if (!Array.isArray(unit.submissions)) unit.submissions = [];
    const version = unit.submissions.length + 1;
    unit.submissions.push({
      id: uid('subv'),
      version,
      by: actor.id,
      at: nowStamp(),
      note: cleanNote || 'Work submitted for review.',
      files: cleanFiles,
      reviews: []
    });

    unit.workflowStatus = 'submitted';
    unit.revisionNote = '';
    syncLegacyStatus(unit);
    if (parent) recomputeParentStatus(parent);

    const leads = unit.leaderId ? [unit.leaderId] : getDeptLeaderIds(unit.dept);
    notify(leads, {
      icon: 'upload',
      title: `${actor.name.split(' ')[0]} submitted v${version} of “${unit.title}”`,
      detail: `${db.teams[unit.dept].name}${parent ? ` · ${parent.title}` : ''} · ready for review`,
      link: unitLink(unit, parent)
    });
    pushActivity(actor.id, `submitted v${version} of “${unit.title}”`);
    const saved = saveDB();
    return { ok: true, unit, saved, version };
  }

  function leaderReview(taskId, subId, { decision, note }, actor) {
    const res = getUnit(taskId, subId);
    if (!res) return { ok: false, error: 'Task not found.' };
    const { unit, parent } = res;
    if (!can.leaderReviewUnit(actor, unit)) return { ok: false, error: 'Only this department’s Team Leader can review this submission (and never your own work).' };

    const cleanNote = (note || '').trim();
    if (decision === 'revision' && !cleanNote) return { ok: false, error: 'Please explain what needs revision.' };

    const latestSub = unit.submissions && unit.submissions.length ? unit.submissions[unit.submissions.length - 1] : null;
    if (latestSub) {
      if (!Array.isArray(latestSub.reviews)) latestSub.reviews = [];
      latestSub.reviews.push({
        by: actor.id,
        role: 'lead',
        decision,
        note: cleanNote || (decision === 'approve' ? 'Approved and forwarded to Miss Maha.' : 'Revision requested.'),
        at: nowStamp()
      });
    }

    if (decision === 'approve') {
      unit.workflowStatus = 'forwarded_to_admin';
      unit.revisionNote = '';
      syncLegacyStatus(unit);
      if (parent) recomputeParentStatus(parent);

      const admins = db.people.filter(p => p.role === 'admin').map(p => p.id);
      notify(admins, {
        icon: 'checkCircle',
        title: `${actor.name.split(' ')[0]} forwarded “${unit.title}” for final approval`,
        detail: `${db.teams[unit.dept].name}${parent ? ` · ${parent.title}` : ''}`,
        link: '/submission-reviews'
      });
      if (unit.assignee) {
        notify([unit.assignee], {
          icon: 'arrowRight',
          title: `${actor.name.split(' ')[0]} approved your work on “${unit.title}”`,
          detail: 'Forwarded to Miss Maha for final approval',
          link: unitLink(unit, parent)
        });
      }
      pushActivity(actor.id, `forwarded “${unit.title}” to Miss Maha`);
    } else {
      unit.workflowStatus = 'leader_revision';
      unit.revisionNote = cleanNote;
      syncLegacyStatus(unit);
      if (parent) recomputeParentStatus(parent);

      if (unit.assignee) {
        notify([unit.assignee], {
          icon: 'clock',
          title: `${actor.name.split(' ')[0]} requested revision on “${unit.title}”`,
          detail: cleanNote,
          link: unitLink(unit, parent)
        });
      }
      pushActivity(actor.id, `requested revision on “${unit.title}”`);
    }

    saveDB();
    return { ok: true, unit };
  }

  function adminReview(taskId, subId, { decision, note }, actor) {
    const res = getUnit(taskId, subId);
    if (!res) return { ok: false, error: 'Task not found.' };
    const { unit, parent } = res;
    if (!can.adminReviewUnit(actor, unit)) return { ok: false, error: 'Only Miss Maha can give final approval or request final revisions.' };

    const cleanNote = (note || '').trim();
    if (decision === 'revision' && !cleanNote) return { ok: false, error: 'Please explain what needs revision.' };

    const latestSub = unit.submissions && unit.submissions.length ? unit.submissions[unit.submissions.length - 1] : null;
    if (latestSub) {
      if (!Array.isArray(latestSub.reviews)) latestSub.reviews = [];
      latestSub.reviews.push({
        by: actor.id,
        role: 'admin',
        decision,
        note: cleanNote || (decision === 'approve' ? 'Final approval granted.' : 'Revision requested by Miss Maha.'),
        at: nowStamp()
      });
    }

    const leads = unit.leaderId ? [unit.leaderId] : getDeptLeaderIds(unit.dept);
    const recipients = Array.from(new Set([...leads, unit.assignee].filter(Boolean)));

    if (decision === 'approve') {
      unit.workflowStatus = 'approved';
      unit.revisionNote = '';
      unit.finalApprovedBy = actor.id;
      unit.finalApprovedAt = nowStamp();
      syncLegacyStatus(unit);
      if (parent) recomputeParentStatus(parent);

      notify(recipients, {
        icon: 'checkCircle',
        title: `Miss Maha approved “${unit.title}”`,
        detail: parent ? `${parent.title} · Final approval granted` : 'Final approval granted — task completed!',
        link: unitLink(unit, parent)
      });
      pushActivity(actor.id, `gave final approval to “${unit.title}”`);
    } else {
      unit.workflowStatus = 'admin_revision';
      unit.revisionNote = cleanNote;
      unit.finalApprovedBy = null;
      unit.finalApprovedAt = null;
      syncLegacyStatus(unit);
      if (parent) recomputeParentStatus(parent);

      notify(leads, {
        icon: 'clock',
        title: `Miss Maha requested revision on “${unit.title}”`,
        detail: `Returned via ${db.teams[unit.dept].name} lead · ${cleanNote}`,
        link: unitLink(unit, parent)
      });
      if (unit.assignee) {
        notify([unit.assignee], {
          icon: 'clock',
          title: `Revision requested on “${unit.title}” (via ${db.teams[unit.dept].name} Lead)`,
          detail: cleanNote,
          link: unitLink(unit, parent)
        });
      }
      pushActivity(actor.id, `sent “${unit.title}” back for revision`);
    }

    saveDB();
    return { ok: true, unit };
  }

  function addComment(taskId, subId, text, actor) {
    const res = getUnit(taskId, subId);
    if (!res || !actor) return { ok: false, error: 'Task not found.' };
    const clean = (text || '').trim();
    if (!clean) return { ok: false, error: 'Comment cannot be empty.' };
    const { unit, parent } = res;
    if (!Array.isArray(unit.comments)) unit.comments = [];
    unit.comments.push({ who: actor.id, when: 'Just now', text: clean });
    const recipients = [unit.assignee, unit.leaderId, parent ? parent.createdBy : unit.createdBy]
      .filter(id => id && id !== actor.id);
    if (recipients.length) {
      notify(recipients, {
        icon: 'message',
        title: `${actor.name.split(' ')[0]} commented on “${unit.title}”`,
        detail: clean.length > 80 ? clean.slice(0, 80) + '…' : clean,
        link: unitLink(unit, parent)
      });
    }
    saveDB();
    return { ok: true };
  }

  /* ---------------- team management (ADMIN ONLY) ---------------- */
  function addMembership(userId, deptId, deptRole, actor) {
    if (!can.manageTeam(actor)) return { ok: false, error: 'Access denied. Only Miss Maha can manage team members.' };
    const user = getUser(userId);
    if (!user) return { ok: false, error: 'Account not found.' };
    if (user.role === 'admin') return { ok: false, error: 'Miss Maha oversees all departments automatically.' };
    if (!db.teams[deptId]) return { ok: false, error: 'Invalid department.' };
    const role = deptRole === 'lead' ? 'lead' : 'member';

    if (db.memberships.some(m => m.userId === userId && m.deptId === deptId)) {
      return { ok: false, error: `${user.name} is already a member of ${db.teams[deptId].name}.` };
    }

    db.memberships.push({
      userId,
      deptId,
      deptRole: role,
      addedAt: nowStamp().slice(0, 10),
      addedBy: actor.id
    });

    if (user.role === 'guest') user.role = 'member';
    user.active = true;
    syncLegacyPointers();

    const leads = getDeptLeaderIds(deptId).filter(id => id !== userId);
    notify([userId], {
      icon: 'userPlus',
      title: `You were added to ${db.teams[deptId].name}`,
      detail: `Role: ${role === 'lead' ? 'Team Leader' : 'Team Member'}`,
      link: role === 'lead' ? '/assigned-tasks' : '/available-tasks'
    });
    if (leads.length) {
      notify(leads, {
        icon: 'userPlus',
        title: `${user.name} added to ${db.teams[deptId].name}`,
        detail: `Role: ${role === 'lead' ? 'Team Leader' : 'Team Member'}`,
        link: '/my-team'
      });
    }
    pushActivity(actor.id, `added ${user.name.split(' ')[0]} to ${db.teams[deptId].name} as ${role === 'lead' ? 'Lead' : 'Member'}`);
    saveDB();
    return { ok: true };
  }

  function updateMembershipRole(userId, deptId, newRole, actor) {
    if (!can.manageTeam(actor)) return { ok: false, error: 'Access denied. Only Miss Maha can change roles.' };
    const m = db.memberships.find(x => x.userId === userId && x.deptId === deptId);
    if (!m) return { ok: false, error: 'Membership not found.' };
    const role = newRole === 'lead' ? 'lead' : 'member';
    if (m.deptRole === role) return { ok: true };
    m.deptRole = role;
    syncLegacyPointers();

    const user = getUser(userId);
    notify([userId], {
      icon: 'shield',
      title: `Your role in ${db.teams[deptId].name} changed to ${role === 'lead' ? 'Team Leader' : 'Team Member'}`,
      detail: 'Updated by Miss Maha',
      link: role === 'lead' ? '/my-team' : '/dashboard'
    });
    pushActivity(actor.id, `updated ${user ? user.name.split(' ')[0] : userId} to ${role === 'lead' ? 'Lead' : 'Member'} in ${db.teams[deptId].name}`);
    saveDB();
    return { ok: true };
  }

  function removeMembership(userId, deptId, actor) {
    if (!can.manageTeam(actor)) return { ok: false, error: 'Access denied. Only Miss Maha can remove members.' };
    const idx = db.memberships.findIndex(x => x.userId === userId && x.deptId === deptId);
    if (idx === -1) return { ok: false, error: 'Membership not found.' };
    db.memberships.splice(idx, 1);
    syncLegacyPointers();

    const user = getUser(userId);
    notify([userId], {
      icon: 'users',
      title: `Removed from ${db.teams[deptId].name}`,
      detail: 'Updated by Miss Maha',
      link: '/settings'
    });
    pushActivity(actor.id, `removed ${user ? user.name.split(' ')[0] : userId} from ${db.teams[deptId].name}`);
    saveDB();
    return { ok: true };
  }

  function createUserAccount(payload, actor) {
    if (!can.manageTeam(actor)) return { ok: false, error: 'Access denied. Only Miss Maha can create accounts.' };
    const name = (payload.name || '').trim();
    const email = (payload.email || '').trim().toLowerCase();
    const username = (payload.username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    const deptId = payload.deptId;
    const deptRole = payload.deptRole === 'lead' ? 'lead' : 'member';
    const tempPassword = (payload.tempPassword || '').trim();

    if (!name) return { ok: false, error: 'Full name is required.' };
    if (!email || !email.includes('@')) return { ok: false, error: 'Enter a valid email address.' };
    if (!username) return { ok: false, error: 'Username is required.' };
    if (!db.teams[deptId]) return { ok: false, error: 'Select a valid department.' };
    if (db.people.some(p => p.email.toLowerCase() === email)) return { ok: false, error: 'An account with this email already exists.' };
    if (db.people.some(p => (p.username || p.id).toLowerCase() === username)) return { ok: false, error: 'This username is already taken.' };

    const palette = ['#e0592f','#3f7fd6','#7c5cd6','#2f8f7a','#c14a86','#b98a2e','#4a6bd1','#5c8a3f'];
    const color = palette[db.people.length % palette.length];
    const parts = name.split(/\s+/).filter(Boolean);
    const initials = ((parts[0] ? parts[0][0] : 'U') + (parts[1] ? parts[1][0] : '')).toUpperCase();
    const userId = username;

    const newUser = {
      id: userId,
      name,
      username,
      email,
      // Prototype only — never store real passwords client-side in production!
      tempPasswordSet: !!tempPassword,
      role: 'member',
      team: deptId,
      title: (payload.title || '').trim() || (deptRole === 'lead' ? `${db.teams[deptId].name} Lead` : `${db.teams[deptId].name} Member`),
      color,
      initials,
      active: true,
      joined: fmtDue(nowStamp().slice(0, 10))
    };

    db.people.push(newUser);
    db.memberships.push({
      userId: newUser.id,
      deptId,
      deptRole,
      addedAt: nowStamp().slice(0, 10),
      addedBy: actor.id
    });
    syncLegacyPointers();

    const leads = getDeptLeaderIds(deptId).filter(id => id !== newUser.id);
    notify([newUser.id], {
      icon: 'userPlus',
      title: `Welcome to ${db.teams[deptId].name}`,
      detail: `Account created · ${deptRole === 'lead' ? 'Team Leader' : 'Team Member'}`,
      link: deptRole === 'lead' ? '/assigned-tasks' : '/available-tasks'
    });
    if (leads.length) {
      notify(leads, {
        icon: 'userPlus',
        title: `${newUser.name} joined ${db.teams[deptId].name}`,
        detail: `Account created · ${deptRole === 'lead' ? 'Team Leader' : 'Team Member'}`,
        link: '/my-team'
      });
    }
    pushActivity(actor.id, `created account for ${newUser.name} in ${db.teams[deptId].name}`);
    saveDB();
    return { ok: true, user: newUser };
  }

  function toggleUserActive(userId, actor) {
    if (!can.manageTeam(actor)) return { ok: false, error: 'Access denied. Only Miss Maha can deactivate accounts.' };
    const u = getUser(userId);
    if (!u) return { ok: false, error: 'Account not found.' };
    if (u.role === 'admin') return { ok: false, error: 'Cannot deactivate the main administrator account.' };
    u.active = u.active === false ? true : false;
    syncLegacyPointers();
    pushActivity(actor.id, `${u.active ? 'reactivated' : 'deactivated'} ${u.name.split(' ')[0]}'s account`);
    saveDB();
    return { ok: true, user: u };
  }

  function approveJoinRequest(reqId, deptIdOrActor, roleArg, actorArg) {
    // Support both approveJoinRequest(reqId, actor) and approveJoinRequest(reqId, deptId, deptRole, actor)
    const hasCustom = typeof deptIdOrActor === 'string';
    const actor = hasCustom ? actorArg : deptIdOrActor;
    if (!can.canApproveJoinRequests(actor)) return { ok: false, error: 'Only Miss Maha can approve join requests.' };
    const r = db.requests.find(x => x.id === reqId);
    if (!r) return { ok: false, error: 'Request not found.' };
    const deptId = (hasCustom && db.teams[deptIdOrActor]) ? deptIdOrActor : r.team;
    const deptRole = (hasCustom && roleArg === 'lead') ? 'lead' : 'member';
    db.requests = db.requests.filter(x => x.id !== reqId);
    const res = addMembership(r.person, deptId, deptRole, actor);
    saveDB();
    return res.ok ? { ok: true, request: r, deptId, deptRole } : { ok: true, request: r, deptId, deptRole, note: res.error };
  }

  function declineJoinRequest(reqId, actor) {
    if (!can.manageTeam(actor)) return { ok: false, error: 'Only Miss Maha can decline join requests.' };
    const r = db.requests.find(x => x.id === reqId);
    db.requests = db.requests.filter(x => x.id !== reqId);
    if (r) {
      notify([r.person], {
        icon: 'file',
        title: `Application to ${db.teams[r.team] ? db.teams[r.team].name : 'the team'} was not approved`,
        detail: 'You can keep practicing in the course and reapply later.',
        link: '/status'
      });
    }
    saveDB();
    return { ok: true };
  }

  function toggleCourseModule(modNum) {
    db.courseProgress[modNum] = !db.courseProgress[modNum];
    saveDB();
    return !!db.courseProgress[modNum];
  }

  function isCourseModuleDone(modNum, defaultDone) {
    return typeof db.courseProgress[modNum] === 'boolean' ? db.courseProgress[modNum] : !!defaultDone;
  }

  /* ---------------- Shared Media Library (Miss Maha manages; everyone authorized views/downloads) ---------------- */
  function getLibraryFolders() {
    if (!Array.isArray(db.libraryFolders)) db.libraryFolders = deepClone(DATA.libraryFolders);
    return db.libraryFolders;
  }

  function getLibraryCategories() {
    if (!Array.isArray(db.libraryCategories)) db.libraryCategories = deepClone(DATA.libraryCategories);
    return db.libraryCategories;
  }

  function getLibraryResources(actor) {
    if (!Array.isArray(db.libraryResources)) db.libraryResources = deepClone(DATA.libraryResources);
    if (!actor) return db.libraryResources;
    return db.libraryResources.filter(r => can.canViewLibraryResource(actor, r));
  }

  function getLibraryResource(resId, actor) {
    const list = getLibraryResources();
    const res = list.find(r => r.id === resId) || null;
    if (!res) return null;
    if (actor && !can.canViewLibraryResource(actor, res)) return null;
    return res;
  }

  function createLibraryFolder(payload, actor) {
    if (!can.canManageLibrary(actor)) return { ok: false, error: 'Access denied. Only Miss Maha can create folders.' };
    const name = (payload.name || '').trim();
    if (!name) return { ok: false, error: 'Folder name is required.' };
    const folders = getLibraryFolders();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || uid('fld');
    if (folders.some(f => f.name.toLowerCase() === name.toLowerCase())) {
      return { ok: false, error: 'A folder with this name already exists.' };
    }
    const folder = {
      id: folders.some(f => f.id === slug) ? uid('fld') : slug,
      name,
      dept: ['all','photo','design','edit'].includes(payload.dept) ? payload.dept : 'all',
      desc: (payload.desc || '').trim() || 'Shared team folder.',
      createdBy: actor.id,
      createdAt: nowStamp().slice(0, 10)
    };
    folders.push(folder);
    pushActivity(actor.id, `created Library folder “${name}”`);
    saveDB();
    return { ok: true, folder };
  }

  function createLibraryCategory(nameInput, actor) {
    if (!can.canManageLibrary(actor)) return { ok: false, error: 'Access denied. Only Miss Maha can create categories.' };
    const name = (nameInput || '').trim();
    if (!name) return { ok: false, error: 'Category name is required.' };
    const cats = getLibraryCategories();
    if (cats.some(c => c.toLowerCase() === name.toLowerCase())) {
      return { ok: false, error: 'This category already exists.' };
    }
    cats.push(name);
    pushActivity(actor.id, `added Library category “${name}”`);
    saveDB();
    return { ok: true, category: name };
  }

  function addLibraryResource(payload, actor) {
    if (!can.canManageLibrary(actor)) return { ok: false, error: 'Access denied. Only Miss Maha can upload resources.' };
    const name = (payload.name || '').trim();
    if (!name) return { ok: false, error: 'Resource name is required.' };
    const list = getLibraryResources();
    const tags = Array.isArray(payload.tags)
      ? payload.tags
      : String(payload.tags || '').split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
    const res = {
      id: uid('res'),
      section: payload.section === 'assets' ? 'assets' : 'drive',
      folderId: payload.folderId || 'shared',
      category: payload.category || 'Docs',
      name,
      desc: (payload.desc || '').trim(),
      fileName: payload.fileName || name,
      kind: (payload.kind || 'FILE').toUpperCase(),
      type: payload.type || 'file',
      size: payload.size || '',
      sizeBytes: payload.sizeBytes || 0,
      tags,
      visibility: ['all','team','photo','design','edit'].includes(payload.visibility) ? payload.visibility : 'team',
      uploadedBy: actor.id,
      uploadedAt: nowStamp().slice(0, 10),
      img: payload.src || payload.img || '',
      src: payload.src || '',
      storageMode: payload.storageMode || 'local-prototype'
    };
    list.unshift(res);
    pushActivity(actor.id, `uploaded “${res.name}” to Library (${res.section === 'assets' ? 'Assets' : 'Team Drive'})`);
    const saved = saveDB();
    return { ok: true, resource: res, saved };
  }

  function updateLibraryResource(resId, patch, actor) {
    if (!can.canManageLibrary(actor)) return { ok: false, error: 'Access denied. Only Miss Maha can edit resources.' };
    const list = getLibraryResources();
    const res = list.find(r => r.id === resId);
    if (!res) return { ok: false, error: 'Resource not found.' };
    if (patch.name !== undefined) {
      const clean = String(patch.name).trim();
      if (!clean) return { ok: false, error: 'Resource name cannot be empty.' };
      res.name = clean;
    }
    if (patch.desc !== undefined) res.desc = String(patch.desc).trim();
    if (patch.section === 'assets' || patch.section === 'drive') res.section = patch.section;
    if (patch.folderId) res.folderId = patch.folderId;
    if (patch.category) res.category = patch.category;
    if (patch.visibility && ['all','team','photo','design','edit'].includes(patch.visibility)) res.visibility = patch.visibility;
    if (patch.tags !== undefined) {
      res.tags = Array.isArray(patch.tags)
        ? patch.tags
        : String(patch.tags || '').split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
    }
    if (patch.replaceFile) {
      res.fileName = patch.replaceFile.name || res.fileName;
      res.kind = (patch.replaceFile.kind || res.kind).toUpperCase();
      res.type = patch.replaceFile.type || res.type;
      res.size = patch.replaceFile.size || res.size;
      res.sizeBytes = patch.replaceFile.sizeBytes || res.sizeBytes;
      if (patch.replaceFile.src) { res.src = patch.replaceFile.src; res.img = patch.replaceFile.src; }
      res.updatedAt = nowStamp().slice(0, 10);
    }
    pushActivity(actor.id, `updated Library resource “${res.name}”`);
    saveDB();
    return { ok: true, resource: res };
  }

  function deleteLibraryResource(resId, actor) {
    if (!can.canManageLibrary(actor)) return { ok: false, error: 'Access denied. Only Miss Maha can delete resources.' };
    const list = getLibraryResources();
    const idx = list.findIndex(r => r.id === resId);
    if (idx === -1) return { ok: false, error: 'Resource not found.' };
    const removed = list.splice(idx, 1)[0];
    pushActivity(actor.id, `deleted Library resource “${removed.name}”`);
    saveDB();
    return { ok: true, resource: removed };
  }

  /* ---------------- Persistent AI Assistant conversations ---------------- */
  function aiKey(userId, deptKey) {
    return `${userId}::${deptKey || 'general'}`;
  }

  function getAiConversation(userId, deptKey) {
    if (!db.aiConversations || typeof db.aiConversations !== 'object') db.aiConversations = {};
    const k = aiKey(userId, deptKey);
    if (!Array.isArray(db.aiConversations[k])) db.aiConversations[k] = [];
    return db.aiConversations[k];
  }

  function appendAiMessage(userId, deptKey, msg) {
    const conv = getAiConversation(userId, deptKey);
    conv.push({
      id: uid('aim'),
      role: msg.role === 'user' ? 'user' : msg.role === 'error' ? 'error' : 'assistant',
      content: String(msg.content || ''),
      at: nowStamp(),
      model: msg.model || null
    });
    if (conv.length > 60) conv.splice(0, conv.length - 60);
    saveDB();
    return conv;
  }

  function clearAiConversation(userId, deptKey) {
    if (!db.aiConversations || typeof db.aiConversations !== 'object') db.aiConversations = {};
    db.aiConversations[aiKey(userId, deptKey)] = [];
    saveDB();
    return [];
  }

  return {
    WORKFLOW_META,
    getDB, getTeams, getDeptOrder, getPeople, getMemberships, getTasks, getRequests,
    getActivity, getLibrary, getDrive,
    getLibraryFolders, getLibraryCategories, getLibraryResources, getLibraryResource,
    createLibraryFolder, createLibraryCategory, addLibraryResource, updateLibraryResource, deleteLibraryResource,
    getAiConversation, appendAiMessage, clearAiConversation,
    getUser, getDeptLeader, getDeptLeaderIds, getDeptMemberIds,
    isActiveUser, userMemberships, userDepts, leadDepts, memberDepts,
    isAdmin, isGuest, isLeadOf, isMemberOf, isInDept, hasAnyLeadRole, hasAnyMemberRole,
    getPrimaryDept, getPrimaryRoleType, getRoleContext,
    getTask, getSubtask, getUnit, unitLink, allWorkUnits, treeStats,
    can,
    notify, notificationsFor, unreadCount, markNotificationRead, markAllNotificationsRead,
    createTask, publishUnit, updateLeaderInstructions, claimUnit, releaseUnit,
    submitWork, leaderReview, adminReview, addComment,
    addMembership, updateMembershipRole, removeMembership, createUserAccount, toggleUserActive,
    approveJoinRequest, declineJoinRequest,
    toggleCourseModule, isCourseModuleDone,
    fmtDue, resetDemoData, saveDB
  };
})();
