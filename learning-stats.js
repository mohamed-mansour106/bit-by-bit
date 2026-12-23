export async function vStats({S,F,db,auth,esc,safeStudentName}) {
  const uid = S.user.uid;
  const head = '<div class="dash-heading dash-page-heading"><h2>متابعة الطلبة المسجلين</h2><button type="button" class="sec back-nav sm" data-act="nav" data-v="teach">رجوع للوحة المدرس</button></div>';
  if (S.cached || auth.currentUser?.uid !== uid) return head + '<p class="mut">افتح الصفحة وأنت متصل بالنت.</p>';
  const serverList = async (name) => (await F.getDocsFromServer(F.query(F.collection(db,name), F.where('teacherUid','==',uid)))).docs.map(d=>({...d.data(),id:d.id}));
  const prof = await F.getDocFromServer(F.doc(db,'users',uid));
  if (prof.data()?.role !== 'teacher' || auth.currentUser?.uid !== uid) return head + '<p class="mut">القسم ده للمدرسين بس.</p>';
  const mine = await serverList('courses');
  if (!mine.length) return head + '<div class="card mut">لسه معندكش كورسات.</div>';
  const ens = await serverList('enrollments');
  const course = mine.some(c=>c.id===S.p.course) ? S.p.course : '';
  const count = value => Number.isSafeInteger(value) && value > 0 ? value : 0;
  return head + `<div class="card"><label>الكورس<select name="statsCourse"><option value="">كل كورساتي</option>${mine.map(c=>`<option value="${esc(c.id)}" ${c.id===course?'selected':''}>${esc(c.title)}</option>`).join('')}</select></label><p class="mut">آخر إنجاز مسجل للدروس اللي الطالب علّم عليها إنها خلصت. من غير درجات اختبارات أو بيانات تواصل.</p></div>` + (course ? mine.filter(c=>c.id===course) : mine).map(c => {
    const es = ens.filter(e => e.courseId === c.id);
    const done = e => Math.min(count(e.doneCount),count(e.total));
    const pc = e => count(e.total) ? Math.round(100 * done(e) / e.total) : 0;
    const fin = es.filter(e => count(e.total) && done(e) >= e.total).length;
    const avg = es.length ? Math.round(es.reduce((sum,e)=>sum+pc(e),0)/es.length) : 0;
    return `<div class="card"><bdi dir="auto"><b>${esc(c.title)}</b></bdi><span class="tag">${c.published?'منشور':'مسودة'}</span>
      <p class="mut">المسجلين: ${es.length} | خلصوا الكورس: ${fin} | متوسط التقدم: ${avg}%</p>
      ${es.map(e=>`<div class="dash-line"><div class="lesson"><bdi dir="auto">${esc(safeStudentName(e.studentName))}</bdi><span>${pc(e)}%</span></div><div class="bar"><i style="width:${pc(e)}%"></i></div><div class="mut">خلّص ${done(e)} من ${count(e.total)} درس</div></div>`).join('') || '<p class="mut">لسه مفيش طلبة مسجلين في الكورس ده.</p>'}</div>`;
  }).join('');
}
