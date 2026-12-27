const REV_GRADES={primary:{g4:'primary-4',g5:'primary-5',g6:'primary-6'},prep:{g1:'prep-1',g2:'prep-2',g3:'prep-3'}};
function revisionCard(S,esc){
  const slug=S.subject==='english'&&S.grade!=='all'&&REV_GRADES[S.section]&&REV_GRADES[S.section][S.grade];
  if(!slug||S.p?.term==='2')return '';
  return `<a class="card" href="revision/${slug}/" data-rev-card style="text-decoration:none;display:block"><svg viewBox="0 0 64 64" width="56" height="56" aria-hidden="true" style="float:left;margin:0 0 6px 10px"><rect x="6" y="10" width="52" height="44" rx="6" fill="none" stroke="#7ee0c0" stroke-width="3"/><path d="M18 10v44" stroke="#7ee0c0" stroke-width="3"/><path d="M26 24h22M26 34h16" stroke="#7ee0c0" stroke-width="3" stroke-linecap="round"/><path class="revtick" d="M38 44l5 5 11-13" fill="none" stroke="#2fbf8f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><h3 style="margin-top:0">مراجعة الترم الأول</h3><div class="mut">اختبار تفاعلي على منهج الترم الأول: أسئلة بتصحيح فوري، وامتحان في الآخر بنتيجة ونسبة جاهزية، وكل غلطة بنقولك تذاكرها من أنهي درس.</div><div class="row" style="margin-top:8px"><span class="ok revstart" style="display:inline-block;padding:8px 14px;border-radius:10px">ابدأ المراجعة</span></div></a>`;
}

export function courseListView({S,vis,SEC,GR,LV,SUBJ,esc,top,q,card,byline}) {
  const list = vis.filter(c => (S.filter === 'all' || c.level === S.filter) && (S.grade === 'all' || c.grade === S.grade) && (S.subject === 'all' || (c.subject || 'english') === S.subject) && (S.teacher === 'all' || byline(c) === S.teacher) && (S.section === 'all' || (S.section === 'none' ? !SEC[c.section] : c.section === S.section)) && (!q || (c.title + ' ' + c.description).toLowerCase().includes(q)));
  const gm = GR[S.section] || {};
  const inSec = vis.filter(c => S.section === 'none' ? !SEC[c.section] : c.section === S.section);
  const teachers = [...new Set(inSec.filter(c=>S.subject==='all'||(c.subject||'english')===S.subject).map(byline).filter(Boolean))];
  const ch = (act, cur, v, l) => `<button class="${cur === v ? 'on' : ''}" data-act="${act}" data-v="${esc(v)}">${esc(l)}</button>`;
  const box = (k, title, cur, label, chips) => `<div class="fbox"><button type="button" class="fhead" data-act="fbox" data-v="${k}"><span>${title}</span><span class="mut">${esc(label)} ${S.fo[k] ? '▲' : '▼'}</span></button>${S.fo[k] ? `<div class="chips">${chips}</div>` : ''}</div>`;
  const lbl = (cur, m) => cur === 'all' ? 'الكل' : (m[cur] || cur);
  const filters = box('level', 'الصعوبة', S.filter, lbl(S.filter, LV), ch('filter', S.filter, 'all', 'الكل') + Object.keys(LV).map(k => ch('filter', S.filter, k, LV[k])).join('')) +
    box('teacher', 'المدرسين', S.teacher, lbl(S.teacher, {}), ch('teacher', S.teacher, 'all', 'كل المدرسين') + teachers.map(t => ch('teacher', S.teacher, t, t)).join(''));
  const secName = S.section === 'none' ? 'كورسات تانية' : SEC[S.section];
  const subjectEntry=Object.hasOwn(SUBJ,S.subject)&&S.grade!=='all';
  const title=subjectEntry?`كورسات ${SUBJ[S.subject]} · ${gm[S.grade]||secName}`:secName;
  return top + `<div class="row"><button class="sec back-nav sm" data-act="${subjectEntry?'goback':'section'}" data-v="all">${subjectEntry?'رجوع للمواد':'رجوع للأقسام'}</button></div><h2>${esc(title)}</h2><input id="q" type="search" placeholder="دور على كورس" value="${esc(S.q || '')}">` + filters +
    revisionCard(S,esc) + (list.length ? '<div id="clist">' + list.map(card).join('') + '</div>' : '<div class="card mut">' + (q ? 'مفيش كورس بالاسم ده.' : 'مفيش كورسات بالفلاتر دي.') + '</div>');
}
