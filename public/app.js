/* Paperplane Mail. SPDX-License-Identifier: AGPL-3.0-or-later */
(() => {
  'use strict';

  /* ---------- Icons ---------- */
  const P = (...d) => d.map((x) => `<path d="${x}"/>`).join('');
  const ICONS = {
    menu: P('M3 6h18', 'M3 12h18', 'M3 18h18'),
    search: '<circle cx="11" cy="11" r="7"/>' + P('M21 21l-4.3-4.3'),
    inbox: P('M22 12h-6l-2 3h-4l-2-3H2', 'M5.5 5h13l3.5 7v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z'),
    star: '<polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.8 5.8 21 7 14.1 2 9.3 8.9 8.3"/>',
    sent: P('M22 2L11 13', 'M22 2l-7 20-4-9-9-4z'),
    drafts: P('M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z', 'M14 2v6h6'),
    trash: P('M3 6h18', 'M8 6V4h8v2', 'M19 6l-1 14H6L5 6'),
    archive: P('M21 8v13H3V8', 'M1 3h22v5H1z', 'M10 12h4'),
    junk: '<circle cx="12" cy="12" r="10"/>' + P('M12 8v4', 'M12 16h.01'),
    folder: P('M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z'),
    refresh: P('M23 4v6h-6', 'M1 20v-6h6', 'M3.5 9a9 9 0 0 1 14.9-3.4L23 10', 'M1 14l4.6 4.4A9 9 0 0 0 20.5 15'),
    mail: P('M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z', 'M22 6l-10 7L2 6'),
    mailOpen: P('M2 10l10-7 10 7v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z', 'M2 10l10 6 10-6'),
    back: P('M19 12H5', 'M12 19l-7-7 7-7'),
    prev: P('M15 18l-6-6 6-6'),
    next: P('M9 18l6-6-6-6'),
    reply: P('M9 14L4 9l5-5', 'M20 20v-7a4 4 0 0 0-4-4H4'),
    replyAll: P('M7 14L2 9l5-5', 'M12 14L7 9l5-5', 'M22 20v-7a4 4 0 0 0-4-4H7'),
    forward: P('M15 14l5-5-5-5', 'M4 20v-7a4 4 0 0 1 4-4h12'),
    clip: P('M21.4 11.1l-9.2 9.2a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5'),
    close: P('M18 6L6 18', 'M6 6l12 12'),
    plus: P('M12 5v14', 'M5 12h14'),
    eye: P('M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z') + '<circle cx="12" cy="12" r="3"/>',
    shield: P('M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'M12 8v4', 'M12 16h.01'),
    minimize: P('M5 18h14'),
    bullets: P('M9 6h12', 'M9 12h12', 'M9 18h12', 'M4 6h.01', 'M4 12h.01', 'M4 18h.01'),
    link: P('M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1', 'M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1'),
    expand: P('M15 3h6v6', 'M9 21H3v-6', 'M21 3l-7 7', 'M3 21l7-7'),
    tag: P('M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z', 'M7 7h.01'),
    users: '<circle cx="9" cy="7" r="4"/>' + P('M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2', 'M23 21v-2a4 4 0 0 0-3-3.9', 'M16 3.1a4 4 0 0 1 0 7.8'),
    info: '<circle cx="12" cy="12" r="10"/>' + P('M12 16v-4', 'M12 8h.01'),
    pencil: P('M12 20h9', 'M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z'),
    download: P('M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3'),
  };
  const icon = (name, size = 20) =>
    `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;

  /* ---------- Helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) =>
    String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // background: a routine check for new mail, which must not count as the
  // person being active (it would keep an idle session alive for ever).
  async function api(url, body, background) {
    const headers = {};
    if (body) headers['Content-Type'] = 'application/json';
    if (background) headers['X-Background'] = '1';
    const opts = { method: body ? 'POST' : 'GET', headers, body: body ? JSON.stringify(body) : undefined };
    let res;
    try {
      res = await fetch(url, opts);
    } catch (e) {
      throw Object.assign(new Error(navigator.onLine === false ? 'You are offline. Mail will load when the connection is back.' : 'Cannot reach the mail app. Check your connection and try again.'), { code: 'offline' });
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || res.statusText), { code: data.code, status: res.status });
    return data;
  }

  let toastTimer;
  function toast(msg, isError, action, ms) {
    const t = $('#toast');
    t.textContent = msg;
    if (action) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'toast-act';
      b.textContent = action.label;
      b.addEventListener('click', () => {
        t.classList.add('hidden');
        action.fn();
      });
      t.appendChild(b);
    }
    t.classList.toggle('error', Boolean(isError));
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), ms || (isError ? 7000 : 3500));
  }

  function listDate(value) {
    if (!value) return '';
    const d = new Date(value);
    const now = new Date();
    if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    if (d.getFullYear() === now.getFullYear()) return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
    return d.toLocaleDateString([], { year: '2-digit', month: 'numeric', day: 'numeric' });
  }
  const fullDate = (value) =>
    value ? new Date(value).toLocaleString([], { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';

  const fileSize = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
  const personName = (a) => (a ? a.name || a.address : '');
  const fmtAddr = (a) => (a.name ? `"${a.name.replace(/"/g, '')}" <${a.address}>` : a.address);
  const fmtAddrs = (list) => (list || []).filter((a) => a.address).map(fmtAddr).join(', ');
  const AVATAR_COLORS = ['#6b4fbb', '#1f8a70', '#c2571a', '#2f55d4', '#b0306a', '#56708a', '#8a6d1f', '#2a8fb5'];
  function avatarColor(seed) {
    let h = 0;
    for (const ch of String(seed || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return AVATAR_COLORS[h % AVATAR_COLORS.length];
  }

  /* ---------- State ---------- */
  const APP_NAME = document.documentElement.dataset.app || 'Mail';
  const S = {
    folders: [],
    user: '',
    folder: 'INBOX',
    filter: '',
    tab: 'primary',
    tabUnread: {},
    tabsOff: false,
    q: '',
    scope: '',
    page: 1,
    total: 0,
    pageSize: 50,
    items: [],
    selected: new Set(),
    open: null,
    blocked: false,
  };
  const ROLE_LABEL = { inbox: 'Inbox', sent: 'Sent', drafts: 'Drafts', archive: 'Archive', junk: 'Spam', trash: 'Trash' };
  const currentFolder = () => S.folders.find((f) => f.path === S.folder) || { path: S.folder, name: S.folder, role: null };
  const folderLabel = (f) => ROLE_LABEL[f.role] || f.path;
  /* ---------- Backgrounds ---------- */
  const WALLS = [['soft', 'Soft'], ['plain', 'Plain'], ['ember', 'Ember'], ['ocean', 'Ocean'], ['forest', 'Forest'], ['dusk', 'Dusk'], ['graphite', 'Graphite'],
    ['coast', 'Forest coast'], ['valley', 'Misty valley'], ['shore', 'Rocky shore'], ['woods', 'Green woods'], ['peaks', 'Snowy peaks'], ['hills', 'Desert hills'], ['sunset', 'Sunset field'], ['lake', 'Mountain lake']];
  const PHOTO_WALLS = new Set(['coast', 'valley', 'shore', 'woods', 'peaks', 'hills', 'sunset', 'lake']);
  const DARK_WALLS = new Set(['ember', 'ocean', 'forest', 'dusk', 'graphite', 'coast', 'valley', 'shore', 'woods', 'peaks', 'hills', 'sunset', 'lake']);
  const wallKey = () => 'mail.wall.' + S.user.toLowerCase();
  function currentWall() {
    try {
      const w = localStorage.getItem(wallKey());
      if (WALLS.some(([k]) => k === w)) return w;
    } catch (e) {
      /* storage unavailable */
    }
    return 'soft';
  }
  function applyWall(name) {
    document.body.dataset.wall = name;
    document.body.classList.toggle('wall-dark', DARK_WALLS.has(name));
    document.body.classList.toggle('wall-photo', PHOTO_WALLS.has(name));
  }

  const nameKey = () => 'mail.displayName.' + S.user.toLowerCase();
  const displayName = () => {
    try {
      return localStorage.getItem(nameKey()) || '';
    } catch (e) {
      return '';
    }
  };
  const isMe = (a) => a && a.address && a.address.toLowerCase() === S.user.toLowerCase();

  /* ---------- Sidebar ---------- */
  function renderSidebar() {
    const item = (f, opts = {}) => {
      const active = f.path === S.folder && (opts.filter || '') === S.filter && !S.q;
      const count = opts.filter ? 0 : f.role === 'drafts' ? f.total : f.unseen;
      return `<button class="nav-item ${active ? 'active' : ''} ${count && f.role !== 'drafts' ? 'has-unread' : ''}"
        data-path="${esc(f.path)}" data-filter="${esc(opts.filter || '')}">
        ${icon(opts.icon || f.role || 'folder', 18)}
        <span class="label">${esc(opts.label || folderLabel(f))}</span>
        ${count ? `<span class="count">${count}</span>` : ''}
      </button>`;
    };
    let html = '';
    const main = S.folders.filter((f) => f.role);
    const other = S.folders.filter((f) => !f.role);
    for (const f of main) {
      html += item(f);
      if (f.role === 'inbox') html += item(f, { filter: 'starred', label: 'Starred', icon: 'star' });
    }
    html += '<div class="nav-sep"></div>';
    html += other
      .map(
        (f) => `<div class="nav-row">${item(f)}<span class="nav-tools">
          <button class="nav-tool" data-fedit="rename" data-path="${esc(f.path)}" title="Rename folder" aria-label="Rename ${esc(f.name)}">${icon('pencil', 14)}</button>
          <button class="nav-tool" data-fedit="delete" data-path="${esc(f.path)}" title="Delete folder" aria-label="Delete ${esc(f.name)}">${icon('trash', 14)}</button></span></div>`
      )
      .join('');
    html += `<button class="nav-item nav-new" data-fedit="new">${icon('plus', 18)}<span class="label">New folder</span></button>`;
    $('#folders').innerHTML = html;

    const inbox = S.folders.find((f) => f.role === 'inbox');
    document.title = (inbox && inbox.unseen ? `Inbox (${inbox.unseen})` : 'Inbox') + ' - ' + APP_NAME;
  }

  // only: recount just these folders. quick: names first, counts follow.
  async function loadFolders(background, only, quick) {
    const ask = quick ? '?quick=1' : only && only.length ? '?only=' + encodeURIComponent(JSON.stringify(only)) : '';
    const data = await api('/api/folders' + ask, null, background);
    S.folders = data.folders;
    S.user = data.user;
    applyWall(currentWall());
    const acct = $('#account');
    acct.title = data.user;
    acct.textContent = (displayName() || data.user || '?').charAt(0);
    renderSidebar();
    if (!data.partial) checkNewMail();
  }

  /* ---------- Toolbar ---------- */
  const tbBtn = (action, ic, title, disabled) =>
    `<button class="icon-btn" data-action="${action}" title="${title}" aria-label="${title}" ${disabled ? 'disabled' : ''}>${icon(ic)}</button>`;

  function actionButtons() {
    const role = currentFolder().role;
    let html = '';
    if (role !== 'archive' && role !== 'sent' && role !== 'drafts') html += tbBtn('archive', 'archive', 'Archive');
    html += role === 'junk' ? tbBtn('notspam', 'inbox', 'Not spam') : tbBtn('spam', 'junk', 'Report spam');
    html += tbBtn('delete', 'trash', role === 'trash' ? 'Delete forever' : 'Delete');
    return html;
  }

  function renderToolbar() {
    const tb = $('#toolbar');
    if (S.blocked) {
      tb.innerHTML = '';
      return;
    }
    if (S.open) {
      const options = S.folders
        .filter((f) => f.path !== S.folder)
        .map((f) => `<option value="${esc(f.path)}">${esc(folderLabel(f))}</option>`)
        .join('');
      tb.innerHTML =
        tbBtn('back', 'back', 'Back to list') +
        '<span class="divider"></span>' +
        actionButtons() +
        tbBtn('unread', 'mail', 'Mark as unread') +
        '<span class="divider"></span>' +
        `<select id="moveSelect" aria-label="Move to folder"><option value="">Move to…</option>${options}</select>` +
        (currentFolder().role === 'inbox' && !S.tabsOff && S.open.from && S.open.from[0]
          ? `<select id="tabSelect" aria-label="Choose the tab for this sender" title="Choose which Inbox tab shows mail from this sender">
              <option value="">Sender's tab…</option>${TABS.map(([k, l]) => `<option value="${k}">Always ${l}</option>`).join('')}
              <option value="auto">Sort automatically</option></select>`
          : '');
      return;
    }
    const n = S.selected.size;
    const all = S.items.length > 0 && n === S.items.length;
    const first = S.total ? (S.page - 1) * S.pageSize + 1 : 0;
    const last = Math.min(S.page * S.pageSize, S.total);
    tb.innerHTML =
      `<label class="cb" title="Select all"><input type="checkbox" id="selectAll" ${all ? 'checked' : ''} aria-label="Select all"></label>` +
      (n && !S.scope
        ? actionButtons() + '<span class="divider"></span>' + tbBtn('read', 'mailOpen', 'Mark as read') + tbBtn('unread', 'mail', 'Mark as unread')
        : tbBtn('refresh', 'refresh', 'Refresh')) +
      '<span class="spacer"></span>' +
      `<span class="range">${S.total ? `${first}–${last} of ${S.total}` : ''}</span>` +
      tbBtn('prevPage', 'prev', 'Newer', S.page <= 1) +
      tbBtn('nextPage', 'next', 'Older', last >= S.total);
    const sa = $('#selectAll');
    if (sa) sa.indeterminate = n > 0 && !all;
  }

  /* ---------- Message list ---------- */
  /* ---------- Inbox tabs ---------- */
  const TABS = [
    ['primary', 'Primary', 'inbox'],
    ['promotions', 'Promotions', 'tag'],
    ['social', 'Social', 'users'],
    ['updates', 'Updates', 'info'],
  ];
  const tabsActive = () => !S.tabsOff && !S.q && !S.filter && currentFolder().role === 'inbox';
  function renderTabs() {
    const el = $('#tabs');
    if (!tabsActive() || S.open || S.blocked) {
      el.classList.add('hidden');
      return;
    }
    el.innerHTML = TABS.map(([key, label, ic]) => {
      const n = S.tabUnread[key] || 0;
      return `<button class="tab ${key === S.tab ? 'active' : ''}" data-tab="${key}" role="tab" aria-selected="${key === S.tab}">
        ${icon(ic, 18)}<span>${label}</span>${n && key !== S.tab ? `<span class="tab-new">${n} new</span>` : ''}
      </button>`;
    }).join('');
    el.classList.remove('hidden');
  }

  function renderNotice() {
    const el = $('#notice');
    if (S.q && !S.open && !S.blocked) {
      el.innerHTML = `<span>Results for <b>${esc(S.q)}</b> in ${S.scope ? 'all folders' : esc(folderLabel(currentFolder()))}</span>
        <button class="link-btn" data-action="scope">${S.scope ? 'Search this folder only' : 'Search all folders'}</button>
        <button class="link-btn" data-action="clearSearch">Clear search</button>`;
      el.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
    }
  }

  /* ----- Conversations: replies are shown as one row ----- */
  // Your own replies live in Sent; this counts them per conversation.
  let sentThreads = new Map();
  function noteSent(items) {
    sentThreads = new Map();
    for (const m of items || []) if (m.thread) sentThreads.set(m.thread, (sentThreads.get(m.thread) || 0) + 1);
  }
  // Messages on this page, grouped by conversation. The newest message leads.
  function listRows() {
    const role = currentFolder().role;
    const single = S.scope || role === 'drafts';
    const rows = [];
    const byThread = new Map();
    for (const m of S.items) {
      const known = !single && m.thread && !m.folder ? byThread.get(m.thread) : null;
      if (known) {
        known.items.push(m);
        continue;
      }
      const row = { lead: m, items: [m], sent: 0 };
      if (!single && m.thread && !m.folder) {
        byThread.set(m.thread, row);
        if (role !== 'sent') row.sent = sentThreads.get(m.thread) || 0;
      }
      rows.push(row);
    }
    return rows;
  }
  // "Tomas, me" for a conversation; the full name for a single message.
  function rowPeople(row) {
    if (row.items.length + row.sent < 2) return personName(row.lead.from[0]);
    const names = [];
    const add = (n) => n && !names.includes(n) && names.push(n);
    for (const m of [...row.items].reverse()) add(isMe(m.from[0]) ? 'me' : (personName(m.from[0]) || '').split(' ')[0]);
    if (row.sent) add('me');
    return names.length > 3 ? [names[0], '..', ...names.slice(-2)].join(', ').replace(', ..,', ' ..') : names.join(', ');
  }

  function renderList() {
    const view = $('#listView');
    const role = currentFolder().role;
    const outgoing = role === 'sent' || role === 'drafts';
    if (!S.items.length) {
      const text = S.q ? 'No messages matched your search.' : S.filter === 'starred' ? 'No starred messages.' : 'Nothing here yet.';
      view.innerHTML = `<div class="empty"><h2>${text}</h2></div>`;
    } else {
      view.innerHTML = listRows()
        .map((row) => {
          const m = row.lead;
          const n = row.items.length + row.sent;
          const itemRole = m.folder ? (S.folders.find((f) => f.path === m.folder) || {}).role : role;
          const who = (m.folder ? itemRole === 'sent' : outgoing)
            ? 'To: ' + (m.to.map(personName).join(', ') || '(no recipient)')
            : rowPeople(row) || '(unknown sender)';
          const where = m.folder ? S.folders.find((f) => f.path === m.folder) : null;
          const picked = S.selected.has(m.uid);
          return `<div class="row ${row.items.some((x) => !x.seen) ? 'unread' : ''} ${picked ? 'selected' : ''}" data-uid="${m.uid}" data-uids="${row.items.map((x) => x.uid).join(',')}" data-folder="${esc(m.folder || '')}">
            <label class="cb"><input type="checkbox" ${picked ? 'checked' : ''} ${S.scope ? 'disabled' : ''} aria-label="Select ${n > 1 ? 'conversation' : 'message'}"></label>
            <button class="icon-btn star ${m.flagged ? 'on' : ''}" title="${m.flagged ? 'Starred' : 'Not starred'}" aria-label="Star">${icon('star', 18)}</button>
            <div class="who">${esc(who)}${n > 1 ? `<span class="count" title="${n} messages in this conversation">${n}</span>` : ''}</div>
            <div class="subj">${m.folder ? `<span class="tag">${esc(where ? folderLabel(where) : m.folder)}</span>` : ''}${role === 'drafts' && !m.folder ? '<span class="tag draft">Draft</span>' : ''}${row.items.some((x) => x.answered) && !row.sent ? '<span class="tag">Replied</span>' : ''}${m.subject ? esc(m.subject) : '<span class="none">(no subject)</span>'}</div>
            ${row.items.some((x) => x.hasAttachment) ? `<span class="clip" title="Has attachment">${icon('clip', 16)}</span>` : ''}
            <div class="date">${esc(listDate(m.date))}</div>
          </div>`;
        })
        .join('');
    }
    renderToolbar();
    renderTabs();
    renderNotice();
  }

  let listSeq = 0;
  // Lists and messages already seen in this visit are kept in memory, so
  // going back to them is instant while a fresh copy loads behind.
  const listCache = new Map();
  const msgCache = new Map();
  const msgKey = (folder, uid) => folder + '|' + uid;
  function remember(map, key, value, max) {
    map.delete(key);
    map.set(key, value);
    if (map.size > max) map.delete(map.keys().next().value);
  }
  function applyList(data) {
    S.items = data.items;
    if (currentFolder().role === 'sent' && S.page === 1 && !S.q && S.filter !== 'starred') noteSent(data.items);
    S.total = data.total;
    S.pageSize = data.pageSize;
    if (data.tabs && data.tabs.unavailable) S.tabsOff = true;
    if (data.tabs && data.tabs.unread) S.tabUnread = data.tabs.unread;
    const uids = new Set(S.items.map((m) => m.uid));
    for (const uid of [...S.selected]) if (!uids.has(uid)) S.selected.delete(uid);
    if (!S.open) {
      renderList();
      renderTabs();
      renderToolbar();
    }
  }
  async function loadList(opts = {}) {
    const seq = ++listSeq;
    const params = { folder: S.folder, page: S.page };
    if (S.q) params.q = S.q;
    if (S.q && S.scope) params.scope = S.scope;
    if (S.filter) params.filter = S.filter;
    if (tabsActive()) {
      params.tab = S.tab;
      params.tabRules = tabRules();
    }
    const key = JSON.stringify(params);
    if (!opts.quiet) {
      const kept = listCache.get(key);
      if (kept) applyList(kept);
      else $('#listView').innerHTML = '<div class="loading">Loading…</div>';
    }
    const data = await api('/api/messages', params, opts.background);
    remember(listCache, key, data, 30);
    if (seq !== listSeq) return;
    applyList(data);
    preloadTop(seq);
    warmNext(params, data);
  }
  // Fetch the next page ahead, so "Older" shows at once.
  function warmNext(params, data) {
    if (params.scope || !data.pageSize || data.total <= params.page * data.pageSize) return;
    const next = { ...params, page: params.page + 1 };
    const key = JSON.stringify(next);
    if (listCache.has(key)) return;
    api('/api/messages', next, true)
      .then((d) => remember(listCache, key, d, 30))
      .catch(() => {});
  }
  // The Sent folder is loaded quietly too, over the background connection.
  async function warmSent(again) {
    const sent = S.folders.find((f) => f.role === 'sent');
    if (!sent) return;
    const params = { folder: sent.path, page: 1 };
    const key = JSON.stringify(params);
    if (listCache.has(key) && !again) return;
    try {
      const data = await api('/api/messages', { ...params, lane: 'aux' }, true);
      remember(listCache, key, data, 30);
      noteSent(data.items);
      if (!S.open && currentFolder().role !== 'sent') renderList();
    } catch (e) {
      /* it will load when opened */
    }
  }
  // Fetch a message ahead of the click, without marking it as read.
  const preloading = new Map();
  function preload(folder, uid) {
    const key = msgKey(folder, uid);
    if (msgCache.has(key)) return Promise.resolve(msgCache.get(key));
    if (!preloading.has(key)) {
      preloading.set(
        key,
        api(`/api/message?folder=${encodeURIComponent(folder)}&uid=${uid}&peek=1`, null, true)
          .then((msg) => {
            remember(msgCache, key, msg, 60);
            return msg;
          })
          .finally(() => preloading.delete(key))
      );
    }
    return preloading.get(key);
  }
  async function preloadTop(seq) {
    if (S.scope || currentFolder().role === 'drafts') return;
    const folder = S.folder;
    const queue = S.items.slice(0, 8);
    const worker = async () => {
      while (queue.length) {
        if (seq !== listSeq || folder !== S.folder) return;
        await preload(folder, queue.shift().uid).catch(() => {});
      }
    };
    await Promise.all([worker(), worker(), worker()]);
  }
  // Load the other inbox tabs quietly, so the first click on each is instant.
  async function warmTabs() {
    if (!tabsActive()) return;
    for (const tab of ['primary', 'promotions', 'social', 'updates']) {
      const params = { folder: S.folder, page: 1, tab, tabRules: tabRules() };
      const key = JSON.stringify(params);
      if (listCache.has(key)) continue;
      try {
        remember(listCache, key, await api('/api/messages', params, true), 30);
      } catch (e) {
        return;
      }
    }
  }
  let hoverTimer;
  $('#listView').addEventListener('mouseover', (ev) => {
    const row = ev.target.closest('.row');
    clearTimeout(hoverTimer);
    if (!row || row.dataset.folder || currentFolder().role === 'drafts') return;
    const uid = Number(row.dataset.uid);
    const folder = S.folder;
    hoverTimer = setTimeout(() => preload(folder, uid).catch(() => {}), 120);
  });
  function forget(folder, uids) {
    for (const uid of uids) msgCache.delete(msgKey(folder, uid));
    listCache.clear();
  }
  // The unread numbers in the sidebar and tabs follow at once, without asking the server.
  function bumpUnseen(delta) {
    const f = S.folders.find((x) => x.path === S.folder);
    if (f) f.unseen = Math.max(0, (f.unseen || 0) + delta);
    if (tabsActive() && S.tabUnread && S.tabUnread[S.tab] != null) S.tabUnread[S.tab] = Math.max(0, S.tabUnread[S.tab] + delta);
    renderSidebar();
    checkNewMail();
  }

  function showList() {
    S.open = null;
    $('#readView').classList.add('hidden');
    $('#readView').innerHTML = '';
    $('#listView').classList.remove('hidden');
    renderList();
  }

  async function goTo(folder, filter = '') {
    S.folder = folder;
    S.filter = filter;
    S.q = '';
    S.scope = '';
    S.tab = 'primary';
    S.page = 1;
    S.selected.clear();
    $('#searchInput').value = '';
    $('#searchClear').classList.add('hidden');
    S.open = null;
    $('#readView').classList.add('hidden');
    $('#listView').classList.remove('hidden');
    renderSidebar();
    renderToolbar();
    renderNotice();
    await guard(loadList());
  }

  /* ---------- Reader ---------- */
  function buildFrame(msg, showImages) {
    const frame = document.createElement('iframe');
    // No "allow-scripts": scripts inside an email never run.
    frame.setAttribute('sandbox', 'allow-same-origin allow-popups allow-popups-to-escape-sandbox');
    frame.title = 'Message';
    const csp =
      `default-src 'none'; style-src 'unsafe-inline'; font-src data:; img-src ${location.origin} data:` +
      (showImages ? ' https: http:' : '');
    let content;
    if (msg.html) {
      const checked = checkLinks(msg.html.replace(/<meta[^>]+http-equiv\s*=\s*["']?refresh[^>]*>/gi, ''));
      content = checked.html;
      msg.oddLinks = checked.odd;
    } else {
      const linked = esc(msg.text).replace(
        /(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g,
        '<a href="$1" rel="noopener noreferrer">$1</a>'
      );
      content = `<pre class="plain">${linked}</pre>`;
    }
    frame.srcdoc =
      `<!doctype html><html><head><meta charset="utf-8">` +
      `<meta http-equiv="Content-Security-Policy" content="${csp}"><base target="_blank">` +
      `<style>html{overflow-y:hidden}body{font:14px/1.5 "Segoe UI",system-ui,sans-serif;margin:0;padding:2px 0 8px;color:#1c2230;overflow-wrap:anywhere}` +
      `img{max-width:100%;height:auto}pre.plain{white-space:pre-wrap;font:inherit;margin:0}a{color:#2f55d4}blockquote{margin:0 0 0 8px;padding-left:12px;border-left:2px solid #d5dae4;color:#5e6776}</style>` +
      `</head><body>${content}</body></html>`;
    frame.addEventListener('load', () => {
      const fit = () => {
        try {
          frame.style.height = '0px';
          frame.style.height = frame.contentDocument.documentElement.scrollHeight + 'px';
        } catch (e) {
          frame.style.height = '600px';
        }
      };
      fit();
      setTimeout(fit, 400);
      setTimeout(fit, 2000);
    });
    return frame;
  }

  function attChip(a) {
    const type = (a.contentType || '').toLowerCase();
    const dl = `<a class="chip-dl" href="${esc(a.url)}&download=1" download="${esc(a.filename)}" title="Download" aria-label="Download ${esc(a.filename)}">${icon('download', 16)}</a>`;
    const label = `<span class="fname">${esc(a.filename)}</span><span class="fsize">${fileSize(a.size)}</span>`;
    if (/^image\/(png|jpe?g|gif|webp|bmp)$/.test(type)) {
      return `<span class="chip"><a class="chip-open" href="${esc(a.url)}" data-preview="${esc(a.url)}" data-name="${esc(a.filename)}" title="Preview">${icon('eye', 16)}${label}</a>${dl}</span>`;
    }
    if (type === 'application/pdf') {
      return `<span class="chip"><a class="chip-open" href="${esc(a.url)}&preview=1" target="_blank" rel="noopener" title="Open in a new tab">${icon('eye', 16)}${label}</a>${dl}</span>`;
    }
    return `<span class="chip"><a class="chip-open" href="${esc(a.url)}&download=1" download="${esc(a.filename)}" title="Download">${label}</a>${dl}</span>`;
  }

  function renderReader(msg) {
    const view = $('#readView');
    const from = msg.from[0] || { name: '', address: '' };
    const toLine = [
      msg.to.length ? 'to ' + msg.to.map((a) => (isMe(a) ? 'me' : personName(a))).join(', ') : '',
      msg.cc.length ? 'cc ' + msg.cc.map((a) => (isMe(a) ? 'me' : personName(a))).join(', ') : '',
    ]
      .filter(Boolean)
      .join(' · ');
    const hasRemote = msg.html && /(src|background)\s*=\s*["']?https?:|url\(\s*["']?https?:/i.test(msg.html);
    const atts = msg.attachments || [];

    const frame = buildFrame(msg, false);
    const warnings = senderWarnings(msg);
    if (msg.oddLinks) warnings.push(msg.oddLinks > 1 ? `${msg.oddLinks} links in this message show one web address but lead to another. They are marked in red.` : 'A link in this message shows one web address but leads to another. It is marked in red.');

    view.innerHTML = `<article class="reader">
      <h1>${msg.subject ? esc(msg.subject) : '(no subject)'}</h1>
      ${warnings.length ? `<div class="warn-banner" role="alert">${icon('shield', 20)}<div><b>Be careful with this message</b>${warnings.map((w) => `<div>${esc(w)}</div>`).join('')}</div></div>` : ''}
      <div class="r-thread hidden"></div>
      <div class="r-head">
        <div class="avatar" style="background:${avatarColor(from.address)}">${esc((personName(from) || '?').charAt(0))}</div>
        <div class="r-who">
          <div><span class="name">${esc(personName(from) || '(unknown sender)')}</span>
            ${from.name ? `<span class="addr">&lt;${esc(from.address)}&gt;</span>` : ''}</div>
          <div class="to">${esc(toLine)}</div>
        </div>
        <div class="r-date">${esc(fullDate(msg.date))}</div>
        <button class="icon-btn star ${msg.flagged ? 'on' : ''}" data-action="star" title="Star" aria-label="Star">${icon('star', 18)}</button>
        <button class="icon-btn" data-action="reply" title="Reply" aria-label="Reply">${icon('reply')}</button>
      </div>
      ${hasRemote ? `<div class="img-banner">Images in this message are hidden to protect your privacy. <button class="link-btn" data-action="showImages">Show images</button></div>` : ''}
      <div class="r-body"></div>
      ${
        atts.length
          ? `<div class="r-atts"><h3>${atts.length} attachment${atts.length > 1 ? 's' : ''}</h3><div class="chips">${atts.map(attChip).join('')}</div></div>`
          : ''
      }
      <div class="r-thread after hidden"></div>
      <div class="r-actions">
        <button class="btn" data-action="reply">${icon('reply', 18)} Reply</button>
        <button class="btn" data-action="replyAll">${icon('replyAll', 18)} Reply all</button>
        <button class="btn" data-action="forward">${icon('forward', 18)} Forward</button>
      </div>
    </article>`;
    $('.r-body', view).appendChild(frame);
    view.scrollTop = 0;
    loadThread(msg);
  }

  async function openMessage(uid, uids) {
    const view = $('#readView');
    S.open = { uid, loading: true };
    $('#listView').classList.add('hidden');
    view.classList.remove('hidden');
    view.innerHTML = '<div class="loading">Loading…</div>';
    renderToolbar();
    renderTabs();
    renderNotice();
    try {
      const folder = S.folder;
      const key = msgKey(folder, uid);
      const item = S.items.find((m) => m.uid === uid);
      const wasUnread = Boolean(item && !item.seen);
      // The other messages of this conversation that sit in this folder.
      const group = (uids || []).filter((u) => u !== uid);
      const fresh = S.items.filter((m) => group.includes(m.uid) && !m.seen);
      if (fresh.length) api('/api/flags', { folder, uids: fresh.map((m) => m.uid), add: ['\\Seen'] }).catch(() => {});
      let msg = msgCache.get(key);
      if (msg) {
        if (wasUnread) api('/api/flags', { folder, uids: [uid], add: ['\\Seen'] }).catch(() => {});
      } else if (preloading.has(key)) {
        msg = await preloading.get(key);
        if (wasUnread) api('/api/flags', { folder, uids: [uid], add: ['\\Seen'] }).catch(() => {});
      } else {
        msg = await api(`/api/message?folder=${encodeURIComponent(folder)}&uid=${uid}`);
        remember(msgCache, key, msg, 60);
      }
      if (!S.open || S.open.uid !== uid) return;
      if (item) msg.flagged = item.flagged;
      msg.uids = [uid, ...group];
      msg.fresh = fresh.map((m) => m.uid);
      S.open = msg;
      renderToolbar();
      if (wasUnread) item.seen = true;
      fresh.forEach((m) => (m.seen = true));
      if (wasUnread || fresh.length) bumpUnseen(-(fresh.length + (wasUnread ? 1 : 0)));
      renderReader(msg);
    } catch (e) {
      showList();
      fail(e);
    }
  }

  /* ---------- Actions on messages ---------- */
  // Takes messages off the screen right away; the server is told in the background.
  function leaveList(uids) {
    const gone = new Set(uids);
    const unread = S.items.filter((m) => gone.has(m.uid) && !m.seen).length;
    S.items = S.items.filter((m) => !gone.has(m.uid));
    S.total = Math.max(0, S.total - uids.length);
    forget(S.folder, uids);
    touched.add(S.folder);
    S.selected.clear();
    if (S.open) showList();
    else renderList();
    renderToolbar();
    if (unread) bumpUnseen(-unread);
  }
  const touched = new Set();
  const touchRole = (role) => {
    const f = S.folders.find((x) => x.role === role);
    if (f) touched.add(f.path);
    else touched.add('?'); // unknown destination: recount everything
  };
  const settle = () => {
    const only = touched.has('?') ? null : [...touched];
    touched.clear();
    return guard(Promise.all([loadList({ quiet: true }), loadFolders(false, only)]));
  };
  async function act(action, uids) {
    if (!uids.length) return;
    const folder = S.folder;
    const many = uids.length > 1 ? `${uids.length} messages` : 'Message';
    try {
      if (action === 'read' || action === 'unread') {
        const change = action === 'read' ? { add: ['\\Seen'] } : { remove: ['\\Seen'] };
        const set = new Set(uids);
        let delta = 0;
        for (const m of S.items) {
          if (!set.has(m.uid) || m.seen === (action === 'read')) continue;
          m.seen = action === 'read';
          delta += action === 'read' ? -1 : 1;
        }
        listCache.clear();
        S.selected.clear();
        if (S.open) showList();
        else renderList();
        renderToolbar();
        if (delta) bumpUnseen(delta);
        toast(`${many} marked as ${action}.`);
        await api('/api/flags', { folder, uids, ...change });
        return;
      } else if (action === 'archive' || action === 'spam' || action === 'notspam') {
        const toRole = { archive: 'archive', spam: 'junk', notspam: 'inbox' }[action];
        leaveList(uids);
        toast(`${many} moved to ${ROLE_LABEL[toRole]}.`);
        touchRole(toRole);
        await api('/api/move', { folder, uids, toRole });
      } else if (action === 'move') {
        return;
      } else if (action === 'delete') {
        const permanent = currentFolder().role === 'trash';
        const question = `Delete ${uids.length > 1 ? 'these ' + uids.length + ' messages' : 'this message'} forever? This cannot be undone.`;
        if (permanent && !confirm(question)) return;
        if (!permanent) leaveList(uids);
        if (!permanent) touchRole('trash');
        try {
          await api('/api/delete', { folder, uids, confirmPermanent: permanent });
        } catch (e) {
          if (e.code !== 'confirm_permanent' || !confirm(question)) {
            if (e.code === 'confirm_permanent') return settle();
            throw e;
          }
          await api('/api/delete', { folder, uids, confirmPermanent: true });
        }
        if (permanent) leaveList(uids);
        toast(permanent ? `${many} deleted forever.` : `${many} moved to Trash.`);
      }
    } catch (e) {
      fail(e);
      return settle(); // put back whatever did not really move
    }
    await settle();
  }

  async function moveTo(dest, uids) {
    const folder = S.folder;
    const f = S.folders.find((x) => x.path === dest);
    leaveList(uids);
    toast(`Moved to ${f ? folderLabel(f) : dest}.`);
    try {
      touched.add(dest);
      await api('/api/move', { folder, uids, to: dest });
    } catch (e) {
      fail(e);
    }
    await settle();
  }

  async function toggleStar(uid, on) {
    const kept = msgCache.get(msgKey(S.folder, uid));
    if (kept) kept.flagged = on;
    try {
      await api('/api/flags', { folder: S.folder, uids: [uid], ...(on ? { add: ['\\Flagged'] } : { remove: ['\\Flagged'] }) });
    } catch (e) {
      fail(e);
    }
  }

  /* ---------- Compose ---------- */
  const C = { files: [], replyOf: null, inReplyTo: '', references: [], initial: '', gen: 0, draftUid: null, carry: null, carried: [], saving: null, saveAgain: false, savedSnap: '', noDrafts: false, pendingSend: null };
  const composeSnapshot = () => [$('#cTo').value, $('#cCc').value, $('#cBcc').value, $('#cSubject').value, $('#cText').innerHTML, C.files.length, C.carried.length].join('\u0001');
  const composeOpen = () => !$('#compose').classList.contains('hidden');
  const composeDirty = () => composeOpen() && composeSnapshot() !== C.initial;

  /* ----- Formatted message body ----- */
  const ED_TAGS = new Set(['B', 'STRONG', 'I', 'EM', 'U', 'S', 'STRIKE', 'BR', 'DIV', 'P', 'UL', 'OL', 'LI', 'A', 'BLOCKQUOTE', 'SPAN', 'IMG']);
  // Copy only known formatting tags; every attribute is dropped except a safe link address.
  function cleanNode(src, out) {
    for (const n of src.childNodes) {
      if (n.nodeType === 3) out.appendChild(document.createTextNode(n.nodeValue));
      else if (n.nodeType === 1) {
        if (['SCRIPT', 'STYLE'].includes(n.tagName)) continue;
        if (sigNodes.has(n)) {
          out.appendChild(sigBlock(n));
          continue;
        }
        if (!ED_TAGS.has(n.tagName)) {
          cleanNode(n, out);
          continue;
        }
        const el = document.createElement(n.tagName);
        if (n.tagName === 'A') {
          const href = n.getAttribute('href') || '';
          if (/^(https?:|mailto:)/i.test(href)) el.setAttribute('href', href);
        }
        if (n.tagName === 'IMG') {
          const src = n.getAttribute('src') || '';
          if (!/^(data:image\/(png|jpe?g|gif|webp);base64,|\/api\/attachment\?)/i.test(src)) continue;
          el.setAttribute('src', src);
          el.setAttribute('style', 'max-width:100%');
        }
        cleanNode(n, el);
        out.appendChild(el);
      }
    }
    return out;
  }
  const editorHtml = () =>
    cleanNode($('#cText'), document.createElement('div'))
      .innerHTML.replace(/\n/g, '<br>')
      .replace(/ contenteditable="false"/g, '');

  /* ----- Designed signatures -----
     A signature the person pasted as HTML keeps its tables, colours and web
     pictures. Only blocks this page created itself (kept in sigNodes) get this
     wider allowance; everything else in a message stays as limited as before. */
  const sigNodes = new WeakSet();
  const SIG_TAGS = new Set([...ED_TAGS, 'TABLE', 'TBODY', 'THEAD', 'TFOOT', 'TR', 'TD', 'TH', 'H1', 'H2', 'H3', 'H4', 'HR', 'FONT', 'CENTER', 'SMALL', 'SUP', 'SUB']);
  const SIG_ATTRS = ['width', 'height', 'alt', 'title', 'align', 'valign', 'cellpadding', 'cellspacing', 'border', 'colspan', 'rowspan', 'bgcolor', 'color', 'size', 'face', 'role'];
  const sigStyle = (css) =>
    String(css || '')
      .split(';')
      .map((d) => d.trim())
      .filter((d) => d && !/url\s*\(|expression|@import|behavior|^position\s*:|javascript:/i.test(d))
      .join(';');
  function cleanSig(src, out) {
    const inTable = ['TABLE', 'TBODY', 'THEAD', 'TFOOT', 'TR'].includes(src.tagName);
    for (const n of src.childNodes) {
      if (n.nodeType === 3) {
        const text = n.nodeValue.replace(/\s+/g, ' ');
        if (text.trim() || !inTable) out.appendChild(document.createTextNode(text));
      } else if (n.nodeType === 1) {
        if (['SCRIPT', 'STYLE'].includes(n.tagName)) continue;
        if (!SIG_TAGS.has(n.tagName)) {
          cleanSig(n, out);
          continue;
        }
        const el = document.createElement(n.tagName);
        for (const name of SIG_ATTRS) if (n.hasAttribute(name)) el.setAttribute(name, n.getAttribute(name).slice(0, 200));
        const style = sigStyle(n.getAttribute('style'));
        if (style) el.setAttribute('style', style);
        if (n.tagName === 'A') {
          const href = (n.getAttribute('href') || '').trim();
          if (/^(https?:|mailto:|tel:)/i.test(href)) el.setAttribute('href', href);
          el.setAttribute('target', '_blank');
          el.setAttribute('rel', 'noopener');
        }
        if (n.tagName === 'IMG') {
          const url = (n.getAttribute('src') || '').trim();
          if (!/^(https:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(url)) continue;
          el.setAttribute('src', url);
        }
        cleanSig(n, el);
        out.appendChild(el);
      }
    }
    return out;
  }
  // The signature as a block for the message editor. It is kept in one piece.
  function sigBlock(from) {
    const el = document.createElement('div');
    el.setAttribute('data-sig', '1');
    el.setAttribute('contenteditable', 'false');
    el.setAttribute('style', 'white-space:normal');
    cleanSig(from, el);
    sigNodes.add(el);
    return el;
  }
  const editorText = () => $('#cText').innerText.replace(/\u00a0/g, ' ');
  const setEditorText = (text) => {
    $('#cText').innerHTML = esc(text || '').replace(/\n/g, '<br>');
  };
  function refreshFormatBar() {
    for (const btn of document.querySelectorAll('#formatBar .fmt')) {
      const cmd = btn.dataset.cmd;
      let on = false;
      if (!['createLink', 'removeFormat'].includes(cmd) && document.activeElement === $('#cText')) {
        try {
          on = document.queryCommandState(cmd);
        } catch (e) {
          /* not supported */
        }
      }
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', String(on));
    }
  }

  function renderFiles() {
    $('#composeFiles').innerHTML =
      C.carried
        .map(
          (f, i) => `<span class="chip">${icon('clip', 14)}<span class="fname">${esc(f.filename)}</span>
          <span class="fsize">${fileSize(f.size)}</span>
          <button type="button" data-uncarry="${i}" title="Remove" aria-label="Remove ${esc(f.filename)}">${icon('close', 14)}</button></span>`
        )
        .join('') +
      C.files
      .map(
        (f, i) => `<span class="chip">${icon('clip', 14)}<span class="fname">${esc(f.filename)}</span>
          <span class="fsize">${fileSize(f.size)}</span>
          <button type="button" data-remove="${i}" title="Remove" aria-label="Remove ${esc(f.filename)}">${icon('close', 14)}</button></span>`
      )
      .join('');
  }

  function openCompose(o = {}) {
    if (C.pendingSend) flushSend(); // a message waiting out its undo time goes now
    if (composeOpen() && composeDirty()) saveDraft(); // keep what was being written
    clearTimeout(draftTimer);
    Object.assign(C, {
      files: [],
      replyOf: o.replyOf || null,
      inReplyTo: o.inReplyTo || '',
      references: o.references || [],
      gen: C.gen + 1,
      draftUid: o.draftUid || null,
      carry: o.carry || null,
      carried: o.carried || [],
      saving: null,
      saveAgain: false,
      savedSnap: '',
    });
    draftStatus('');
    loadContacts();
    $('#composeTitle').textContent = o.title || 'New Message';
    setComposeMode('');
    $('#cTo').value = o.to || '';
    $('#cCc').value = o.cc || '';
    $('#cBcc').value = o.bcc || '';
    $('#cSubject').value = o.subject || '';
    if (o.bodyNode) {
      $('#cText').innerHTML = '';
      cleanNode(o.bodyNode, $('#cText'));
    } else {
      setEditorText(o.text);
    }
    const sig = o.isDraft ? '' : signatureHtml();
    if (sig) {
      // The signature goes under the new text and above any quoted message.
      const block = document.createElement('div');
      if (designedSig()) {
        const holder = document.createElement('div');
        holder.innerHTML = sig;
        block.appendChild(document.createElement('br'));
        block.appendChild(sigBlock(holder));
      } else block.innerHTML = `<br><div>-- </div><div>${sig}</div>`;
      const ed = $('#cText');
      ed.insertBefore(block, ed.firstChild);
      ed.insertBefore(document.createElement('br'), ed.firstChild);
    }
    const showCc = Boolean(o.cc);
    $('#ccRow').classList.toggle('hidden', !showCc);
    $('#bccRow').classList.toggle('hidden', !o.bcc);
    $('#ccToggle').classList.toggle('hidden', showCc);
    $('#bccToggle').classList.toggle('hidden', Boolean(o.bcc));
    const note = $('#composeNote');
    note.textContent = o.note || '';
    note.classList.toggle('hidden', !o.note);
    $('#sendBtn').disabled = false;
    $('#sendBtn').textContent = 'Send';
    renderFiles();
    $('#compose').classList.remove('hidden');
    C.initial = composeSnapshot();
    C.savedSnap = o.draftUid ? C.initial : '';
    const focusEl = o.to ? $('#cText') : $('#cTo');
    focusEl.focus();
    if (focusEl === $('#cText')) {
      const sel = window.getSelection();
      sel.removeAllRanges();
      const r = document.createRange();
      r.setStart(focusEl, 0);
      r.collapse(true);
      sel.addRange(r);
      focusEl.scrollTop = 0;
    }
    refreshFormatBar();
  }

  // mode: '' (normal window), 'min' (title bar only) or 'full' (large, centred)
  function setComposeMode(mode) {
    const el = $('#compose');
    el.classList.toggle('min', mode === 'min');
    el.classList.toggle('full', mode === 'full');
    $('#composeBackdrop').classList.toggle('hidden', mode !== 'full');
    $('#composeFull').title = mode === 'full' ? 'Exit full screen' : 'Full screen';
    $('#composeFull').setAttribute('aria-label', $('#composeFull').title);
    $('#composeMin').title = mode === 'min' ? 'Restore' : 'Minimize';
    $('#composeMin').setAttribute('aria-label', $('#composeMin').title);
  }
  const composeMode = () => ($('#compose').classList.contains('min') ? 'min' : $('#compose').classList.contains('full') ? 'full' : '');

  // 'save' (the X button and Esc): keep it in Drafts. 'discard' (the bin):
  // throw it away. 'done': it was sent.
  function closeCompose(how = 'save') {
    clearTimeout(draftTimer);
    closeSuggest();
    if (how === 'discard') {
      if (composeDirty() && !confirm('Discard this message?')) return;
      const uid = C.draftUid;
      const had = uid || composeDirty();
      C.gen += 1;
      C.draftUid = null;
      if (uid) {
        api('/api/draft/discard', { uid })
          .then(() => {
            loadFolders().catch(() => {});
            if (currentFolder().role === 'drafts' && !S.open) loadList({ quiet: true }).catch(() => {});
          })
          .catch(() => {});
      }
      if (had) toast('Message discarded.');
    } else if (how === 'save' && composeDirty() && composeSnapshot() !== C.savedSnap) {
      saveDraft().then(() => {
        if (!C.noDrafts) toast('Saved to Drafts.');
        loadFolders().catch(() => {});
        if (currentFolder().role === 'drafts' && !S.open) loadList({ quiet: true }).catch(() => {});
      });
    }
    $('#compose').classList.add('hidden');
    $('#composeBackdrop').classList.add('hidden');
  }

  const quote = (text) => String(text || '').replace(/\s+$/, '').split('\n').map((l) => '> ' + l).join('\n');
  const prefixed = (prefix, subject) => (new RegExp('^' + prefix + ':', 'i').test(subject || '') ? subject : `${prefix}: ${subject || ''}`);

  function replyTo(msg, all) {
    const from = msg.from[0];
    const mine = isMe(from);
    let to = mine ? msg.to : msg.replyTo.length ? msg.replyTo : msg.from;
    let cc = [];
    if (all) {
      const seen = new Set(to.map((a) => a.address.toLowerCase()));
      const add = (list, target) => {
        for (const a of list) {
          const key = a.address.toLowerCase();
          if (!a.address || isMe(a) || seen.has(key)) continue;
          seen.add(key);
          target.push(a);
        }
      };
      to = [...to];
      if (!mine) add(msg.to, to);
      add(msg.cc, cc);
    }
    openCompose({
      title: 'Reply',
      to: fmtAddrs(to),
      cc: fmtAddrs(cc),
      subject: prefixed('Re', msg.subject),
      text: `\n\nOn ${fullDate(msg.date)}, ${from ? fmtAddr(from) : 'someone'} wrote:\n${quote(msg.text)}\n`,
      inReplyTo: msg.messageId,
      references: [...(msg.references || []), msg.messageId].filter(Boolean),
      replyOf: { folder: S.folder, uid: msg.uid },
    });
  }

  function forward(msg) {
    const n = (msg.attachments || []).length;
    openCompose({
      title: 'Forward',
      subject: prefixed('Fwd', msg.subject),
      text:
        `\n\n---------- Forwarded message ----------\nFrom: ${fmtAddrs(msg.from)}\nDate: ${fullDate(msg.date)}\n` +
        `Subject: ${msg.subject}\nTo: ${fmtAddrs(msg.to)}\n\n${msg.text}`,
      carry: n ? { folder: S.folder, uid: msg.uid } : null,
      carried: (msg.attachments || []).map((a) => ({ index: a.index, filename: a.filename, size: a.size })),
    });
  }

  const MAX_ATTACH = 20 * 1048576;
  function addFiles(fileList) {
    for (const file of fileList) {
      const used = C.files.reduce((sum, f) => sum + f.size, 0);
      if (used + file.size > MAX_ATTACH) {
        toast('Attachments are limited to 20 MB in total.', true);
        break;
      }
      const entry = { filename: file.name, contentType: file.type, size: file.size, contentBase64: null };
      C.files.push(entry);
      const reader = new FileReader();
      reader.onload = () => {
        entry.contentBase64 = String(reader.result).split(',')[1] || '';
      };
      reader.onerror = () => {
        C.files = C.files.filter((f) => f !== entry);
        renderFiles();
        toast(`Could not read ${file.name}.`, true);
      };
      reader.readAsDataURL(file);
    }
    renderFiles();
  }

  /* ---------- Errors and setup ---------- */
  function showBlocked(html) {
    S.blocked = true;
    S.open = null;
    $('#readView').classList.add('hidden');
    $('#listView').classList.remove('hidden');
    $('#listView').innerHTML = html;
    renderToolbar();
    renderNotice();
  }

  function showLogin(message) {
    if ($('#login').classList.contains('hidden')) {
      $('#login').classList.remove('hidden');
      loginStep('email');
    }
    if (message) loginError('email', message);
    try {
      if (!message && sessionStorage.getItem('mail.signedOut') === 'idle') {
        sessionStorage.removeItem('mail.signedOut');
        loginError('email', 'You were signed out after 30 minutes without activity.');
      }
    } catch (e) {
      /* ignore */
    }
  }

  function fail(e) {
    if (e.code === 'login_required') {
      showLogin(S.user ? e.message : '');
    } else {
      toast(e.message || 'Something went wrong.', true);
    }
  }
  const guard = (promise) => promise.catch(fail);

  /* ---------- Events ---------- */
  $('#menuBtn').innerHTML = icon('menu', 22);
  $('#searchBtn').innerHTML = icon('search');
  $('#searchClear').innerHTML = icon('close', 18);
  $('#composeBtn').innerHTML = icon('pencil') + '<span>Compose</span>';
  $('#composeClose').innerHTML = icon('close', 16);
  $('#composeMin').innerHTML = icon('minimize', 16);
  $('#composeFull').innerHTML = icon('expand', 15);
  $('#attachBtn').innerHTML = icon('clip');
  $('#discardBtn').innerHTML = icon('trash');

  /* ----- Sign in: email first, then password ----- */
  function loginError(step, message) {
    const input = step === 'email' ? $('#loginEmail') : $('#loginPassword');
    const box = step === 'email' ? $('#loginEmailError') : $('#loginPasswordError');
    box.textContent = message || '';
    box.classList.toggle('hidden', !message);
    input.closest('.float-field').classList.toggle('invalid', Boolean(message));
  }
  function loginStep(step) {
    const emailStep = step === 'email';
    $('#loginEmailForm').classList.toggle('hidden', !emailStep);
    $('#loginPasswordForm').classList.toggle('hidden', emailStep);
    loginError('email', '');
    loginError('password', '');
    if (emailStep) {
      $('#loginPassword').value = '';
      $('#loginEmail').focus();
    } else {
      const email = $('#loginEmail').value.trim();
      $('#loginEmailHidden').value = email;
      $('#loginChipEmail').textContent = email;
      $('#loginChipAvatar').textContent = email.charAt(0);
      $('#loginPassword').type = 'password';
      $('#loginShow').checked = false;
      $('#loginPassword').focus();
    }
  }
  $('#loginEmailForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const email = $('#loginEmail').value.trim();
    if (!email) return loginError('email', 'Enter your email address.');
    $('#loginNext').disabled = true;
    try {
      const result = await api('/api/login/check', { email });
      $('#loginEmail').value = result.email;
      loginStep('password');
    } catch (e) {
      loginError('email', e.message);
      $('#loginEmail').focus();
    } finally {
      $('#loginNext').disabled = false;
    }
  });
  $('#loginPasswordForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const password = $('#loginPassword').value;
    if (!password) return loginError('password', 'Enter your password.');
    loginError('password', '');
    $('#loginBtn').disabled = true;
    $('#loginBtn').textContent = 'Signing in…';
    try {
      await api('/api/login', { email: $('#loginEmail').value.trim(), password, keep: $('#loginKeep').checked });
      location.reload();
    } catch (e) {
      loginError('password', e.message);
      $('#loginPassword').select();
      $('#loginBtn').disabled = false;
      $('#loginBtn').textContent = 'Sign in';
    }
  });
  $('#loginChip').addEventListener('click', () => loginStep('email'));
  $('#loginBack').addEventListener('click', () => loginStep('email'));
  $('#loginShow').addEventListener('change', (ev) => {
    $('#loginPassword').type = ev.target.checked ? 'text' : 'password';
  });
  $('#loginEmail').addEventListener('input', () => loginError('email', ''));
  $('#loginPassword').addEventListener('input', () => loginError('password', ''));

  /* ----- Account menu ----- */
  function renderAccountMenu() {
    const name = displayName();
    $('#amAvatar').textContent = (name || S.user || '?').charAt(0);
    $('#amName').textContent = name ? `Hi, ${name}!` : 'Signed in as';
    $('#amEmail').textContent = S.user;
    const prev = SESSION.logins[1];
    $('#amLast').textContent = prev ? `Previous sign-in: ${loginLine(prev)}` : '';
    $('#amNotify').textContent = `Desktop notifications: ${notifyOn() ? 'On' : 'Off'}`;
    const wall = currentWall();
    $('#amWalls').innerHTML = WALLS.map(
      ([key, label]) => `<button type="button" class="wall-sw ${key === wall ? 'on' : ''}" data-wall="${key}" title="${label}" aria-label="${label} background" aria-pressed="${key === wall}"></button>`
    ).join('');
    $('#account').textContent = (name || S.user || '?').charAt(0);
  }
  $('#account').addEventListener('click', (ev) => {
    ev.stopPropagation();
    if (!S.user) return;
    renderAccountMenu();
    $('#accountMenu').classList.toggle('hidden');
  });
  document.addEventListener('click', (ev) => {
    if (!ev.target.closest('#accountMenu')) $('#accountMenu').classList.add('hidden');
  });
  $('#amWalls').addEventListener('click', (ev) => {
    const btn = ev.target.closest('.wall-sw');
    if (!btn) return;
    try {
      localStorage.setItem(wallKey(), btn.dataset.wall);
    } catch (e) {
      /* storage unavailable */
    }
    applyWall(btn.dataset.wall);
    renderAccountMenu();
  });
  $('#amSetName').addEventListener('click', () => {
    const name = prompt('The name people see when you send email:', displayName());
    if (name === null) return;
    try {
      if (name.trim()) localStorage.setItem(nameKey(), name.trim().slice(0, 80));
      else localStorage.removeItem(nameKey());
    } catch (e) {
      /* storage unavailable */
    }
    renderAccountMenu();
  });
  $('#amSignOut').addEventListener('click', async () => {
    if (composeDirty() && !confirm('Discard the message you are writing and sign out?')) return;
    C.initial = composeSnapshot();
    await api('/api/logout', {}).catch(() => {});
    location.reload();
  });

  $('#menuBtn').addEventListener('click', () => document.body.classList.toggle('nav-collapsed'));
  if (window.innerWidth <= 860) document.body.classList.add('nav-collapsed');

  $('#folders').addEventListener('click', (ev) => {
    const edit = ev.target.closest('[data-fedit]');
    if (edit) return folderAction(edit.dataset.fedit, edit.dataset.path);
    const btn = ev.target.closest('.nav-item');
    if (!btn) return;
    if (window.innerWidth <= 860) document.body.classList.add('nav-collapsed');
    goTo(btn.dataset.path, btn.dataset.filter);
  });

  function runSearch(q) {
    S.q = q;
    S.page = 1;
    S.selected.clear();
    $('#searchClear').classList.toggle('hidden', !q);
    if (S.open) showList();
    renderSidebar();
    guard(loadList());
  }
  $('#searchForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    runSearch($('#searchInput').value.trim());
  });
  $('#searchClear').addEventListener('click', () => {
    $('#searchInput').value = '';
    runSearch('');
  });
  $('#notice').addEventListener('click', (ev) => {
    if (ev.target.closest('[data-action="clearSearch"]')) {
      $('#searchInput').value = '';
      S.scope = '';
      runSearch('');
    } else if (ev.target.closest('[data-action="scope"]')) {
      S.scope = S.scope ? '' : 'all';
      runSearch(S.q);
    }
  });

  $('#tabs').addEventListener('click', (ev) => {
    const btn = ev.target.closest('.tab');
    if (!btn || btn.dataset.tab === S.tab) return;
    S.tab = btn.dataset.tab;
    S.page = 1;
    S.selected.clear();
    renderTabs();
    guard(loadList());
  });

  $('#toolbar').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-action]');
    if (!btn || btn.disabled) return;
    const action = btn.dataset.action;
    const targets = S.open ? S.open.uids || [S.open.uid] : [...S.selected];
    if (action === 'back') showList();
    else if (action === 'refresh') guard(Promise.all([loadList(), loadFolders()]));
    else if (action === 'prevPage' || action === 'nextPage') {
      S.page += action === 'nextPage' ? 1 : -1;
      S.selected.clear();
      guard(loadList());
    } else act(action, targets);
  });
  $('#toolbar').addEventListener('change', (ev) => {
    if (ev.target.id === 'selectAll') {
      if (ev.target.checked) S.items.forEach((m) => S.selected.add(m.uid));
      else S.selected.clear();
      renderList();
    } else if (ev.target.id === 'moveSelect' && ev.target.value && S.open) {
      moveTo(ev.target.value, S.open.uids || [S.open.uid]);
    } else if (ev.target.id === 'tabSelect' && ev.target.value && S.open) {
      const address = (S.open.from[0].address || '').toLowerCase();
      const tab = ev.target.value;
      setTabRule(address, tab);
      const label = (TABS.find(([k]) => k === tab) || [])[1];
      toast(tab === 'auto' ? `Mail from ${address} is sorted automatically again.` : `Mail from ${address} will always show in ${label}.`);
      ev.target.value = '';
      loadList({ quiet: true }).catch(() => {});
    }
  });

  $('#listView').addEventListener('click', (ev) => {
    const row = ev.target.closest('.row');
    if (!row) return;
    const uid = Number(row.dataset.uid);
    const item = S.items.find((m) => m.uid === uid);
    if (!item) return;
    if (ev.target.closest('.cb')) {
      if (S.scope) return;
      if (ev.target.tagName !== 'INPUT') return; // the label click re-fires on the input
      for (const u of (row.dataset.uids || String(uid)).split(',').map(Number)) {
        if (ev.target.checked) S.selected.add(u);
        else S.selected.delete(u);
      }
      row.classList.toggle('selected', ev.target.checked);
      renderToolbar();
      return;
    }
    const star = ev.target.closest('.star');
    if (star) {
      item.flagged = !item.flagged;
      star.classList.toggle('on', item.flagged);
      if (item.folder && item.folder !== S.folder) S.folder = item.folder;
      toggleStar(uid, item.flagged);
      return;
    }
    if (item.folder && item.folder !== S.folder) S.folder = item.folder; // a result from another folder
    if (currentFolder().role === 'drafts') openDraft(uid);
    else openMessage(uid, (row.dataset.uids || '').split(',').map(Number).filter((u) => u && u !== uid));
  });

  $('#readView').addEventListener('click', (ev) => {
    const btn = ev.target.closest('[data-action]');
    const msg = S.open;
    if (!btn || !msg || msg.loading) return;
    const action = btn.dataset.action;
    if (action === 'reply') replyTo(msg, false);
    else if (action === 'replyAll') replyTo(msg, true);
    else if (action === 'forward') forward(msg);
    else if (action === 'star') {
      msg.flagged = !msg.flagged;
      btn.classList.toggle('on', msg.flagged);
      const item = S.items.find((m) => m.uid === msg.uid);
      if (item) item.flagged = msg.flagged;
      toggleStar(msg.uid, msg.flagged);
    } else if (action === 'showImages') {
      const body = $('.r-body', $('#readView'));
      body.innerHTML = '';
      body.appendChild(buildFrame(msg, true));
      btn.closest('.img-banner').remove();
    }
  });

  $('#composeBtn').addEventListener('click', () => openCompose());
  $('#fabCompose').innerHTML = icon('pencil', 24);
  $('#fabCompose').addEventListener('click', () => openCompose());
  $('#composeClose').addEventListener('click', (ev) => {
    ev.stopPropagation();
    closeCompose('save');
  });
  $('#composeMin').addEventListener('click', (ev) => {
    ev.stopPropagation();
    setComposeMode(composeMode() === 'min' ? '' : 'min');
  });
  $('#composeFull').addEventListener('click', (ev) => {
    ev.stopPropagation();
    setComposeMode(composeMode() === 'full' ? '' : 'full');
  });
  $('#composeHead').addEventListener('click', () => setComposeMode(composeMode() === 'min' ? '' : 'min'));
  $('#composeBackdrop').addEventListener('click', () => setComposeMode(''));
  $('#discardBtn').addEventListener('click', () => closeCompose('discard'));
  $('#ccToggle').addEventListener('click', () => {
    $('#ccRow').classList.remove('hidden');
    $('#ccToggle').classList.add('hidden');
    $('#cCc').focus();
  });
  $('#bccToggle').addEventListener('click', () => {
    $('#bccRow').classList.remove('hidden');
    $('#bccToggle').classList.add('hidden');
    $('#cBcc').focus();
  });
  $('#fmtUl').innerHTML = icon('bullets', 17);
  $('#fmtLink').innerHTML = icon('link', 16);
  // mousedown: keep the text selection in the editor when a button is pressed
  $('#formatBar').addEventListener('mousedown', (ev) => ev.preventDefault());
  $('#formatBar').addEventListener('click', (ev) => {
    const btn = ev.target.closest('.fmt');
    if (!btn) return;
    $('#cText').focus();
    const cmd = btn.dataset.cmd;
    if (cmd === 'createLink') {
      let url = prompt('Link address:', 'https://');
      if (!url || !url.trim() || url.trim() === 'https://') return;
      url = url.trim();
      if (!/^(https?:|mailto:)/i.test(url)) url = 'https://' + url;
      if (window.getSelection().isCollapsed) document.execCommand('insertHTML', false, `<a href="${esc(url)}">${esc(url)}</a>`);
      else document.execCommand('createLink', false, url);
    } else {
      document.execCommand(cmd, false, null);
      if (cmd === 'removeFormat') document.execCommand('unlink', false, null);
    }
    refreshFormatBar();
  });
  document.addEventListener('selectionchange', () => {
    if (composeOpen()) refreshFormatBar();
  });
  // Paste as plain text so messages don't pick up stray styles from other pages.
  $('#cText').addEventListener('paste', (ev) => {
    const data = ev.clipboardData || window.clipboardData;
    const picture = [...(data.files || [])].find((f) => /^image\/(png|jpe?g|gif|webp)$/.test(f.type));
    if (picture) {
      ev.preventDefault();
      return insertPicture(picture);
    }
    const text = data.getData('text/plain');
    if (text === undefined) return;
    ev.preventDefault();
    document.execCommand('insertText', false, text);
  });

  $('#attachBtn').addEventListener('click', () => $('#fileInput').click());
  $('#fileInput').addEventListener('change', (ev) => {
    addFiles(ev.target.files);
    ev.target.value = '';
    queueDraft();
  });
  $('#composeFiles').addEventListener('click', (ev) => {
    const carried = ev.target.closest('[data-uncarry]');
    if (carried) C.carried.splice(Number(carried.dataset.uncarry), 1);
    const btn = ev.target.closest('[data-remove]');
    if (btn) C.files.splice(Number(btn.dataset.remove), 1);
    if (!btn && !carried) return;
    renderFiles();
    queueDraft();
  });
  $('#composeForm').addEventListener('submit', (ev) => {
    ev.preventDefault();
    send();
  });
  $('#composeForm').addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) {
      ev.preventDefault();
      send();
    } else if (ev.key === 'Enter' && ev.target.tagName === 'INPUT') {
      ev.preventDefault(); // Enter in To/Subject should not send
    }
  });

  document.addEventListener('keydown', (ev) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName) || ev.target.isContentEditable;
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (ev.key === 'Escape') {
      if (!$('#lightbox').classList.contains('hidden')) $('#lightbox').classList.add('hidden');
      else if (!$('#sigModal').classList.contains('hidden')) $('#sigModal').classList.add('hidden');
      else if (composeOpen() && ev.target.closest('#compose')) closeCompose('save');
      else if (!typing && S.open) showList();
      return;
    }
    if (typing || S.blocked) return;
    if (ev.key === 'c') {
      ev.preventDefault();
      openCompose();
    } else if (ev.key === '/') {
      ev.preventDefault();
      $('#searchInput').focus();
    } else if (ev.key === 'u' && S.open) {
      showList();
    }
  });

  window.addEventListener('beforeunload', (ev) => {
    if (C.pendingSend || (composeDirty() && composeSnapshot() !== C.savedSnap)) ev.preventDefault();
  });

  // Check for new mail every minute while the list is showing.
  setInterval(() => {
    if (S.blocked || document.hidden) return;
    loadFolders(true).catch(() => {});
    if (!S.open && S.page === 1 && !S.selected.size && !S.scope) loadList({ quiet: true, background: true }).catch(() => {});
  }, 60000);

  /* =====================================================================
     Drafts, undo send, signature, contacts, conversations, safety warnings,
     previews, folders, notifications, idle sign-out
     ===================================================================== */
  const store = {
    get(key, fallback) {
      try {
        const v = localStorage.getItem(`mail.${key}.${S.user.toLowerCase()}`);
        return v == null ? fallback : JSON.parse(v);
      } catch (e) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(`mail.${key}.${S.user.toLowerCase()}`, JSON.stringify(value));
      } catch (e) {
        /* storage unavailable */
      }
    },
  };
  const hostOf = (addr) => String(addr || '').split('@')[1] || '';

  /* ----- Drafts ----- */
  const draftStatus = (text) => {
    $('#draftStatus').textContent = text || '';
  };
  function composePayload() {
    return {
      to: $('#cTo').value.trim(),
      cc: $('#cCc').value.trim(),
      bcc: $('#cBcc').value.trim(),
      fromName: displayName(),
      subject: $('#cSubject').value,
      text: editorText(),
      html: editorHtml(),
      inReplyTo: C.inReplyTo,
      references: C.references,
      replyOf: C.replyOf,
      carry: C.carry ? { folder: C.carry.folder, uid: C.carry.uid, keep: C.carried.map((a) => a.index) } : null,
      attachments: C.files.filter((f) => f.contentBase64 !== null).map(({ filename, contentType, contentBase64 }) => ({ filename, contentType, contentBase64 })),
    };
  }
  function saveDraft() {
    if (C.noDrafts) return Promise.resolve();
    if (C.saving) {
      C.saveAgain = true;
      return C.saving;
    }
    const snap = composeSnapshot();
    if (snap === C.savedSnap || (snap === C.initial && !C.draftUid)) return Promise.resolve();
    if (C.files.some((f) => f.contentBase64 === null)) return Promise.resolve(); // still reading a file
    const gen = C.gen;
    const sent = C.files.slice();
    const payload = { ...composePayload(), replaceUid: C.draftUid };
    draftStatus('Saving…');
    C.saving = (async () => {
      try {
        const r = await api('/api/draft', payload);
        if (gen !== C.gen) return;
        if (r.uid) {
          // The saved draft now holds the attachments; no need to upload them again.
          C.draftUid = r.uid;
          C.carry = { folder: r.folder, uid: r.uid };
          C.carried = r.attachments || [];
          C.files = C.files.filter((f) => !sent.includes(f));
          renderFiles();
        } else {
          C.noDrafts = true;
        }
        C.savedSnap = composeSnapshot();
        draftStatus('Draft saved');
      } catch (e) {
        if (gen !== C.gen) return;
        if (e.code === 'no_drafts') C.noDrafts = true;
        draftStatus(e.code === 'login_required' ? '' : 'Draft not saved');
        if (e.code === 'login_required') fail(e);
      } finally {
        C.saving = null;
        if (C.saveAgain && gen === C.gen) {
          C.saveAgain = false;
          saveDraft();
        }
      }
    })();
    return C.saving;
  }
  let draftTimer;
  function queueDraft() {
    clearTimeout(draftTimer);
    if (!composeOpen()) return;
    draftTimer = setTimeout(() => {
      if (composeOpen()) saveDraft();
    }, 3000);
  }
  $('#compose').addEventListener('input', queueDraft);

  async function openDraft(uid) {
    try {
      const folder = S.folder;
      const msg = await api(`/api/message?folder=${encodeURIComponent(folder)}&uid=${uid}`);
      const holder = document.createElement('div');
      if (msg.html) {
        holder.innerHTML = msg.html;
        const only = holder.children.length === 1 && holder.firstElementChild;
        if (only && only.tagName === 'DIV' && /font-family:Arial/.test(only.getAttribute('style') || '')) holder.innerHTML = only.innerHTML;
      }
      // A designed signature saved with this draft keeps its design.
      for (const n of holder.querySelectorAll('[data-sig]')) if (!n.parentElement.closest('[data-sig], blockquote')) sigNodes.add(n);
      openCompose({
        title: 'Draft',
        isDraft: true,
        to: fmtAddrs(msg.to),
        cc: fmtAddrs(msg.cc),
        bcc: fmtAddrs(msg.bcc || []),
        subject: msg.subject,
        text: msg.html ? '' : msg.text,
        bodyNode: msg.html ? holder : null,
        inReplyTo: (msg.references || []).slice(-1)[0] || '',
        references: msg.references || [],
        draftUid: uid,
        carry: { folder, uid },
        carried: msg.attachments.map((a) => ({ index: a.index, filename: a.filename, size: a.size })),
      });
      // Pictures inside the draft: load them back into the message itself.
      for (const img of $('#cText').querySelectorAll('img')) {
        const src = img.getAttribute('src') || '';
        if (!src.startsWith('/api/attachment')) continue;
        try {
          const blob = await (await fetch(src)).blob();
          img.src = await new Promise((res, rej) => {
            const fr = new FileReader();
            fr.onload = () => res(fr.result);
            fr.onerror = rej;
            fr.readAsDataURL(blob);
          });
        } catch (e) {
          img.remove();
        }
      }
      C.initial = composeSnapshot();
      C.savedSnap = C.initial;
    } catch (e) {
      fail(e);
    }
  }

  /* ----- Send, with a few seconds to undo ----- */
  const UNDO_MS = 6000;
  async function flushSend() {
    const p = C.pendingSend;
    if (!p) return;
    clearTimeout(p.timer);
    C.pendingSend = null;
    try {
      const result = await api('/api/send', p.payload);
      const warn = (result.warnings || []).join(' ');
      toast(warn || 'Message sent.', Boolean(warn));
      setTimeout(() => warmSent(true), 2500); // the reply joins its conversation in the list
      loadFolders().catch(() => {});
      if (!S.open) loadList({ quiet: true }).catch(() => {});
    } catch (e) {
      if (p.gen === C.gen && !composeOpen()) {
        $('#compose').classList.remove('hidden');
        $('#sendBtn').disabled = false;
      }
      toast(`Not sent: ${e.message || 'something went wrong'}`, true);
      if (e.code === 'login_required') fail(e);
    }
  }
  function undoSend() {
    const p = C.pendingSend;
    if (!p) return;
    clearTimeout(p.timer);
    C.pendingSend = null;
    if (p.gen === C.gen) {
      $('#compose').classList.remove('hidden');
      $('#sendBtn').disabled = false;
    }
    toast('Sending cancelled.');
  }
  async function send() {
    if (C.pendingSend) return;
    const to = $('#cTo').value.trim();
    const cc = $('#cCc').value.trim();
    const bcc = $('#cBcc').value.trim();
    if (!to && !cc && !bcc) {
      toast('Add at least one recipient.', true);
      $('#cTo').focus();
      return;
    }
    if (C.files.some((f) => f.contentBase64 === null)) {
      toast('Attachments are still loading. Try again in a moment.', true);
      return;
    }
    if (!$('#cSubject').value.trim() && !confirm('Send this message without a subject?')) return;
    clearTimeout(draftTimer);
    $('#sendBtn').disabled = true;
    if (C.saving) await C.saving.catch(() => {});
    const payload = { ...composePayload(), draftUid: C.draftUid };
    $('#compose').classList.add('hidden');
    $('#composeBackdrop').classList.add('hidden');
    C.pendingSend = { payload, gen: C.gen, timer: setTimeout(flushSend, UNDO_MS) };
    toast('Sending…', false, { label: 'Undo', fn: undoSend }, UNDO_MS);
  }

  /* ----- Signature ----- */
  const designedSig = () => store.get('signatureMode', 'text') === 'html' && Boolean(store.get('signatureDesign', ''));
  const signatureHtml = () => String((designedSig() ? store.get('signatureDesign', '') : store.get('signature', '')) || '');
  let sigMode = 'text';
  function showSigMode(mode) {
    sigMode = mode;
    for (const b of document.querySelectorAll('.sig-mode')) b.classList.toggle('on', b.dataset.mode === mode);
    $('#sigTextPane').classList.toggle('hidden', mode !== 'text');
    $('#sigHtmlPane').classList.toggle('hidden', mode !== 'html');
  }
  function previewSig() {
    const holder = document.createElement('div');
    holder.innerHTML = $('#sigCode').value;
    const box = $('#sigPreview');
    box.innerHTML = '';
    cleanSig(holder, box);
    if (!box.innerHTML.trim()) box.innerHTML = '<span class="none">Nothing to show yet.</span>';
  }
  function openSignature() {
    $('#sigEditor').innerHTML = String(store.get('signature', '') || '');
    $('#sigCode').value = String(store.get('signatureDesign', '') || '');
    previewSig();
    showSigMode(store.get('signatureMode', 'text') === 'html' ? 'html' : 'text');
    $('#sigModal').classList.remove('hidden');
    (sigMode === 'html' ? $('#sigCode') : $('#sigEditor')).focus();
  }
  for (const b of document.querySelectorAll('.sig-mode')) b.addEventListener('click', () => showSigMode(b.dataset.mode));
  $('#sigCode').addEventListener('input', previewSig);
  $('#sigCancel').addEventListener('click', () => $('#sigModal').classList.add('hidden'));
  $('#sigSave').addEventListener('click', () => {
    const html = cleanNode($('#sigEditor'), document.createElement('div')).innerHTML;
    store.set('signature', $('#sigEditor').innerText.trim() ? html : '');
    const holder = document.createElement('div');
    holder.innerHTML = $('#sigCode').value;
    const design = cleanSig(holder, document.createElement('div'));
    const has = Boolean(design.innerText.trim() || design.querySelector('img'));
    store.set('signatureDesign', has ? design.innerHTML : '');
    store.set('signatureMode', sigMode === 'html' && has ? 'html' : 'text');
    $('#sigModal').classList.add('hidden');
    toast(signatureHtml() ? 'Signature saved. It is added to new messages.' : 'Signature removed.');
  });
  $('#sigEditor').addEventListener('paste', (ev) => {
    ev.preventDefault();
    document.execCommand('insertText', false, (ev.clipboardData || window.clipboardData).getData('text/plain'));
  });

  /* ----- Suggestions while typing an address ----- */
  let contacts = null;
  async function loadContacts() {
    if (contacts) return contacts;
    try {
      contacts = (await api('/api/contacts')).contacts || [];
    } catch (e) {
      contacts = [];
    }
    return contacts;
  }
  const AC = { input: null, items: [], at: 0 };
  function closeSuggest() {
    $('#acList').classList.add('hidden');
    AC.input = null;
    AC.items = [];
  }
  function showSuggest(input) {
    const token = input.value.slice(input.value.lastIndexOf(',') + 1).trim().toLowerCase();
    if (!token || !contacts) return closeSuggest();
    const already = input.value.toLowerCase();
    AC.items = contacts
      .filter((c) => (c.address.includes(token) || c.name.toLowerCase().includes(token)) && !already.includes(c.address))
      .slice(0, 6);
    if (!AC.items.length) return closeSuggest();
    AC.input = input;
    AC.at = 0;
    const list = $('#acList');
    list.innerHTML = AC.items
      .map(
        (c, i) => `<div class="ac-item ${i === 0 ? 'on' : ''}" data-i="${i}" role="option">
          <span class="avatar sm" style="background:${avatarColor(c.address)}">${esc((c.name || c.address).charAt(0))}</span>
          <span class="ac-text"><b>${esc(c.name || c.address)}</b>${c.name ? `<span>${esc(c.address)}</span>` : ''}</span></div>`
      )
      .join('');
    const box = input.closest('.field').getBoundingClientRect();
    const host = $('#compose').getBoundingClientRect();
    list.style.top = box.bottom - host.top + 'px';
    list.classList.remove('hidden');
  }
  function pickSuggest(i) {
    const c = AC.items[i];
    const input = AC.input;
    if (!c || !input) return;
    const cut = input.value.lastIndexOf(',');
    const head = cut >= 0 ? input.value.slice(0, cut + 1) + ' ' : '';
    input.value = head + fmtAddr(c) + ', ';
    closeSuggest();
    input.focus();
    queueDraft();
  }
  for (const id of ['#cTo', '#cCc', '#cBcc']) {
    const input = $(id);
    input.addEventListener('input', () => showSuggest(input));
    input.addEventListener('blur', () => setTimeout(() => AC.input === input && closeSuggest(), 150));
    input.addEventListener('keydown', (ev) => {
      if (AC.input !== input) return;
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        AC.at = (AC.at + (ev.key === 'ArrowDown' ? 1 : AC.items.length - 1)) % AC.items.length;
        document.querySelectorAll('#acList .ac-item').forEach((el, i) => el.classList.toggle('on', i === AC.at));
      } else if (ev.key === 'Enter' || ev.key === 'Tab') {
        ev.preventDefault();
        ev.stopPropagation();
        pickSuggest(AC.at);
      } else if (ev.key === 'Escape') {
        ev.stopPropagation();
        closeSuggest();
      }
    });
  }
  $('#acList').addEventListener('mousedown', (ev) => {
    const el = ev.target.closest('.ac-item');
    if (!el) return;
    ev.preventDefault();
    pickSuggest(Number(el.dataset.i));
  });

  /* ----- Dropping files and pasting pictures into a message ----- */
  $('#compose').addEventListener('dragover', (ev) => {
    if (ev.dataTransfer && [...ev.dataTransfer.types].includes('Files')) {
      ev.preventDefault();
      $('#compose').classList.add('dropping');
    }
  });
  $('#compose').addEventListener('dragleave', () => $('#compose').classList.remove('dropping'));
  $('#compose').addEventListener('drop', (ev) => {
    $('#compose').classList.remove('dropping');
    if (!ev.dataTransfer || !ev.dataTransfer.files.length) return;
    ev.preventDefault();
    addFiles(ev.dataTransfer.files);
    queueDraft();
  });
  function insertPicture(file) {
    if (file.size > 3 * 1024 * 1024) return toast('Pictures inside a message are limited to 3 MB. Attach it instead.', true);
    const fr = new FileReader();
    fr.onload = () => {
      $('#cText').focus();
      document.execCommand('insertHTML', false, `<img src="${fr.result}" alt="">`);
      queueDraft();
    };
    fr.readAsDataURL(file);
  }

  /* ----- Conversation: other messages in the same thread ----- */
  async function loadThread(msg) {
    if (!msg.messageId) return;
    let items;
    try {
      items = (await api('/api/thread', { folder: S.folder, uid: msg.uid, messageId: msg.messageId, references: msg.references || [] })).items;
    } catch (e) {
      return;
    }
    if (!S.open || S.open.uid !== msg.uid || !items.length) return;
    const card = (m) => `<div class="t-item" data-folder="${esc(m.folder)}" data-uid="${m.uid}">
            <button type="button" class="t-head">
              <span class="avatar sm" style="background:${avatarColor((m.from[0] || {}).address)}">${esc((personName(m.from[0]) || '?').charAt(0))}</span>
              <span class="t-who">${esc(isMe(m.from[0]) ? 'me' : personName(m.from[0]) || '(unknown)')}</span>
              <span class="t-subj">${esc(m.to.length ? 'to ' + m.to.map((a) => (isMe(a) ? 'me' : personName(a))).join(', ') : '')}</span>
              ${m.hasAttachment ? `<span class="clip">${icon('clip', 15)}</span>` : ''}
              <span class="t-date">${esc(listDate(m.date))}</span>
            </button><div class="t-body hidden"></div></div>`;
    const at = new Date(msg.date || 0).getTime();
    const fill = (sel, list) => {
      const box = $(sel);
      if (!box || !list.length) return;
      box.innerHTML = list.map(card).join('');
      box.classList.remove('hidden');
    };
    fill('#readView .r-thread:not(.after)', items.filter((m) => new Date(m.date || 0).getTime() <= at));
    fill('#readView .r-thread.after', items.filter((m) => new Date(m.date || 0).getTime() > at));
    const h1 = $('#readView .reader h1');
    if (h1 && !$('.count', h1)) h1.insertAdjacentHTML('beforeend', ` <span class="count">${items.length + 1}</span>`);
    // Messages that were still unread open by themselves.
    for (const el of document.querySelectorAll('#readView .t-item')) {
      if (el.dataset.folder === S.folder && (msg.fresh || []).includes(Number(el.dataset.uid))) $('.t-head', el).click();
    }
  }
  $('#readView').addEventListener('click', async (ev) => {
    const head = ev.target.closest('.t-head');
    if (!head) return;
    const item = head.parentElement;
    const body = $('.t-body', item);
    if (!body.classList.contains('hidden')) return body.classList.add('hidden');
    body.classList.remove('hidden');
    if (body.dataset.loaded) return;
    body.innerHTML = '<div class="loading">Loading…</div>';
    try {
      const m = await api(`/api/message?folder=${encodeURIComponent(item.dataset.folder)}&uid=${item.dataset.uid}`);
      const atts = m.attachments || [];
      body.innerHTML = `<div class="t-meta">${esc(fmtAddrs(m.from))} · ${esc(fullDate(m.date))}</div><div class="t-frame"></div>${atts.length ? `<div class="chips">${atts.map(attChip).join('')}</div>` : ''}`;
      $('.t-frame', body).appendChild(buildFrame(m, false));
      body.dataset.loaded = '1';
    } catch (e) {
      body.innerHTML = '<div class="loading">Could not load this message.</div>';
    }
  });

  /* ----- Warnings about suspicious messages ----- */
  function senderWarnings(msg) {
    const out = [];
    const from = msg.from[0];
    if (!from || !from.address) return out;
    const addr = from.address.toLowerCase();
    const inName = /[^\s<>"']+@[^\s<>"']+\.[a-z]{2,}/i.exec(from.name || '');
    if (inName && inName[0].toLowerCase() !== addr) {
      out.push(`The sender's name shows the address ${inName[0]}, but this message really comes from ${addr}.`);
    }
    const reply = (msg.replyTo || [])[0];
    if (reply && reply.address && hostOf(reply.address).toLowerCase() !== hostOf(addr)) {
      out.push(`Replies to this message go to a different address: ${reply.address}.`);
    }
    const mine = hostOf(S.user).toLowerCase();
    const name = (from.name || '').trim().toLowerCase();
    if (name && hostOf(addr) !== mine) {
      const colleague = (contacts || []).find((c) => c.name && c.name.trim().toLowerCase() === name && hostOf(c.address) === mine);
      if (colleague || name === displayName().trim().toLowerCase()) {
        out.push(`This sender uses the name of someone at your organization, but the address ${addr} is not one of its addresses.`);
      }
    }
    return out;
  }
  // Shows where each link really leads, and marks links whose text names one
  // site while the link goes to another.
  function checkLinks(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    let odd = 0;
    for (const a of doc.querySelectorAll('a[href]')) {
      const href = a.getAttribute('href') || '';
      if (!/^https?:/i.test(href)) continue;
      a.setAttribute('title', href);
      a.setAttribute('rel', 'noopener noreferrer');
      let real = '';
      try {
        real = new URL(href).hostname.replace(/^www\./, '').toLowerCase();
      } catch (e) {
        continue;
      }
      const shown = /^\s*(?:https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,})(?:[/:?#]\S*)?\s*$/i.exec(a.textContent || '');
      if (!shown) continue;
      const said = shown[1].replace(/^www\./, '').toLowerCase();
      if (said !== real && !real.endsWith('.' + said) && !said.endsWith('.' + real)) {
        odd += 1;
        const note = doc.createElement('span');
        note.setAttribute('style', 'color:#c0392b;font:600 12px Arial,sans-serif;background:#fdecea;padding:1px 5px;border-radius:4px;margin-left:4px');
        note.textContent = `really goes to ${real}`;
        a.after(note);
      }
    }
    const styles = [...doc.head.querySelectorAll('style')].map((s) => s.outerHTML).join('');
    const bodyStyle = doc.body.getAttribute('style') || '';
    const bg = doc.body.getAttribute('bgcolor');
    const wrap = bodyStyle || bg ? `<div style="${esc(bodyStyle)}${bg ? `;background-color:${esc(bg)}` : ''}">${doc.body.innerHTML}</div>` : doc.body.innerHTML;
    return { html: styles + wrap, odd };
  }

  /* ----- Looking at attachments without downloading ----- */
  $('#readView').addEventListener('click', (ev) => {
    const open = ev.target.closest('[data-preview]');
    if (!open) return;
    ev.preventDefault();
    $('#lightImg').src = open.dataset.preview;
    $('#lightName').textContent = open.dataset.name || '';
    $('#lightbox').classList.remove('hidden');
  });
  $('#lightbox').addEventListener('click', (ev) => {
    if (ev.target.id === 'lightImg') return;
    $('#lightbox').classList.add('hidden');
    $('#lightImg').removeAttribute('src');
  });

  /* ----- Folders: new, rename, delete ----- */
  async function folderAction(kind, path) {
    try {
      if (kind === 'new') {
        const name = prompt('Name of the new folder:');
        if (!name || !name.trim()) return;
        await api('/api/folder/create', { name: name.trim() });
        toast(`Folder "${name.trim()}" created.`);
      } else if (kind === 'rename') {
        const f = S.folders.find((x) => x.path === path);
        const name = prompt('New name for this folder:', f ? f.name : '');
        if (!name || !name.trim() || (f && name.trim() === f.name)) return;
        await api('/api/folder/rename', { path, name: name.trim() });
        toast('Folder renamed.');
      } else if (kind === 'delete') {
        const f = S.folders.find((x) => x.path === path);
        const n = f ? f.total : 0;
        if (!confirm(`Delete the folder "${f ? f.name : path}"${n ? ` and the ${n} message${n > 1 ? 's' : ''} in it` : ''}? This cannot be undone.`)) return;
        await api('/api/folder/delete', { path, confirm: true });
        toast('Folder deleted.');
      }
      await loadFolders();
      if (!S.folders.some((f) => f.path === S.folder)) {
        const inbox = S.folders.find((f) => f.role === 'inbox');
        await goTo(inbox ? inbox.path : 'INBOX');
      }
    } catch (e) {
      fail(e);
    }
  }

  /* ----- Sorting a sender into a tab for good ----- */
  const tabRules = () => store.get('tabRules', {}) || {};
  function setTabRule(address, tab) {
    const rules = tabRules();
    if (tab === 'auto') delete rules[address];
    else rules[address] = tab;
    store.set('tabRules', rules);
  }

  /* ----- Desktop notifications for new mail ----- */
  const notifyOn = () => Boolean(store.get('notify', false)) && 'Notification' in window && Notification.permission === 'granted';
  let lastUnseen = null;
  function checkNewMail() {
    const inbox = S.folders.find((f) => f.role === 'inbox');
    if (!inbox) return;
    if (lastUnseen !== null && inbox.unseen > lastUnseen && notifyOn()) {
      const n = inbox.unseen - lastUnseen;
      try {
        const note = new Notification(APP_NAME, { body: `${n} new message${n > 1 ? 's' : ''} in your Inbox`, icon: (document.querySelector('link[rel="icon"]') || {}).href, tag: 'new-mail' });
        note.onclick = () => {
          window.focus();
          note.close();
        };
      } catch (e) {
        /* notifications unavailable */
      }
    }
    lastUnseen = inbox.unseen;
  }
  async function toggleNotify() {
    if (!('Notification' in window)) return toast('This browser does not support notifications.', true);
    if (notifyOn()) {
      store.set('notify', false);
    } else {
      const answer = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
      if (answer !== 'granted') return toast('Notifications are blocked for this site in your browser settings.', true);
      store.set('notify', true);
      toast('You will be notified about new mail while this tab is open.');
    }
    renderAccountMenu();
  }

  /* ----- Session: recent sign-ins, idle sign-out, sign out everywhere ----- */
  const SESSION = { logins: [], idleMinutes: 0 };
  let lastActive = Date.now();
  for (const type of ['mousemove', 'keydown', 'click', 'scroll', 'touchstart']) {
    window.addEventListener(type, () => (lastActive = Date.now()), { passive: true, capture: true });
  }
  const loginLine = (l) =>
    `${new Date(l.t).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} · ${l.agent || 'Browser'}${l.country && l.country !== 'XX' ? ' · ' + l.country : ''}`;
  async function loadSession() {
    try {
      Object.assign(SESSION, await api('/api/session'));
    } catch (e) {
      return;
    }
    const [now, ...before] = SESSION.logins;
    if (!now || !before.length) return;
    const known = before.some((l) => l.agent === now.agent && l.country === now.country);
    let told = '';
    try {
      told = sessionStorage.getItem('mail.newDevice') || '';
    } catch (e) {
      /* ignore */
    }
    if (!known && told !== String(now.t)) {
      try {
        sessionStorage.setItem('mail.newDevice', String(now.t));
      } catch (e) {
        /* ignore */
      }
      $('#deviceNote').innerHTML = `<b>New sign-in:</b> this is the first recent sign-in from ${esc(now.agent)}${now.country ? ' in ' + esc(now.country) : ''}.
        If this was not you, change your mailbox password, then use "Sign out of all devices". <button class="link-btn" id="deviceNoteClose">Dismiss</button>`;
      $('#deviceNote').classList.remove('hidden');
    }
  }
  document.addEventListener('click', (ev) => {
    if (ev.target.id === 'deviceNoteClose') $('#deviceNote').classList.add('hidden');
  });
  setInterval(async () => {
    if (!S.user || !SESSION.idleMinutes || !$('#login').classList.contains('hidden')) return;
    if (Date.now() - lastActive < SESSION.idleMinutes * 60e3) return;
    if (composeOpen() && composeDirty()) await saveDraft().catch(() => {});
    C.initial = composeSnapshot();
    await api('/api/logout', {}).catch(() => {});
    try {
      sessionStorage.setItem('mail.signedOut', 'idle');
    } catch (e) {
      /* ignore */
    }
    location.reload();
  }, 20000);

  $('#amSignature').addEventListener('click', () => {
    $('#accountMenu').classList.add('hidden');
    openSignature();
  });
  $('#amNotify').addEventListener('click', toggleNotify);

  /* ----- Sign-in animation -----
     The logo's mark moves and turns into its place in the mail icon. The start
     position is measured from the pictures, so it lines up with any logo. */
  (function intro() {
    const box = $('.login-intro');
    if (!box) return;
    const [logo, icon, mark] = [$('.intro-logo', box), $('.intro-icon', box), $('.intro-mark', box)];
    const ready = (img) => (img.complete && img.naturalWidth ? Promise.resolve() : new Promise((res) => ((img.onload = res), (img.onerror = res)))).then(() => (img.decode ? img.decode().catch(() => {}) : null));
    Promise.all([logo, icon, mark].map(ready)).then(() => {
      if (!mark.naturalWidth || !logo.naturalWidth || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return box.classList.add('done');
      try {
        // Where the moving part sits inside the icon.
        const n = 96;
        const cv = document.createElement('canvas');
        cv.width = cv.height = n;
        const cx = cv.getContext('2d', { willReadFrequently: true });
        cx.drawImage(mark, 0, 0, n, n);
        const data = cx.getImageData(0, 0, n, n).data;
        let x0 = n, y0 = n, x1 = -1, y1 = -1;
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (data[(y * n + x) * 4 + 3] > 40) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
        if (x1 < 0) throw new Error('empty');
        const size = 54;
        const k = size / n;
        const part = { cx: ((x0 + x1 + 1) / 2) * k, cy: ((y0 + y1 + 1) / 2) * k, w: (x1 - x0 + 1) * k, h: (y1 - y0 + 1) * k };
        // Where the mark sits inside the logo, before it turns.
        const [left, top, width] = box.dataset.box.split(' ').map(Number);
        const turn = Number(box.dataset.turn) || 0;
        const side = Math.abs(turn) % 180 === 90;
        const logoW = (logo.naturalWidth / logo.naturalHeight) * size;
        const startW = (width / 100) * logoW;
        const s = startW / (side ? part.h : part.w);
        const startH = (side ? part.w : part.h) * s;
        box.style.setProperty('--ox', part.cx + 'px');
        box.style.setProperty('--oy', part.cy + 'px');
        box.style.setProperty('--dx', (left / 100) * logoW + startW / 2 - part.cx + 'px');
        box.style.setProperty('--dy', (top / 100) * size + startH / 2 - part.cy + 'px');
        box.style.setProperty('--s', String(s));
        box.style.setProperty('--from', -turn + 'deg');
        requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('play')));
      } catch (e) {
        box.classList.add('done');
      }
    });
  })();

  /* ----- Installing as an app ----- */
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  const installed = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let installPrompt = null;
  const showInstall = () => $('#amInstall').classList.toggle('hidden', installed() || !(installPrompt || isIos));
  window.addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault();
    installPrompt = ev;
    showInstall();
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    showInstall();
    toast(`${APP_NAME} is installed.`);
  });
  $('#amInstall').addEventListener('click', async () => {
    if (!installPrompt) return toast('To install: tap the Share button, then "Add to Home Screen".', false, null, 9000);
    installPrompt.prompt();
    await installPrompt.userChoice.catch(() => {});
    installPrompt = null;
    showInstall();
  });
  showInstall();
  $('#amSignOutAll').addEventListener('click', async () => {
    if (!confirm(`Sign out of ${APP_NAME} on every device and browser, including this one?`)) return;
    C.initial = composeSnapshot();
    await api('/api/logout-all', {}).catch(() => {});
    location.reload();
  });

  /* ---------- Start ---------- */
  (async () => {
    renderToolbar();
    $('#listView').innerHTML = '<div class="loading">Connecting to your mailbox…</div>';
    try {
      // The inbox and the folder list load side by side instead of one after the other.
      if (!S.folders.length) S.folders = [{ path: 'INBOX', name: 'INBOX', role: 'inbox', delimiter: '/', total: 0, unseen: 0 }];
      S.folder = 'INBOX';
      const list = loadList();
      const folders = loadFolders(false, null, true).then(() => {
        renderToolbar();
        loadSession();
      });
      list.catch(() => {});
      folders.catch(() => {});
      await Promise.all([list, folders]);
      warmTabs();
      await loadFolders().catch(() => {}); // the counts
      loadContacts();
      warmSent();
    } catch (e) {
      fail(e);
    }
  })();
})();
