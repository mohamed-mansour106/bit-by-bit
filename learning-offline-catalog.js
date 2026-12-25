import {cachedSubject,knownSubject,SUBJECTS} from './course-subjects.js?v=course-format-1';
export function catalogView({S,SEC,GR,esc,copy}){
  const rows=(copy?.courses||[]).filter(c=>c.section===S.section&&(S.grade==='all'||c.grade===S.grade)&&(!knownSubject(S.subject)||cachedSubject(c)===S.subject));
  const title=knownSubject(S.subject)?`كورسات ${SUBJECTS[S.subject]}`:SEC[S.section]||'';
  return `<h2>${esc(title)}</h2><p class="card mut" role="status" data-offline-section>قائمة محفوظة · ${esc(GR[S.section]?.[S.grade]||'كل الصفوف')}. الدروس الجديدة والتسجيل محتاجين نت.${copy?.partial?' القائمة المحفوظة جزئية.':''}</p>${rows.map(c=>`<div class="card"><b>${esc(c.title)}</b></div>`).join('')||'<p class="mut">مفيش كورسات في النسخة المحفوظة للصف ده.</p>'}<div class="row"><button class="sec" data-act="${knownSubject(S.subject)?'learningParent':'openGrades'}" data-v="${esc(S.section)}">${knownSubject(S.subject)?'رجوع للمواد':'رجوع للصفوف'}</button><button class="sec" data-act="nav" data-v="offline">دروسي أوفلاين</button></div>`;
}
