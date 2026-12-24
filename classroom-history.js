export async function classroomHistory({F,db,auth,uid,current,esc}){
  if(!uid||auth.currentUser?.uid!==uid||!current()||!navigator.onLine)return '';
  const rows=await F.getDocsFromServer(F.query(F.collection(db,'bbbClassroomGradeHistory',uid,'results'),F.orderBy('submitted','desc'),F.limit(50)));
  if(!current()||auth.currentUser?.uid!==uid)return '';
  const fmt=new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium'});
  return `<h2>درجات الفصول الخاصة</h2><p class="mut">درجاتك أنت بس، حتى لو خرجت من الفصل. بنعرض آخر ٥٠ نتيجة.</p>${rows.docs.map(x=>{const a=x.data();return `<div class="card"><bdi>${esc(a.examTitle)}</bdi><p>النتيجة: ${esc(a.score)} من ${esc(a.total)}</p><p class="mut">${a.submitted?.toDate?esc(fmt.format(a.submitted.toDate())):''}</p></div>`;}).join('')||'<div class="card mut">لسه مفيش درجات محفوظة.</div>'}`;
}
