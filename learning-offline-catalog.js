export function catalogView({S,SEC,GR,esc,copy}){
  const rows=(copy?.courses||[]).filter(c=>c.section===S.section&&(S.grade==='all'||c.grade===S.grade)&&(S.subject!=='english'||c.english===true));
  const title=SEC[S.section]||'';
  return `<h2>${esc(title)}</h2><p class="card mut" role="status" data-offline-section>قائمة محفوظة · ${esc(GR[S.section]?.[S.grade]||'كل الصفوف')}. الدروس الجديدة والتسجيل محتاجين نت.${copy?.partial?' القائمة المحفوظة جزئية.':''}</p>${rows.map(c=>`<div class="card"><b>${esc(c.title)}</b></div>`).join('')||'<p class="mut">مفيش كورسات في النسخة المحفوظة للصف ده.</p>'}<div class="row"><button class="sec" data-act="${S.subject==='english'?'learningParent':'openGrades'}" data-v="${esc(S.section)}">${S.subject==='english'?'رجوع للمواد':'رجوع للصفوف'}</button><button class="sec" data-act="nav" data-v="offline">دروسي أوفلاين</button></div>`;
}
