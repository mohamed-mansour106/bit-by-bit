export function courseListView({S,vis,SEC,GR,LV,SUBJ,esc,top,q,card}) {
  const list = vis.filter(c => (S.filter === 'all' || c.level === S.filter) && (S.grade === 'all' || c.grade === S.grade) && (S.subject === 'all' || (c.subject || 'english') === S.subject) && (S.teacher === 'all' || c.teacherName === S.teacher) && (S.section === 'all' || (S.section === 'none' ? !SEC[c.section] : c.section === S.section)) && (!q || (c.title + ' ' + c.description).toLowerCase().includes(q)));
  const chip = (v, l) => `<button class="${S.filter === v ? 'on' : ''}" data-act="filter" data-v="${v}">${l}</button>`;
  const schip = (v, l) => `<button class="${S.section === v ? 'on' : ''}" data-act="section" data-v="${v}">${l}</button>`;
  const gm = GR[S.section] || {};
  const inSec = vis.filter(c => S.section === 'none' ? !SEC[c.section] : c.section === S.section);
  const subs = [...new Set(['english'].concat(inSec.map(c => c.subject || 'english')))];
  const teachers = [...new Set(inSec.map(c => c.teacherName).filter(Boolean))];
  const ch = (act, cur, v, l) => `<button class="${cur === v ? 'on' : ''}" data-act="${act}" data-v="${esc(v)}">${esc(l)}</button>`;
  const box = (k, title, cur, label, chips) => `<div class="fbox"><button type="button" class="fhead" data-act="fbox" data-v="${k}"><span>${title}</span><span class="mut">${esc(label)} ${S.fo[k] ? '▲' : '▼'}</span></button>${S.fo[k] ? `<div class="chips">${chips}</div>` : ''}</div>`;
  const lbl = (cur, m) => cur === 'all' ? 'الكل' : (m[cur] || cur);
  const filters = box('grade', 'الصفوف', S.grade, lbl(S.grade, gm), ch('grade', S.grade, 'all', 'كل الصفوف') + Object.keys(gm).map(k => ch('grade', S.grade, k, gm[k])).join('')) +
    box('level', 'الصعوبة', S.filter, lbl(S.filter, LV), ch('filter', S.filter, 'all', 'الكل') + Object.keys(LV).map(k => ch('filter', S.filter, k, LV[k])).join('')) +
    box('subject', 'المواد', S.subject, lbl(S.subject, SUBJ), ch('subject', S.subject, 'all', 'كل المواد') + subs.map(k => ch('subject', S.subject, k, SUBJ[k] || k)).join('')) +
    box('teacher', 'المدرسين', S.teacher, lbl(S.teacher, {}), ch('teacher', S.teacher, 'all', 'كل المدرسين') + teachers.map(t => ch('teacher', S.teacher, t, t)).join(''));
  const secName = S.section === 'none' ? 'كورسات تانية' : SEC[S.section];
  return top + `<div class="row"><button class="sec back-nav sm" data-act="section" data-v="all">رجوع للأقسام</button></div><h2>${secName}</h2><input id="q" type="search" placeholder="دور على كورس" value="${esc(S.q || '')}">` + filters +
    (list.length ? '<div id="clist">' + list.map(card).join('') + '</div>' : '<div class="card mut">' + (q ? 'مفيش كورس بالاسم ده.' : 'مفيش كورسات بالفلاتر دي.') + '</div>');
}
