// Home notifications, phase 1: what is new in the courses the student is enrolled in,
// compared with what this device saw last time. No server, no push permission, no cost.
// The bell is a button in the home row; tapping it opens a popup with the list.

const KEY = uid => 'bbb-notif-' + uid;
const CHECK_EVERY = 6 * 60 * 60 * 1000;
const KEEP = 40;

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function readNotif(uid) {
  if (!uid) return null;
  try { return JSON.parse(localStorage.getItem(KEY(uid)) || 'null'); } catch (e) { return null; }
}

function writeNotif(uid, state) {
  try { localStorage.setItem(KEY(uid), JSON.stringify(state)); } catch (e) { /* no storage, no notifications */ }
}

export function shouldCheck(uid) {
  const state = readNotif(uid);
  return !state || Date.now() - (state.checkedAt || 0) > CHECK_EVERY;
}

export function unreadCount(uid) {
  const state = readNotif(uid);
  return state && Array.isArray(state.pending) ? state.pending.length : 0;
}

// courses: [{id, title, lessons: [{id, title}]}]
// The first run for a course records a baseline and stays quiet, so a new device does not shout.
export function diffNew(uid, courses) {
  if (!uid) return null;
  const prev = readNotif(uid) || {};
  const seen = prev.seen || {};
  const nextSeen = { ...seen };
  const added = [];
  for (const c of courses) {
    if (!c || typeof c.id !== 'string' || !Array.isArray(c.lessons)) continue;
    const before = seen[c.id];
    const ids = c.lessons.map(l => l.id);
    if (Array.isArray(before)) {
      for (const l of c.lessons) if (!before.includes(l.id)) added.push({ c: c.id, ct: c.title || '', l: l.id, lt: l.title || '' });
    }
    nextSeen[c.id] = ids;
  }
  const state = {
    checkedAt: Date.now(),
    seen: nextSeen,
    pending: (Array.isArray(prev.pending) ? prev.pending : []).concat(added).slice(-KEEP),
  };
  writeNotif(uid, state);
  return state;
}

export function markSeen(uid) {
  const state = readNotif(uid);
  if (!state) return;
  state.pending = [];
  writeNotif(uid, state);
}

export function notifListHtml(uid) {
  const state = readNotif(uid);
  const pending = state && Array.isArray(state.pending) ? state.pending : [];
  if (!pending.length) return '<div class="bbb-sheet-empty">مفيش جديد من آخر زيارة. لما ينزل درس في كورساتك هتلاقيه هنا.</div>';
  const rows = pending.slice().reverse().map(n =>
    `<button type="button" class="bbb-sheet-row" data-act="notifgo" data-id="${esc(n.c)}" data-lid="${esc(n.l)}"><span class="bbb-sheet-dot" aria-hidden="true"></span><span class="bbb-sheet-txt"><b dir="auto">${esc(n.lt)}</b><small dir="auto">${esc(n.ct)}</small></span></button>`).join('');
  return rows + (pending.length ? '<button type="button" class="bbb-sheet-clear" data-act="notifseen">شفت الجديد</button>' : '');
}
