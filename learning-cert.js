export async function vCert({S,F,db,auth,sharing,esc,LOGO}) {
  const cid=S.p.id, uid=auth.currentUser?.uid, params=S.p;
  const current=()=>!!uid&&!S.cached&&S.user?.uid===uid&&auth.currentUser?.uid===uid&&S.view==='cert'&&S.p===params;
  const denied='<div class="card mut">الشهادة مش متاحة لحسابك.</div>';
  if(!current()||!S.profile)return denied;
  let c, ls, pr;
  try{
    const [cs,en]=await Promise.all([F.getDocFromServer(F.doc(db,'courses',cid)),F.getDocFromServer(F.doc(db,'enrollments',uid+'_'+cid))]);
    if(!current()||!cs.exists()||!en.exists()||!sharing.schoolAllowed(cs.data())||(!cs.data().published&&cs.data().teacherUid!==uid))return denied;
    c=cs.data();
    [ls,pr]=await Promise.all([F.getDocsFromServer(F.collection(db,'courses',cid,'lessons')),F.getDocFromServer(F.doc(db,'progress',uid+'_'+cid))]);
    if(!current())return '';
  }catch(e){if(e.code==='permission-denied'||e.code==='unauthenticated')return denied;throw e;}
  const done=pr.exists()?(pr.data().done||[]):[];
  if (ls.empty || !ls.docs.every(l => done.includes(l.id))) return '<div class="card">الشهادة بتظهر لما تخلص كل دروس الكورس.</div><button class="sec back-nav" data-act="course" data-id="' + esc(cid) + '">رجوع</button>';
  return `<article class="cert" aria-labelledby="cert-heading" lang="ar" dir="rtl">
    <div class="cert-rail"><img src="${LOGO}" alt=""><div><b class="cert-brand" lang="en" dir="ltr">Bit by Bit</b><span class="cert-edition" lang="en" dir="ltr">Course completion</span></div></div>
    <div class="cert-card"><p class="cert-eyebrow" lang="en" dir="ltr">CERTIFICATE OF COMPLETION</p><h2 class="cert-heading" id="cert-heading">شهادة إتمام</h2><span class="cert-rule" aria-hidden="true">◆</span>
    <p class="cert-lead">تشهد منصة Bit by Bit بأن</p><p class="cert-name"><bdi>${esc(S.profile.name)}</bdi></p><p class="cert-completed">قد أتم بنجاح دورة</p><strong class="cert-course"><bdi>${esc(c.title)}</bdi></strong>
    <dl class="cert-details"><div><dt>المدرّس</dt><dd><bdi>${esc(c.teacherName)}</bdi></dd></div><div><dt>تاريخ الإصدار</dt><dd>${new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</dd></div></dl></div></article>
    <div class="row noprint" style="margin-top:12px"><button class="ok" data-act="print">حمّل الشهادة PDF</button><button class="sec back-nav" data-act="course" data-id="${esc(cid)}">رجوع</button></div><p class="mut noprint">هتفتح شاشة الطباعة: اختار "حفظ كـ PDF".</p>`;
}
