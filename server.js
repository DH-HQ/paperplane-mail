// Paperplane Mail - open-source webmail for any IMAP/SMTP mailbox.
// SPDX-License-Identifier: AGPL-3.0-or-later

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const fs = require('fs');

const crypto = require('crypto');
const express = require('express');
const { ImapFlow } = require('imapflow');
const nodemailer = require('nodemailer');
const MailComposer = require('nodemailer/lib/mail-composer');
const { simpleParser } = require('mailparser');

const env = process.env;
const bool = (v, fallback) => (v === undefined || v === '' ? fallback : /^(1|true|yes)$/i.test(v));

// The mail server everybody signs in to (set in .env).
function mailServer(raw) {
  const sv = {
    imapHost: String(raw.imapHost || '').trim(),
    imapPort: Number(raw.imapPort || 993),
    smtpHost: String(raw.smtpHost || '').trim(),
    smtpPort: Number(raw.smtpPort || 465),
  };
  sv.imapSecure = bool(raw.imapSecure === undefined ? undefined : String(raw.imapSecure), sv.imapPort === 993);
  sv.smtpSecure = bool(raw.smtpSecure === undefined ? undefined : String(raw.smtpSecure), sv.smtpPort === 465);
  return sv.imapHost && sv.smtpHost ? sv : null;
}
const cfg = {
  server: mailServer({
    imapHost: env.IMAP_HOST,
    imapPort: env.IMAP_PORT,
    imapSecure: env.IMAP_SECURE,
    smtpHost: env.SMTP_HOST,
    smtpPort: env.SMTP_PORT,
    smtpSecure: env.SMTP_SECURE,
  }),
  domainServers: {},
};
// Optional servers.json: a different mail server per email domain, for
// organizations whose domains live at different providers.
//   { "example.com": { "imapHost": "imap.example.com", "smtpHost": "smtp.example.com" } }
try {
  const raw = JSON.parse(fs.readFileSync(path.join(__dirname, 'servers.json'), 'utf8'));
  for (const [domain, v] of Object.entries(raw)) {
    const sv = mailServer(v || {});
    if (sv) cfg.domainServers[domain.trim().toLowerCase().replace(/^@/, '')] = sv;
    else console.warn(`servers.json: "${domain}" needs imapHost and smtpHost; ignored.`);
  }
} catch (e) {
  if (e.code !== 'ENOENT') console.warn('servers.json could not be read: ' + e.message);
}
const serverFor = (email) => cfg.domainServers[String(email).split('@')[1]] || cfg.server;
if (!cfg.server && !Object.keys(cfg.domainServers).length) {
  console.error('No mail server is configured. Copy .env.example to .env and set IMAP_HOST and SMTP_HOST.');
  process.exit(1);
}

// How the app introduces itself. Every organization can use its own name, logo and colour.
// Accepts d12127 or "#d12127" (in .env an unquoted # starts a comment).
const hex = (v) => {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(v || '').trim());
  return m ? '#' + m[1].toLowerCase() : '';
};
const brandFile = (v) => {
  if (!v) return '';
  const file = path.resolve(__dirname, v);
  return /\.(png|svg|jpe?g|webp|ico)$/i.test(file) && fs.existsSync(file) ? file : '';
};
const brand = {
  appName: (env.APP_NAME || 'Paperplane Mail').trim().slice(0, 60),
  logoFile: brandFile(env.LOGO_FILE),
  faviconFile: brandFile(env.FAVICON_FILE),
  accent: hex(env.ACCENT_COLOR),
  loginHint: (env.LOGIN_HINT || 'Use your email address and its usual password.').trim().slice(0, 200),
  // The installed app: name under its icon, and the icon (a square PNG, 512 px or larger).
  shortName: (env.APP_SHORT_NAME || 'Mail').trim().slice(0, 12),
  iconFile: brandFile(env.APP_ICON_FILE),
  // Sign-in animation: the logo is shown, then its mark moves, turns and becomes
  // part of the tab icon, and the rest of the icon is drawn in. The mark file
  // is that part of the icon alone, on the icon's own canvas. The box says where
  // the mark sits in the logo, as "left top width" in percent of the logo's
  // width (left, width) and height (top).
  introMarkFile: brandFile(env.LOGIN_INTRO_MARK_FILE),
  introBox: String(env.LOGIN_INTRO_MARK_BOX || '').trim().split(/[\s,]+/).map(Number),
  introTurn: Number(env.LOGIN_INTRO_TURN === undefined ? 90 : env.LOGIN_INTRO_TURN) || 0,
};
if (brand.introBox.length !== 3 || brand.introBox.some((n) => !(n >= 0 && n <= 100))) brand.introBox = null;
const introOn = Boolean(brand.logoFile && brand.introMarkFile && brand.introBox);
// Next to the logo: the app name, or just "Mail" when the logo already carries the name.
brand.logoText = (env.LOGO_TEXT === undefined ? (brand.logoFile ? 'Mail' : brand.appName) : env.LOGO_TEXT).trim().slice(0, 60);

// Online mode: set PUBLIC_HOST (e.g. mail.example.com).
cfg.publicHost = (env.PUBLIC_HOST || '').trim().toLowerCase();
cfg.bindHost = env.BIND_HOST || '127.0.0.1';
// Optional: only let addresses on these domains sign in (comma separated).
cfg.allowedDomains = (env.ALLOWED_DOMAINS || '')
  .split(',')
  .map((s) => s.trim().toLowerCase().replace(/^@/, ''))
  .filter(Boolean);
const online = Boolean(cfg.publicHost);
const isLocal = (host) => /^(localhost|127\.0\.0\.1)$/.test(host);
// Without ALLOWED_DOMAINS, the domains of servers.json are the ones that may
// sign in when there is no general mail server to fall back on.
if (!cfg.allowedDomains.length && !cfg.server) cfg.allowedDomains = Object.keys(cfg.domainServers);

/* ---------- Sessions ---------- */
// Each person signs in with their own email address and password. The mail
// server checks them. The session is kept in an encrypted, HttpOnly cookie, so
// nobody's password is stored on this server's disk.

function loadSecret() {
  if (env.SESSION_SECRET) return env.SESSION_SECRET;
  const file = path.join(__dirname, '.session-secret');
  try {
    const saved = fs.readFileSync(file, 'utf8').trim();
    if (saved.length >= 32) return saved;
  } catch (e) {
    /* not created yet */
  }
  const fresh = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(file, fresh, { mode: 0o600 });
  return fresh;
}
const sessionKey = crypto.createHash('sha256').update(loadSecret()).digest();
const SESSION_DAYS = 14;
// The __Host- prefix makes browsers refuse this cookie unless it is Secure and
// set by this exact address, so no other site on the domain can plant one.
const COOKIE = cfg.publicHost ? '__Host-mail_session' : 'mail_session';

// Signing out cancels that session for good, even if someone copied the cookie.
const revokedFile = path.join(__dirname, '.revoked-sessions.json');
let revoked = new Map(); // session id -> expiry time
try {
  revoked = new Map(Object.entries(JSON.parse(fs.readFileSync(revokedFile, 'utf8'))));
} catch (e) {
  /* none yet */
}
function revokeSession(session) {
  if (!session || !session.id) return;
  const now = Date.now();
  for (const [id, exp] of revoked) if (exp < now) revoked.delete(id);
  revoked.set(session.id, session.exp);
  try {
    fs.writeFileSync(revokedFile, JSON.stringify(Object.fromEntries(revoked)), { mode: 0o600 });
  } catch (e) {
    console.error('[error] could not save the sign-out list -', e.message);
  }
}

// Small per-person records kept on this server: recent sign-ins (time, country,
// browser) and the "sign out of all devices" time. Keyed by a keyed hash of the
// address, so the file holds no email addresses and no passwords.
const userStateFile = path.join(__dirname, '.user-state.json');
let userState = {};
try {
  userState = JSON.parse(fs.readFileSync(userStateFile, 'utf8')) || {};
} catch (e) {
  /* none yet */
}
const userKey = (email) => crypto.createHmac('sha256', sessionKey).update(String(email).toLowerCase()).digest('hex').slice(0, 32);
function stateFor(email) {
  const k = userKey(email);
  if (!userState[k]) userState[k] = { cutoff: 0, logins: [] };
  return userState[k];
}
function saveUserState() {
  try {
    fs.writeFileSync(userStateFile, JSON.stringify(userState), { mode: 0o600 });
  } catch (e) {
    console.error('[error] could not save sign-in records -', e.message);
  }
}
function shortAgent(ua) {
  ua = String(ua || '');
  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Firefox\//.test(ua) ? 'Firefox' : /Chrome\//.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  const os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac OS X/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : '';
  return os ? `${browser} on ${os}` : browser;
}

// Without "Stay signed in", a session ends after this many idle minutes.
const IDLE_MINUTES = 30;
function sealSession(account) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', sessionKey, iv);
  const keep = Boolean(account.keep);
  const body = JSON.stringify({
    u: account.user,
    p: account.pass,
    id: account.id || crypto.randomBytes(12).toString('base64url'),
    iat: account.iat || Date.now(),
    keep,
    exp: Date.now() + (keep ? SESSION_DAYS * 864e5 : IDLE_MINUTES * 60e3),
  });
  const data = Buffer.concat([cipher.update(body, 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64url');
}
function openSession(token) {
  try {
    const buf = Buffer.from(String(token || ''), 'base64url');
    if (buf.length < 30) return null;
    const decipher = crypto.createDecipheriv('aes-256-gcm', sessionKey, buf.subarray(0, 12));
    decipher.setAuthTag(buf.subarray(12, 28));
    const body = JSON.parse(Buffer.concat([decipher.update(buf.subarray(28)), decipher.final()]).toString('utf8'));
    if (!body.u || !body.p || !body.id || !(body.exp > Date.now()) || revoked.has(body.id)) return null;
    const st = userState[userKey(body.u)];
    if (st && st.cutoff > (body.iat || 0)) return null; // signed out of all devices
    return { user: body.u, pass: body.p, id: body.id, exp: body.exp, iat: body.iat || 0, keep: Boolean(body.keep) };
  } catch (e) {
    return null;
  }
}
function readCookie(req, name) {
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=');
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return '';
}
function setCookie(req, res, value, maxAgeSeconds) {
  const secure = online || req.headers['x-forwarded-proto'] === 'https';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict${maxAgeSeconds == null ? '' : `; Max-Age=${maxAgeSeconds}`}${secure ? '; Secure' : ''}`
  );
}

// Slow down password guessing: 5 wrong tries locks out that visitor, and 10
// wrong tries locks that email address, for 15 minutes.
const failures = new Map();
const clientIp = (req) => String(req.headers['cf-connecting-ip'] || req.ip || 'unknown');
function lockedOut(key, limit) {
  const f = failures.get(key);
  if (f && f.until < Date.now()) failures.delete(key);
  return Boolean(f && f.until >= Date.now() && f.count >= limit);
}
function noteFailure(key) {
  const f = failures.get(key) || { count: 0, until: 0 };
  f.count += 1;
  f.until = Date.now() + 15 * 60 * 1000;
  failures.set(key, f);
  if (failures.size > 5000) failures.clear();
}

const PAGE_SIZE = 50;

/* ---------- IMAP connections (one per signed-in person) ---------- */

// Each person gets two connections: "main" serves what they are looking at
// (the list, the open message), "aux" does background work (folder counts,
// conversations, contacts, preloading) so the screen never waits behind it.
const pool = new Map(); // email -> { clients, connecting, pass, lastUsed, folders, contacts, tabs }

function newImap(account) {
  const sv = serverFor(account.user);
  return new ImapFlow({
    host: sv.imapHost,
    port: sv.imapPort,
    secure: sv.imapSecure,
    // On a plain port (143) insist on upgrading to an encrypted connection
    // before signing in, unless the server is on this machine (testing).
    doSTARTTLS: sv.imapSecure ? undefined : bool(env.IMAP_REQUIRE_TLS, !isLocal(sv.imapHost)) || undefined,
    auth: { user: account.user, pass: account.pass },
    logger: false,
  });
}

function closeEntry(key) {
  const e = pool.get(key);
  pool.delete(key);
  if (!e) return;
  for (const c of Object.values(e.clients)) if (c) c.logout().catch(() => {});
  dropParsed(key);
}

function entryFor(account) {
  const key = account.user.toLowerCase();
  let e = pool.get(key);
  if (e && e.pass !== account.pass) {
    closeEntry(key);
    e = null;
  }
  if (!e) {
    e = { clients: { main: null, aux: null }, connecting: { main: null, aux: null }, pass: account.pass, lastUsed: 0, folders: [], contacts: null, tabs: null };
    pool.set(key, e);
  }
  e.lastUsed = Date.now();
  return e;
}

function adopt(e, lane, c) {
  e.clients[lane] = c;
  c.on('close', () => {
    if (e.clients[lane] === c) e.clients[lane] = null;
  });
}

async function getClient(account, lane = 'main') {
  const e = entryFor(account);
  if (e.clients[lane] && e.clients[lane].usable) return e.clients[lane];
  if (!e.connecting[lane]) {
    e.connecting[lane] = (async () => {
      const c = newImap(account);
      c.on('error', () => {});
      await c.connect();
      adopt(e, lane, c);
      return c;
    })().finally(() => {
      e.connecting[lane] = null;
    });
  }
  try {
    return await e.connecting[lane];
  } catch (err) {
    // If the mail server refuses a second connection, share the first.
    if (lane !== 'main') return getClient(account, 'main');
    throw err;
  }
}

// Close connections nobody has used for 10 minutes.
setInterval(() => {
  for (const [key, e] of pool) {
    if (Date.now() - e.lastUsed > 10 * 60 * 1000) closeEntry(key);
  }
}, 60 * 1000).unref();

async function withBox(account, box, fn, lane = 'main') {
  const c = await getClient(account, lane);
  const lock = await c.getMailboxLock(box);
  try {
    return await fn(c);
  } finally {
    lock.release();
  }
}

// Messages that were just read stay in memory for a few minutes, so opening
// one again, or showing its pictures and attachments, needs no second download.
// Nothing is written to disk.
const parsedCache = new Map(); // "user|folder|uid" -> { parsed, size, at }
let parsedBytes = 0;
const PARSED_MAX = 48 * 1048576;
const PARSED_ONE = 12 * 1048576;
const PARSED_TTL = 10 * 60 * 1000;
const parsedKey = (account, box, uid) => `${account.user.toLowerCase()}|${box}|${uid}`;
function parsedDrop(key) {
  const v = parsedCache.get(key);
  if (!v) return;
  parsedCache.delete(key);
  parsedBytes -= v.size;
}
function parsedGet(key) {
  const v = parsedCache.get(key);
  if (!v) return null;
  if (Date.now() - v.at > PARSED_TTL) {
    parsedDrop(key);
    return null;
  }
  parsedCache.delete(key);
  parsedCache.set(key, v); // most recently used last
  return v.parsed;
}
function parsedPut(key, parsed, size) {
  if (size > PARSED_ONE) return;
  parsedDrop(key);
  parsedCache.set(key, { parsed, size, at: Date.now() });
  parsedBytes += size;
  for (const k of parsedCache.keys()) {
    if (parsedBytes <= PARSED_MAX) break;
    parsedDrop(k);
  }
}
function dropParsed(user) {
  for (const k of [...parsedCache.keys()]) if (k.startsWith(user + '|')) parsedDrop(k);
}
setInterval(() => {
  for (const [k, v] of parsedCache) if (Date.now() - v.at > PARSED_TTL) parsedDrop(k);
}, 60 * 1000).unref();

/* ---------- Folders ---------- */

const SPECIAL = {
  '\\Inbox': 'inbox',
  '\\Sent': 'sent',
  '\\Drafts': 'drafts',
  '\\Trash': 'trash',
  '\\Junk': 'junk',
  '\\Archive': 'archive',
};
const ROLE_ORDER = ['inbox', 'sent', 'drafts', 'archive', 'junk', 'trash'];

function folderRole(f) {
  if (f.path.toUpperCase() === 'INBOX') return 'inbox';
  if (f.specialUse && SPECIAL[f.specialUse]) return SPECIAL[f.specialUse];
  const n = f.name.toLowerCase();
  if (/^sent( items| mail| messages)?$/.test(n)) return 'sent';
  if (/^drafts?$/.test(n)) return 'drafts';
  if (/^(trash|deleted( items| messages)?|bin)$/.test(n)) return 'trash';
  if (/^(junk|spam|junk e-?mail)$/.test(n)) return 'junk';
  if (/^archives?$/.test(n)) return 'archive';
  return null;
}

// opts.quick: names only, in one round trip, with the last known counts.
// opts.only:  recount just these folders (after a move or delete).
// Otherwise:  everything, counted afresh.
async function listFolders(account, opts = {}) {
  const e = entryFor(account);
  const c = await getClient(account, 'aux');
  const count = async (p) => {
    try {
      return await c.status(p, { messages: true, unseen: true });
    } catch (err) {
      return {}; // some folders can't be queried; show them without counts
    }
  };
  const fresh = e.folders.length && Date.now() - (e.foldersAt || 0) < 10 * 60 * 1000;
  if (opts.only && opts.only.length && fresh && opts.only.every((p) => e.folders.some((f) => f.path === p))) {
    const out = e.folders.map((f) => ({ ...f }));
    for (const f of out) {
      if (!opts.only.includes(f.path)) continue;
      const st = await count(f.path);
      f.total = st.messages || 0;
      f.unseen = st.unseen || 0;
    }
    entryFor(account).folders = out;
    return out;
  }
  let list;
  if (opts.quick) list = await c.list();
  else {
    try {
      list = await c.list({ statusQuery: { messages: true, unseen: true } }); // all counts in one go
    } catch (err) {
      list = await c.list();
    }
  }
  const known = new Map(e.folders.map((f) => [f.path, f]));
  const out = [];
  const taken = new Set();
  for (const f of list) {
    if (f.flags && f.flags.has('\\Noselect')) continue;
    let role = folderRole(f);
    if (role && taken.has(role)) role = null;
    if (role) taken.add(role);
    let st = f.status || null;
    if (!st && opts.quick) {
      const k = known.get(f.path);
      st = k ? { messages: k.total, unseen: k.unseen } : {};
    }
    if (!st) st = await count(f.path);
    out.push({ path: f.path, name: f.name, role, delimiter: f.delimiter || '/', total: st.messages || 0, unseen: st.unseen || 0 });
  }
  out.sort((a, b) => {
    const ra = a.role ? ROLE_ORDER.indexOf(a.role) : 99;
    const rb = b.role ? ROLE_ORDER.indexOf(b.role) : 99;
    return ra - rb || a.path.localeCompare(b.path);
  });
  const entry = entryFor(account);
  entry.folders = out;
  if (!opts.quick) entry.foldersAt = Date.now();
  return out;
}

async function roleFolder(account, role) {
  const e = entryFor(account);
  if (!e.folders.length) await listFolders(account);
  const f = entryFor(account).folders.find((x) => x.role === role);
  return f ? f.path : null;
}

/* ---------- Message helpers ---------- */

const addrs = (list) => (list || []).map((a) => ({ name: a.name || '', address: a.address || '' }));

function hasAttachment(node) {
  if (!node) return false;
  if (node.disposition === 'attachment') return true;
  if (node.dispositionParameters && node.dispositionParameters.filename && node.disposition !== 'inline') return true;
  return (node.childNodes || []).some(hasAttachment);
}

function summary(m) {
  const e = m.envelope || {};
  const flags = m.flags || new Set();
  return {
    uid: m.uid,
    subject: e.subject || '',
    from: addrs(e.from),
    to: addrs(e.to),
    date: e.date || m.internalDate || null,
    seen: flags.has('\\Seen'),
    flagged: flags.has('\\Flagged'),
    answered: flags.has('\\Answered'),
    hasAttachment: hasAttachment(m.bodyStructure),
    thread: threadOf(m),
  };
}

/* ---------- Inbox tabs ---------- */
// Messages are sorted into tabs by who sent them and whether they come from a
// mailing list. The mail server does the sorting through search, so nothing
// is stored and paging works as usual.
const SOCIAL_SENDERS = [
  'facebookmail.com', 'linkedin.com', 'twitter.com', '@x.com', 'instagram.com', 'pinterest.com', 'tiktok.com',
  'youtube.com', 'redditmail.com', 'quora.com', 'snapchat.com', 'discord.com', 'medium.com', 'whatsapp.com',
];
const UPDATE_SENDERS = [
  'noreply', 'no-reply', 'no_reply', 'donotreply', 'do-not-reply', 'notification', 'notify@', 'alerts@',
  'mailer-daemon', 'postmaster@',
];
const fromAny = (list) => list.map((s) => ({ from: s }));
const LIST_MAIL = { header: { 'list-unsubscribe': true } };
const TAB_QUERY = {
  primary: () => ({ not: { or: [...fromAny(SOCIAL_SENDERS), LIST_MAIL, ...fromAny(UPDATE_SENDERS)] } }),
  promotions: () => ({ ...LIST_MAIL, not: { or: fromAny(SOCIAL_SENDERS) } }),
  social: () => ({ or: fromAny(SOCIAL_SENDERS) }),
  updates: () => ({ or: fromAny(UPDATE_SENDERS), not: { or: [...fromAny(SOCIAL_SENDERS), LIST_MAIL] } }),
};
// A person can pin a sender to a tab ("always show mail from X in Promotions").
// Those rules live in their browser and arrive with each request.
function cleanTabRules(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [addr, tab] of Object.entries(raw).slice(0, 200)) {
    const a = String(addr).trim().toLowerCase();
    if (a.length <= 254 && /^[^\s@"']+@[^\s@"']+$/.test(a) && TAB_QUERY[tab]) out[a] = tab;
  }
  return out;
}
function tabQuery(name, rules) {
  let q = TAB_QUERY[name]();
  const mine = [];
  const others = [];
  for (const [addr, tab] of Object.entries(rules)) (tab === name ? mine : others).push({ from: addr });
  if (others.length) q.not = { or: [...(q.not ? q.not.or : []), ...others] };
  if (q.not && q.not.or.length === 1) q.not = q.not.or[0];
  if (mine.length) q = { or: [...mine, q] };
  return q;
}

// Search box words such as from:anna has:attachment before:2026-01-31
function parseSearch(q) {
  const query = {};
  const words = [];
  for (const token of String(q).match(/[a-z]+:"[^"]*"|\S+/gi) || []) {
    const m = /^(from|to|subject|has|is|before|after):(.+)$/i.exec(token);
    const val = m ? m[2].replace(/^"|"$/g, '').trim() : '';
    const key = m ? m[1].toLowerCase() : '';
    const day = /^\d{4}-\d{1,2}-\d{1,2}$/.test(val) ? new Date(val + 'T00:00:00') : null;
    if (!m || !val) words.push(token);
    else if (key === 'from' || key === 'to' || key === 'subject') query[key] = val;
    else if (key === 'has' && /^attach/i.test(val)) query.header = { 'content-type': 'multipart/mixed' };
    else if (key === 'is' && /^unread$/i.test(val)) query.seen = false;
    else if (key === 'is' && /^read$/i.test(val)) query.seen = true;
    else if (key === 'is' && /^starred$/i.test(val)) query.flagged = true;
    else if (key === 'before' && day && !isNaN(day)) query.before = day;
    else if (key === 'after' && day && !isNaN(day)) query.since = day;
    else words.push(token);
  }
  if (words.length) query.text = words.join(' ');
  return query;
}

async function searchUids(c, query) {
  const found = await c.search(query, { uid: true });
  if (!Array.isArray(found)) throw new Error('Search is not available for this query.');
  return found;
}

const LIST_FIELDS = { uid: true, envelope: true, flags: true, bodyStructure: true, internalDate: true, headers: ['references'] };
// The conversation a message belongs to: the first message of its reply chain.
function threadOf(m) {
  const e = m.envelope || {};
  const refs = m.headers ? String(m.headers).replace(/^references:/i, '').match(/<[^<>\s]+>/g) : null;
  return (refs && refs[0]) || e.inReplyTo || e.messageId || '';
}

function uidList(input) {
  const list = (Array.isArray(input) ? input : [input]).map(Number).filter((n) => Number.isInteger(n) && n > 0);
  if (!list.length) throw httpError(400, 'No messages selected.');
  return list.join(',');
}

function httpError(status, message, code) {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  return e;
}

// Plain-text version of an HTML-only email, used when quoting it in a reply.
function htmlToText(html) {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return html
    .replace(/<(style|script|head|title)\b[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|h[1-6]|li|tr|table|blockquote)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (m, name) => entities[name.toLowerCase()] || m)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

async function fetchParsed(c, uid, account) {
  const key = account ? parsedKey(account, c.mailbox.path, uid) : null;
  const cached = key && parsedGet(key);
  if (cached) {
    const m = await c.fetchOne(String(uid), { uid: true, flags: true }, { uid: true });
    if (m) return { m, parsed: cached };
    parsedDrop(key);
    throw httpError(404, 'That message no longer exists.');
  }
  const m = await c.fetchOne(String(uid), { uid: true, source: true, flags: true }, { uid: true });
  if (!m || !m.source) throw httpError(404, 'That message no longer exists.');
  const parsed = await simpleParser(m.source);
  if (key) parsedPut(key, parsed, m.source.length);
  return { m, parsed };
}

// Which Inbox messages belong to which tab. Working this out needs several
// slow searches, so the answer is remembered per person and only topped up
// when mail arrives or leaves.
async function tabSets(account, c, rules, wantTab) {
  const e = entryFor(account);
  const names = Object.keys(TAB_QUERY);
  const rulesKey = JSON.stringify(rules);
  const validity = String(c.mailbox.uidValidity);
  const t = e.tabs;
  if (t && t.validity === validity && t.rulesKey === rulesKey && Date.now() - t.at < 30 * 60 * 1000) {
    if (t.exists !== c.mailbox.exists || t.uidNext !== c.mailbox.uidNext) {
      const all = await searchUids(c, { all: true });
      const live = new Set(all);
      const arrived = all.some((u) => u >= t.next);
      for (const n of names) {
        let add = [];
        if (arrived) add = (await searchUids(c, { uid: `${t.next}:*`, ...tabQuery(n, rules) })).filter((u) => u >= t.next);
        t.sets[n] = t.sets[n].filter((u) => live.has(u)).concat(add);
      }
      t.next = all.reduce((m, u) => Math.max(m, u), t.next - 1) + 1;
      t.exists = c.mailbox.exists;
      t.uidNext = c.mailbox.uidNext;
    }
    return t.sets;
  }
  // First time: the tab on screen is searched on this connection while the
  // other three are searched on the second one, at the same time.
  const others = names.filter((n) => n !== wantTab);
  const searchOthers = async (cc) => {
    const o = {};
    for (const n of others) o[n] = await searchUids(cc, tabQuery(n, rules));
    return o;
  };
  const exists = c.mailbox.exists;
  const uidNext = c.mailbox.uidNext;
  const aux = await getClient(account, 'aux');
  let mine;
  let rest;
  if (aux === c) {
    mine = await searchUids(c, tabQuery(wantTab, rules));
    rest = await searchOthers(c);
  } else {
    [mine, rest] = await Promise.all([
      searchUids(c, tabQuery(wantTab, rules)),
      (async () => {
        const lock = await aux.getMailboxLock(c.mailbox.path);
        try {
          return await searchOthers(aux);
        } finally {
          lock.release();
        }
      })(),
    ]);
  }
  const sets = { ...rest, [wantTab]: mine };
  let next = 1;
  for (const n of names) for (const u of sets[n]) if (u >= next) next = u + 1;
  e.tabs = { validity, rulesKey, sets, next, exists, uidNext, at: Date.now() };
  return sets;
}

/* ---------- Web server ---------- */

const app = express();
app.disable('x-powered-by');

if (online) app.set('trust proxy', true);

// Only answer requests addressed to this computer or to the configured public address.
const allowedHosts = new Set(['localhost', '127.0.0.1', '[::1]']);
if (online) allowedHosts.add(cfg.publicHost);
app.use((req, res, next) => {
  const host = (req.headers.host || '').replace(/:\d+$/, '').toLowerCase();
  if (!allowedHosts.has(host)) return res.status(403).send('Forbidden');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https: http:; " +
      "font-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
  );
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
  if (online) res.setHeader('Strict-Transport-Security', 'max-age=15552000');
  next();
});

// Requests are kept small until the person is signed in; only sending mail
// (checked for sign-in first, further down) may carry attachments.
const smallJson = express.json({ limit: '64kb' });
const bigJson = express.json({ limit: '40mb' });
app.use((req, res, next) => (req.path === '/api/send' || req.path === '/api/draft' ? next() : smallJson(req, res, next)));
/* ---------- The page, with this organization's name, logo and colour ---------- */
const escapeHtml = (v) => String(v).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const mix = (color, other, share) => {
  const n = (c, i) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(n(color, i) * (1 - share) + n(other, i) * share).toString(16).padStart(2, '0')).join('');
};
const publicDir = path.join(__dirname, 'public');
// Scripts and styles are addressed with a fingerprint of their content, so
// browsers can keep them for good and still pick up every new version.
const assetVersion = crypto
  .createHash('sha256')
  .update(['app.js', 'style.css'].map((f) => fs.readFileSync(path.join(publicDir, f))).join(''))
  .update(JSON.stringify(brand))
  .digest('hex')
  .slice(0, 10);
const page = fs
  .readFileSync(path.join(publicDir, 'index.html'), 'utf8')
  .replace(/\{\{(\w+)\}\}/g, (whole, key) => {
    const values = {
      APP_NAME: escapeHtml(brand.appName),
      LOGO_TEXT: escapeHtml(brand.logoText),
      LOGIN_HINT: escapeHtml(brand.loginHint),
      LOGO_URL: brand.logoFile ? 'brand/logo' : 'logo.svg',
      LOGIN_LOGO: introOn
        ? `<div class="login-intro" role="img" aria-label="${escapeHtml(brand.appName)}" data-box="${brand.introBox.join(' ')}" data-turn="${Math.max(-360, Math.min(360, brand.introTurn))}">` +
          `<img src="brand/logo?v=${assetVersion}" alt="" class="intro-logo">` +
          `<img src="${brand.faviconFile ? 'brand/favicon' : 'favicon.svg'}?v=${assetVersion}" alt="" class="intro-icon">` +
          `<img src="brand/intro-mark?v=${assetVersion}" alt="" class="intro-mark">` +
          `<span class="intro-text">${escapeHtml(brand.logoText)}</span></div>`
        : `<img src="${brand.logoFile ? 'brand/logo' : 'logo.svg'}?v=${assetVersion}" alt="${escapeHtml(brand.appName)}" class="login-logo">`,
      TOUCH_ICON_URL: brand.iconFile ? 'brand/icon' : 'icons/icon-192.png',
      THEME_COLOR: brand.accent || '#2457d6',
      FAVICON_URL: brand.faviconFile ? 'brand/favicon' : 'favicon.svg',
      V: assetVersion,
      ACCENT_STYLE: brand.accent
        ? `<style>:root{--accent:${brand.accent};--accent-ink:${mix(brand.accent, '#000000', 0.32)};--accent-soft:${mix(brand.accent, '#ffffff', 0.87)}}</style>`
        : '',
    };
    return key in values ? values[key] : whole;
  });
app.get(['/', '/index.html'], (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  res.type('html').send(page);
});
app.get('/brand/logo', (req, res) => (brand.logoFile ? res.sendFile(brand.logoFile, { maxAge: '7d' }) : res.redirect('/logo.svg')));
app.get('/brand/intro-mark', (req, res) => (brand.introMarkFile ? res.sendFile(brand.introMarkFile, { maxAge: '7d' }) : res.status(404).end()));
app.get('/brand/icon', (req, res) => (brand.iconFile ? res.sendFile(brand.iconFile, { maxAge: '7d' }) : res.redirect('/icons/icon-512.png')));

// Lets phones and computers install the app (home screen icon, own window).
app.get('/manifest.webmanifest', (req, res) => {
  const own = brand.iconFile ? [{ src: 'brand/icon?v=' + assetVersion, sizes: '512x512', type: 'image/png', purpose: 'any' }] : null;
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  res.type('application/manifest+json').send(
    JSON.stringify({
      name: brand.appName,
      short_name: brand.shortName,
      description: 'Email for your organization',
      id: '/',
      start_url: '/',
      scope: '/',
      display: 'standalone',
      background_color: '#f6f3ee',
      theme_color: brand.accent || '#2457d6',
      icons: own || [
        { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    })
  );
});
const serviceWorker = fs.readFileSync(path.join(publicDir, 'sw.js'), 'utf8').replace(/\{\{V\}\}/g, assetVersion);
app.get('/sw.js', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache, must-revalidate');
  res.type('application/javascript').send(serviceWorker);
});
app.get('/brand/favicon', (req, res) => (brand.faviconFile ? res.sendFile(brand.faviconFile, { maxAge: '7d' }) : res.redirect('/favicon.svg')));

app.use(
  express.static(publicDir, {
    index: false,
    // Pages, scripts and styles must always be checked for a newer copy, so a
    // CDN or browser never mixes an old script with a new page.
    setHeaders(res, file) {
      const versioned = Boolean(res.req && res.req.query && res.req.query.v);
      if (/\.html$/.test(file)) res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      else if (versioned) res.setHeader('Cache-Control', 'private, max-age=31536000, immutable'); // app.js?v=<fingerprint> never changes
      else if (/\.(js|css)$/.test(file)) res.setHeader('Cache-Control', 'no-cache, must-revalidate');
      else res.setHeader('Cache-Control', 'private, max-age=604800');
    },
  })
);

const h = (fn) => (req, res, next) => fn(req, res).catch(next);

app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  // Changes must come from this app's own pages.
  if (req.method !== 'GET') {
    const origin = req.headers.origin;
    if (origin) {
      let originHost = '';
      try {
        originHost = new URL(origin).host.toLowerCase();
      } catch (e) {
        /* leave empty */
      }
      if (originHost !== String(req.headers.host || '').toLowerCase()) {
        return res.status(403).json({ error: 'Forbidden' });
      }
    }
    if (!req.is('application/json')) return res.status(415).json({ error: 'Unsupported request.' });
  }
  next();
});

const EMAIL_RE = /^[^\s@<>"',;]+@([a-z0-9-]+\.)+[a-z]{2,}$/i;
function checkEmail(raw) {
  const email = String(raw || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) throw httpError(400, 'Enter a valid email address.', 'bad_email');
  if (!serverFor(email) || (cfg.allowedDomains.length && !cfg.allowedDomains.includes(email.split('@')[1]))) {
    throw httpError(403, 'This email address cannot sign in here. Use your organization email address.', 'bad_email');
  }
  return email;
}

// Step 1 of sign-in: is this an address that may sign in here?
app.post('/api/login/check', h(async (req, res) => {
  res.json({ ok: true, email: checkEmail((req.body || {}).email) });
}));

// Step 2: the mail server itself checks the password.
app.post('/api/login', h(async (req, res) => {
  const email = checkEmail((req.body || {}).email);
  const pass = String((req.body || {}).password || '');
  if (!pass || pass.length > 1024) throw httpError(400, 'Enter your password.', 'wrong_password');
  const ipKey = 'ip:' + clientIp(req);
  const mailKey = 'mail:' + email;
  if (lockedOut(ipKey, 5) || lockedOut(mailKey, 10)) {
    throw httpError(429, 'Too many wrong tries. Wait 15 minutes and try again.', 'locked');
  }
  const account = { user: email, pass, keep: Boolean((req.body || {}).keep) };
  const probe = newImap(account);
  probe.on('error', () => {});
  try {
    await probe.connect();
  } catch (e) {
    if (e.authenticationFailed) {
      await new Promise((r) => setTimeout(r, 1000)); // slows automated guessing
      noteFailure(ipKey);
      noteFailure(mailKey);
      throw httpError(401, 'Wrong password. Try again.', 'wrong_password');
    }
    throw e;
  }
  // Reuse this connection for the person's mailbox.
  closeEntry(email);
  const entry = entryFor(account);
  adopt(entry, 'main', probe);
  failures.delete(ipKey);
  failures.delete(mailKey);
  const st = stateFor(email);
  st.logins.unshift({
    t: Date.now(),
    country: String(req.headers['cf-ipcountry'] || '').slice(0, 2).toUpperCase(),
    ip: clientIp(req).slice(0, 45),
    agent: shortAgent(req.headers['user-agent']),
  });
  st.logins = st.logins.slice(0, 6);
  saveUserState();
  setCookie(req, res, sealSession(account), account.keep ? SESSION_DAYS * 86400 : null);
  res.json({ ok: true });
}));

app.post('/api/logout', (req, res) => {
  const session = openSession(readCookie(req, COOKIE));
  if (session) {
    revokeSession(session);
    closeEntry(session.user.toLowerCase());
  }
  setCookie(req, res, '', 0);
  res.json({ ok: true });
});

app.use('/api', (req, res, next) => {
  req.account = openSession(readCookie(req, COOKIE));
  if (!req.account) return res.status(401).json({ code: 'login_required', error: 'Please sign in.' });
  // Sessions without "Stay signed in" slide forward while the person is
  // active. Background checks for new mail don't count as activity.
  if (!req.account.keep && req.headers['x-background'] !== '1' && req.account.exp - Date.now() < (IDLE_MINUTES - 5) * 60e3) {
    setCookie(req, res, sealSession(req.account), null);
  }
  next();
});

app.get('/api/session', (req, res) => {
  const st = userState[userKey(req.account.user)] || { logins: [] };
  res.json({ user: req.account.user, keep: req.account.keep, idleMinutes: req.account.keep ? 0 : IDLE_MINUTES, logins: st.logins || [] });
});

// Ends every session of this person, on every device.
app.post('/api/logout-all', (req, res) => {
  stateFor(req.account.user).cutoff = Date.now();
  saveUserState();
  closeEntry(req.account.user.toLowerCase());
  setCookie(req, res, '', 0);
  res.json({ ok: true });
});

/* ---------- Folder management ---------- */
function folderName(raw) {
  const name = String(raw || '').trim();
  if (!name || name.length > 60 || /[\x00-\x1f\/\\%*"]/.test(name) || /^inbox$/i.test(name)) {
    throw httpError(400, 'Use a folder name of up to 60 characters without / \\ % * or quotes.');
  }
  return name;
}
async function customFolder(account, p) {
  const f = (await listFolders(account)).find((x) => x.path === String(p));
  if (!f) throw httpError(404, 'That folder no longer exists.');
  if (f.role) throw httpError(400, 'This folder is part of the mailbox and cannot be changed.');
  return f;
}
app.post('/api/folder/create', h(async (req, res) => {
  const name = folderName((req.body || {}).name);
  const c = await getClient(req.account);
  await c.mailboxCreate(name);
  res.json({ ok: true });
}));
app.post('/api/folder/rename', h(async (req, res) => {
  const f = await customFolder(req.account, (req.body || {}).path);
  const name = folderName((req.body || {}).name);
  const cut = f.path.lastIndexOf(f.delimiter);
  const c = await getClient(req.account);
  await c.mailboxRename(f.path, cut >= 0 ? f.path.slice(0, cut + 1) + name : name);
  res.json({ ok: true });
}));
app.post('/api/folder/delete', h(async (req, res) => {
  const f = await customFolder(req.account, (req.body || {}).path);
  if (!(req.body || {}).confirm) throw httpError(409, 'Deleting a folder needs confirmation.', 'confirm_permanent');
  const c = await getClient(req.account);
  await c.mailboxDelete(f.path);
  res.json({ ok: true });
}));

/* ---------- People you write to (for suggestions in To/Cc/Bcc) ---------- */
app.get('/api/contacts', h(async (req, res) => {
  const entry = entryFor(req.account);
  if (entry.contacts && Date.now() - entry.contacts.at < 10 * 60e3) return res.json({ contacts: entry.contacts.list });
  const found = new Map();
  const note = (list, weight) => {
    for (const a of list || []) {
      const address = String(a.address || '').toLowerCase();
      if (!address || !address.includes('@') || address === req.account.user.toLowerCase()) continue;
      if (/no-?reply|donotreply|mailer-daemon|notification/.test(address)) continue;
      const cur = found.get(address) || { name: '', address, n: 0 };
      cur.n += weight;
      if (a.name && !cur.name) cur.name = a.name;
      found.set(address, cur);
    }
  };
  const scan = async (box, count, pick) => {
    if (!box) return;
    await withBox(req.account, box, async (c) => {
      const total = c.mailbox.exists || 0;
      if (!total) return;
      for await (const m of c.fetch(`${Math.max(1, total - count + 1)}:${total}`, { envelope: true })) pick(m.envelope || {});
    }, 'aux').catch(() => {});
  };
  await scan(await roleFolder(req.account, 'sent'), 200, (e) => note([...(e.to || []), ...(e.cc || [])], 3));
  await scan(await roleFolder(req.account, 'inbox'), 150, (e) => note(e.from, 1));
  const list = [...found.values()].sort((a, b) => b.n - a.n).slice(0, 400).map(({ name, address }) => ({ name, address }));
  entry.contacts = { at: Date.now(), list };
  res.json({ contacts: list });
}));

app.get('/api/folders', h(async (req, res) => {
  let only = null;
  try {
    const raw = JSON.parse(String(req.query.only || 'null'));
    if (Array.isArray(raw)) only = raw.slice(0, 6).map(String);
  } catch (e) {
    only = null;
  }
  const quick = req.query.quick === '1';
  const folders = await listFolders(req.account, { only, quick });
  res.json({ folders, user: req.account.user, partial: quick });
}));

// The list is asked for with POST so search words never appear in a web
// address (addresses end up in hosting logs).
const listMessages = h(async (req, res) => {
  req.query = { ...req.query, ...(req.body || {}) };
  const box = String(req.query.folder || 'INBOX');
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const q = String(req.query.q || '').trim().slice(0, 300);
  const filter = String(req.query.filter || '');
  const rules = cleanTabRules(req.query.tabRules);

  // Search across every folder (except Spam, Trash and Drafts).
  if (q && req.query.scope === 'all') {
    const query = parseSearch(q);
    const folders = (await listFolders(req.account)).filter((f) => !['junk', 'trash', 'drafts'].includes(f.role)).slice(0, 25);
    const items = [];
    let total = 0;
    for (const f of folders) {
      await withBox(req.account, f.path, async (c) => {
        const uids = (await c.search(query, { uid: true })) || [];
        total += uids.length;
        const top = uids.sort((a, b) => b - a).slice(0, 100);
        if (top.length) for await (const m of c.fetch(top.join(','), LIST_FIELDS, { uid: true })) items.push({ ...summary(m), folder: f.path });
      }).catch(() => {});
    }
    items.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
    return res.json({ total: Math.min(total, items.length), items: items.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), tabs: null, page, pageSize: PAGE_SIZE });
  }

  const data = await withBox(req.account, box, async (c) => {
    const items = [];
    let total = 0;
    const query = q ? parseSearch(q) : {};
    if (filter === 'starred') query.flagged = true;
    if (filter === 'unread') query.seen = false;

    // Inbox tabs (only when not searching or filtering).
    const tab = String(req.query.tab || '');
    let uids = null;
    let tabs = null;
    if (!q && !filter && box.toUpperCase() === 'INBOX' && TAB_QUERY[tab]) {
      try {
        // The unread search is quick and also tells this connection about new mail.
        const unseen = new Set(await searchUids(c, { seen: false }));
        const sets = await tabSets(req.account, c, rules, tab);
        uids = sets[tab].slice();
        tabs = { unread: {} };
        for (const name of Object.keys(TAB_QUERY)) {
          let n = 0;
          for (const u of sets[name]) if (unseen.has(u)) n += 1;
          tabs.unread[name] = n;
        }
      } catch (e) {
        // This mail server cannot sort by tab: show the whole inbox instead.
        uids = null;
        tabs = { unavailable: true };
      }
    }
    if (!uids && Object.keys(query).length) uids = (await c.search(query, { uid: true })) || [];

    if (uids) {
      uids.sort((a, b) => b - a);
      total = uids.length;
      const slice = uids.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
      if (slice.length) {
        for await (const m of c.fetch(slice.join(','), LIST_FIELDS, { uid: true })) items.push(summary(m));
      }
    } else {
      total = c.mailbox.exists || 0;
      const end = total - (page - 1) * PAGE_SIZE;
      if (end >= 1) {
        const start = Math.max(1, end - PAGE_SIZE + 1);
        for await (const m of c.fetch(`${start}:${end}`, LIST_FIELDS)) items.push(summary(m));
      }
    }
    items.sort((a, b) => b.uid - a.uid);
    return { total, items, tabs };
  }, req.query.lane === 'aux' ? 'aux' : 'main');

  res.json({ ...data, page, pageSize: PAGE_SIZE });
});
app.get('/api/messages', listMessages);
app.post('/api/messages', listMessages);

app.get('/api/message', h(async (req, res) => {
  const box = String(req.query.folder || 'INBOX');
  const uid = Number(req.query.uid);
  const peek = req.query.peek === '1';
  const build = (parsed, flagged) => {
    const attUrl = (i) =>
      `/api/attachment?folder=${encodeURIComponent(box)}&uid=${uid}&index=${i}`;
    const atts = parsed.attachments || [];
    let html = parsed.html || '';
    if (html) {
      html = html.replace(/cid:([^"'\s>)]+)/gi, (whole, cid) => {
        const i = atts.findIndex((a) => a.cid === cid);
        return i >= 0 ? attUrl(i) : whole;
      });
    }
    const refs = parsed.references ? [].concat(parsed.references) : [];
    return {
      uid,
      subject: parsed.subject || '',
      from: addrs(parsed.from && parsed.from.value),
      to: addrs(parsed.to && [].concat(parsed.to).flatMap((t) => t.value)),
      cc: addrs(parsed.cc && [].concat(parsed.cc).flatMap((t) => t.value)),
      bcc: addrs(parsed.bcc && [].concat(parsed.bcc).flatMap((t) => t.value)),
      replyTo: addrs(parsed.replyTo && parsed.replyTo.value),
      date: parsed.date || null,
      messageId: parsed.messageId || '',
      references: refs,
      html,
      text: (parsed.text || '').trim() ? parsed.text : htmlToText(parsed.html || ''),
      flagged,
      attachments: atts
        .map((a, i) => ({
          index: i,
          filename: a.filename || `attachment-${i + 1}`,
          contentType: a.contentType || 'application/octet-stream',
          size: a.size || 0,
          inline: Boolean(a.related),
          url: attUrl(i),
        }))
        .filter((a) => !a.inline),
    };
  };
  const markSeen = (c) => c.messageFlagsAdd(String(uid), ['\\Seen'], { uid: true });
  const hot = parsedGet(parsedKey(req.account, box, uid));
  if (hot) {
    if (!peek) withBox(req.account, box, markSeen).catch(() => {}); // in the background
    return res.json(build(hot, Boolean(hot.wasFlagged)));
  }
  const data = await withBox(req.account, box, async (c) => {
    const { m, parsed } = await fetchParsed(c, uid, req.account);
    parsed.wasFlagged = m.flags.has('\\Flagged');
    if (!peek && !m.flags.has('\\Seen')) await markSeen(c);
    return build(parsed, parsed.wasFlagged);
  }, peek ? 'aux' : 'main');
  res.json(data);
}));

// Other messages of the same conversation, from this folder, Inbox and Sent.
app.post('/api/thread', h(async (req, res) => {
  const b = req.body || {};
  const self = String(b.messageId || '');
  if (!self) return res.json({ items: [] });
  const refs = (Array.isArray(b.references) ? b.references : []).map(String).filter(Boolean);
  const ids = [...new Set(refs)].filter((i) => i !== self).slice(-12);
  const or = [...ids.map((i) => ({ header: { 'message-id': i } })), { header: { references: self } }, { header: { 'in-reply-to': self } }];
  if (refs[0]) or.push({ header: { references: refs[0] } });
  const boxes = [...new Set([String(b.folder || 'INBOX'), await roleFolder(req.account, 'inbox'), await roleFolder(req.account, 'sent')].filter(Boolean))];
  const items = [];
  const seen = new Set([self]);
  for (const box of boxes) {
    await withBox(req.account, box, async (c) => {
      const uids = ((await c.search({ or }, { uid: true })) || []).slice(-40);
      if (!uids.length) return;
      for await (const m of c.fetch(uids.join(','), LIST_FIELDS, { uid: true })) {
        const id = (m.envelope && m.envelope.messageId) || `${box}:${m.uid}`;
        if (seen.has(id) || (box === b.folder && m.uid === Number(b.uid))) continue;
        seen.add(id);
        items.push({ ...summary(m), folder: box });
      }
    }, 'aux').catch(() => {});
  }
  items.sort((a, c) => new Date(a.date || 0) - new Date(c.date || 0));
  res.json({ items: items.slice(-30) });
}));

app.get('/api/attachment', h(async (req, res) => {
  const box = String(req.query.folder || 'INBOX');
  const uid = Number(req.query.uid);
  const index = Number(req.query.index);
  const ready = parsedGet(parsedKey(req.account, box, uid));
  const att = ready
    ? (ready.attachments || [])[index]
    : await withBox(req.account, box, async (c) => {
        const { parsed } = await fetchParsed(c, uid, req.account);
        return (parsed.attachments || [])[index];
      }, 'aux');
  if (!att) throw httpError(404, 'Attachment not found.');
  const type = (att.contentType || 'application/octet-stream').toLowerCase();
  // Only plain images are shown in the page; everything else downloads.
  // A PDF opens in the browser's own viewer only when a preview is asked for.
  const showInline = !req.query.download && (/^image\/(png|jpe?g|gif|webp|bmp)$/.test(type) || (type === 'application/pdf' && req.query.preview));
  const name = (att.filename || 'attachment').replace(/[\r\n"]/g, '');
  res.setHeader('Content-Type', showInline ? type : 'application/octet-stream');
  res.setHeader('Cache-Control', 'private, max-age=600');
  res.setHeader(
    'Content-Disposition',
    `${showInline ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(name)}`
  );
  res.send(att.content);
}));

const ALLOWED_FLAGS = new Set(['\\Seen', '\\Flagged']);

app.post('/api/flags', h(async (req, res) => {
  const { folder, uids, add = [], remove = [] } = req.body || {};
  const range = uidList(uids);
  const ok = (list) => list.filter((f) => ALLOWED_FLAGS.has(f));
  await withBox(req.account, String(folder), async (c) => {
    if (ok(add).length) await c.messageFlagsAdd(range, ok(add), { uid: true });
    if (ok(remove).length) await c.messageFlagsRemove(range, ok(remove), { uid: true });
  });
  res.json({ ok: true });
}));

app.post('/api/move', h(async (req, res) => {
  const { folder, uids, to, toRole } = req.body || {};
  const range = uidList(uids);
  const dest = toRole ? await roleFolder(req.account, String(toRole)) : String(to || '');
  if (!dest) throw httpError(400, `This mailbox has no ${toRole || 'destination'} folder.`);
  if (dest === folder) return res.json({ ok: true });
  await withBox(req.account, String(folder), (c) => c.messageMove(range, dest, { uid: true }));
  res.json({ ok: true });
}));

app.post('/api/delete', h(async (req, res) => {
  const { folder, uids } = req.body || {};
  const range = uidList(uids);
  const trash = await roleFolder(req.account, 'trash');
  const permanent = !trash || trash === folder;
  if (permanent && !(req.body && req.body.confirmPermanent)) {
    throw httpError(409, 'Permanent delete needs confirmation.', 'confirm_permanent');
  }
  await withBox(req.account, String(folder), (c) =>
    permanent ? c.messageDelete(range, { uid: true }) : c.messageMove(range, trash, { uid: true })
  );
  res.json({ ok: true, permanent });
}));

function transporterFor(account) {
  const sv = serverFor(account.user);
  return nodemailer.createTransport({
    host: sv.smtpHost,
    port: sv.smtpPort,
    secure: sv.smtpSecure,
    requireTLS: !sv.smtpSecure && !isLocal(sv.smtpHost),
    auth: { user: account.user, pass: account.pass },
  });
}

// The compose window sends the formatted body as simple HTML. Scripts and
// inline handlers are removed again here, and it is wrapped in a default font.
function sendableHtml(html) {
  const body = String(html || '')
    .replace(/<(script|style|iframe|object|embed)\b[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<\/?(script|style|iframe|object|embed|link|meta|form|input)\b[^>]*>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["']?)\s*javascript:[^"'>\s]*/gi, '$1=$2#');
  if (!body.replace(/<[^>]+>/g, '').trim() && !/<(a|li|img)\b/i.test(body)) return undefined;
  return `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.5;color:#222">${body}</div>`;
}

// Builds the message for sending or for saving as a draft.
async function buildMail(req, b) {
  const clean = (v) => String(v || '').replace(/[\r\n]+/g, ' ').trim();
  const attachments = (b.attachments || []).map((a) => ({
    filename: clean(a.filename) || 'attachment',
    contentType: clean(a.contentType) || undefined,
    content: Buffer.from(String(a.contentBase64 || ''), 'base64'),
  }));

  // Attachments carried over from another message: the one being forwarded,
  // or the saved draft this message continues.
  const carry = b.carry || b.forwardOf;
  if (carry && carry.folder && carry.uid) {
    const keep = Array.isArray(carry.keep) ? new Set(carry.keep.map(Number)) : null;
    const original = await withBox(req.account, String(carry.folder), (c) => fetchParsed(c, Number(carry.uid), req.account));
    (original.parsed.attachments || []).forEach((a, i) => {
      if (a.related || (keep && !keep.has(i))) return;
      attachments.push({ filename: a.filename || 'attachment', contentType: a.contentType, content: a.content });
    });
  }
  const size = attachments.reduce((n, a) => n + a.content.length, 0);
  if (size > 25 * 1024 * 1024) throw httpError(413, 'Attachments are limited to 20 MB in total.');

  return {
    from: clean(b.fromName) ? { name: clean(b.fromName).slice(0, 80), address: req.account.user } : req.account.user,
    to: clean(b.to) || undefined,
    cc: clean(b.cc) || undefined,
    bcc: clean(b.bcc) || undefined,
    subject: clean(b.subject),
    text: String(b.text || ''),
    html: sendableHtml(b.html),
    attachDataUrls: true, // pictures pasted into the message travel inside it
    inReplyTo: clean(b.inReplyTo) || undefined,
    references: Array.isArray(b.references) && b.references.length ? b.references.map(clean) : undefined,
    attachments,
    date: new Date(),
  };
}

async function deleteDraft(account, uid) {
  const drafts = await roleFolder(account, 'drafts');
  if (!drafts || !(Number(uid) > 0)) return;
  await withBox(account, drafts, (c) => c.messageDelete(String(Number(uid)), { uid: true })).catch(() => {});
}

// Saves the message being written to the Drafts folder, replacing the
// previous saved copy.
app.post('/api/draft', bigJson, h(async (req, res) => {
  const b = req.body || {};
  const drafts = await roleFolder(req.account, 'drafts');
  if (!drafts) throw httpError(400, 'This mailbox has no Drafts folder.', 'no_drafts');
  const mail = await buildMail(req, b);
  mail.messageId = `<draft-${crypto.randomUUID()}@${req.account.user.split('@')[1]}>`;
  const composed = new MailComposer(mail).compile();
  composed.keepBcc = true;
  const raw = await composed.build();
  const c = await getClient(req.account);
  const added = await c.append(drafts, raw, ['\\Seen', '\\Draft']);
  let uid = added && added.uid ? Number(added.uid) : null;
  if (!uid) {
    uid = await withBox(req.account, drafts, async (cc) => {
      const found = (await cc.search({ header: { 'message-id': mail.messageId } }, { uid: true })) || [];
      return found.length ? Math.max(...found) : null;
    }).catch(() => null);
  }
  if (uid && Number(b.replaceUid) > 0 && Number(b.replaceUid) !== uid) await deleteDraft(req.account, b.replaceUid);
  const saved = await simpleParser(raw);
  const attachments = (saved.attachments || [])
    .map((a, i) => ({ index: i, filename: a.filename || `attachment-${i + 1}`, size: a.size || 0, inline: Boolean(a.related) }))
    .filter((a) => !a.inline);
  res.json({ ok: true, uid, folder: drafts, attachments });
}));

app.post('/api/draft/discard', h(async (req, res) => {
  await deleteDraft(req.account, (req.body || {}).uid);
  res.json({ ok: true });
}));

app.post('/api/send', bigJson, h(async (req, res) => {
  const b = req.body || {};
  const mail = await buildMail(req, b);
  if (!mail.to && !mail.cc && !mail.bcc) throw httpError(400, 'Add at least one recipient.');

  const info = await transporterFor(req.account).sendMail(mail);
  if (b.draftUid) await deleteDraft(req.account, b.draftUid);
  entryFor(req.account).contacts = null;

  // Keep a copy in Sent and mark the original as answered. Failures here
  // must not make the send look like it failed.
  const warnings = [];
  try {
    const sent = await roleFolder(req.account, 'sent');
    if (sent) {
      const composed = new MailComposer({ ...mail, messageId: info.messageId }).compile();
      composed.keepBcc = true;
      const raw = await composed.build();
      const c = await getClient(req.account);
      await c.append(sent, raw, ['\\Seen']);
    } else {
      warnings.push('No Sent folder was found, so no copy was saved.');
    }
  } catch (e) {
    warnings.push('The message was sent, but saving a copy to Sent failed.');
  }
  if (b.replyOf && b.replyOf.folder && b.replyOf.uid) {
    try {
      await withBox(req.account, String(b.replyOf.folder), (c) =>
        c.messageFlagsAdd(String(Number(b.replyOf.uid)), ['\\Answered'], { uid: true })
      );
    } catch (e) {
      /* not important */
    }
  }
  res.json({ ok: true, warnings });
}));

app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || 'Something went wrong.';
  let code = err.code;
  if (err.authenticationFailed || err.responseCode === 535 || code === 'EAUTH') {
    // The saved sign-in no longer works (e.g. the password was changed).
    status = 401;
    code = 'login_required';
    message = 'Your sign-in has expired. Please sign in again.';
    setCookie(req, res, '', 0);
    if (req.account) closeEntry(req.account.user.toLowerCase());
  } else if (['ENOTFOUND', 'ECONNREFUSED', 'ETIMEDOUT', 'ECONNRESET', 'EAI_AGAIN', 'NoConnection'].includes(code)) {
    status = 502;
    message = 'Could not reach the mail server. Check your internet connection.';
  } else if (status === 500 && err.responseText) {
    message = err.responseText;
  }
  if (status >= 500) console.error('[error]', req.method, req.path, '-', err.message);
  res.status(status).json({ error: message, code });
});

// Some hosts (e.g. cPanel's Node.js runner) pass a socket path instead of a port number.
const rawPort = env.PORT || '4780';
const onListen = () => {
  console.log(online ? `${brand.appName} is running for https://${cfg.publicHost}` : `${brand.appName} is running at http://localhost:${rawPort}`);
};
if (/^\d+$/.test(rawPort)) app.listen(Number(rawPort), cfg.bindHost, onListen);
else app.listen(rawPort, onListen);
