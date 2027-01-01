const validId = id => typeof id === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(id);
const kinds = { shareteacher:'teacher', sharedcourse:'course', sharedlesson:'course' };
export function readShareAddress(address) {
  const url=new URL(address);
  const t=url.searchParams.getAll('teacher'),c=url.searchParams.getAll('course'),l=url.searchParams.getAll('lesson');
  if(l.length) return l.length===1&&c.length===1&&t.length===0&&validId(c[0])&&validId(l[0])?{view:'sharedlesson',id:c[0],lid:l[0]}:null;
  if(t.length===1 && c.length===0 && validId(t[0])) return {view:'shareteacher',id:t[0]};
  if(c.length===1 && t.length===0 && validId(c[0])) return {view:'sharedcourse',id:c[0]};
  return null;
}
export function shareAddress(view,id,address=location.href,lid) {
  if(!Object.hasOwn(kinds,view) || !validId(id) || (view==='sharedlesson'&&!validId(lid))) return null;
  const url=new URL(address);
  url.search='';url.hash='';
  url.searchParams.set(kinds[view],id);
  if(view==='sharedlesson')url.searchParams.set('lesson',lid);
  return url;
}
export function updateShareAddress(view,id,lid) {
  const url=shareAddress(view,id,location.href,lid);
  const current=new URL(location.href);
  if(url) { if(url.href!==current.href) history.replaceState(history.state,'',url); return; }
  if(!current.searchParams.has('teacher') && !current.searchParams.has('course') && !current.searchParams.has('lesson')) return;
  current.searchParams.delete('teacher');current.searchParams.delete('course');current.searchParams.delete('lesson');
  history.replaceState(history.state,'',current);
}
const publicName = (value) => {
  const name=typeof value==='string'?value.trim():'';
  return name && name.length<=80 && !name.includes('@') && !/[0-9٠-٩۰-۹][0-9٠-٩۰-۹\s()+.-]{5,}/u.test(name)?name:'';
};
export function makeSharing({F,S,esc,go,dashboard,safeUrl}) {
  const {db,auth}=F;
  const uid=()=>!S.cached && S.user?.uid && S.user.uid===auth.currentUser?.uid ? S.user.uid : null;
  const teacher=()=>S.profile?.role==='teacher' && uid();
  const protectedAccess='<div class="card mut">اللينك مش متاح لحسابك. ممكن يكون الكورس اتشال، مش منشور، أو مش مناسب لنوع مدرستك.</div>';
  const returnHome='<button type="button" class="sec back-nav" data-act="nav" data-v="home">رجوع للكورسات</button>';
  const unavail=()=>'<h2>اللينك مش متاح</h2>'+protectedAccess+returnHome;
  const allPublished=async()=> (await F.getDocsFromServer(F.query(F.collection(db,'courses'),F.where('published','==',true)))).docs.map(s=>({...s.data(),id:s.id}));
  const schoolAllowed=c=>{
    const st=(!S.admin && S.profile?.role!=='teacher')?S.profile?.schoolType:null;
    return !st || !c.schoolTypes?.length || c.schoolTypes.includes(st) || c.teacherUid===uid();
  };
  let dialogState=null;
  const button=(kind,id,label)=>`<button type="button" class="sec sm" data-act="shareOpen" data-kind="${kind}" data-id="${esc(id)}">${label}</button>`;
  const profileButton = (teacherId,published) => published ? button('shareteacher',teacherId,'شارك صفحتي') : '<span class="mut">مشاركة الصفحة متاحة بعد نشر أول كورس.</span>';
  const courseButton = c => c?.published===true && c.teacherUid===S.user?.uid && S.profile?.role==='teacher' ? button('sharedcourse',c.id,'شارك الكورس') : '';
  const lessonPayloads=new WeakMap();
  const lessonButton=(c,l,enrolled)=>{
    const viewer=uid();if(!viewer||!((enrolled||c.teacherUid===viewer)&&schoolAllowed(c)&&validId(c.id)&&validId(l.id)))return '';
    if(c.published!==true)return c.teacherUid===viewer?'<button type="button" class="sec" disabled>شارك الدرس</button><span class="mut">الكورس لسه مسودة. المشاركة بتتاح بعد نشر الكورس.</span>':'';
    return `<button type="button" class="sec" style="min-height:44px" data-act="shareLessonNow" data-id="${esc(c.id)}" data-lid="${esc(l.id)}" disabled>شارك الدرس</button><span class="mut" data-lesson-share-check role="status">بنتأكد إن الدرس متاح للمشاركة…</span>`;
  };
  async function prepareLessonShare(el){
    if(!el)return;
    const viewer=uid(),params=S.p,{id,lid}=el.dataset;
    const current=()=>el.isConnected&&uid()===viewer&&S.p===params&&['lesson','sharedlesson'].includes(S.view)&&params.id===id&&params.lid===lid;
    if(!current())return;
    try{
      const result=await validateLesson(id,lid,current),url=shareAddress('sharedlesson',id,location.href,lid);
      if(!current())return;
      if(!result?.l||!url){el.parentElement.querySelector('[data-lesson-share-check]').textContent='المشاركة مش متاحة حاليًا. اتأكد إن الكورس منشور وحاول تاني.';return;}
      lessonPayloads.set(el,{viewer,params,payload:{title:String(result.l.title||'درس على Bit by Bit'),url:url.href}});
      el.disabled=false;el.parentElement.querySelector('[data-lesson-share-check]').hidden=true;
    }catch(_){if(current())el.parentElement.querySelector('[data-lesson-share-check]').textContent='المشاركة مش متاحة دلوقتي. اتأكد من النت وجرب تاني.';}
  }
  async function shareLessonNow(_,el){
    const state=lessonPayloads.get(el);
    if(!state||!el.isConnected||!navigator.onLine||uid()!==state.viewer||S.p!==state.params)return;
    const feedback=el.parentElement?.nextElementSibling;
    const notice=msg=>{if(el.isConnected&&feedback?.matches('[data-lesson-share-status]')){feedback.textContent=msg;feedback.hidden=false;clearTimeout(feedback.dismiss);feedback.dismiss=setTimeout(()=>{feedback.hidden=true;feedback.textContent='';},3800);}};
    const {payload}=state;
    if(typeof navigator.share==='function'&&(!navigator.canShare||navigator.canShare(payload))){
      try{await navigator.share(payload);}catch(e){if(e?.name!=='AbortError')notice('المشاركة مش متاحة دلوقتي.');}
      return;
    }
    try{await navigator.clipboard.writeText(payload.url);notice('اتنسخ اللينك');}
    catch(_){
      if(!el.isConnected||uid()!==state.viewer||S.p!==state.params)return;
      const box=document.createElement('input');box.readOnly=true;box.dir='ltr';box.value=payload.url;box.setAttribute('aria-label','رابط مشاركة الدرس');
      feedback?.after(box);box.focus();box.select();notice('حددنا الرابط. انسخه من قائمة الموبايل.');
    }
  }
  const fromServer=(...key)=>F.getDocFromServer(F.doc(db,...key));
  async function validateLesson(cid,lid,stillHere){
    const viewer=uid();if(!viewer||!validId(cid)||!validId(lid))return null;
    try {
      const cs=await fromServer('courses',cid), c=cs.data();
      if(!stillHere()||viewer!==uid()||c?.published!==true||!schoolAllowed(c))return null;
      if(c.teacherUid!==viewer){
        const en=await fromServer('enrollments',viewer+'_'+cid);
        if(!stillHere()||viewer!==uid())return null;
        if(!en.exists())return {enroll:true};
      }
      const ls=await fromServer('courses',cid,'lessons',lid);
      return viewer===uid()&&stillHere()&&ls.exists()?{c:{...c,id:cid},l:{...ls.data(),id:lid}}:null;
    }catch(e){if(e?.code==='permission-denied')return null;throw e;}
  }
  function enrollmentNeeded(cid){return `<div class="card mut">اشترك في الكورس مجانًا الأول عشان تفتح الدرس المتشارك معاك.</div><button class="sec" type="button" data-act="shareCourseView" data-id="${esc(cid)}">افتح الكورس</button>`;}
  const teacherCard=async id=>(await F.getDocFromServer(F.doc(db,'bbbTeacherDirectory',id))).data();
  const publishedBy=async id=>(await F.getDocsFromServer(F.query(F.collection(db,'courses'),F.where('published','==',true),F.where('teacherUid','==',id)))).docs.map(c=>({...c.data(),id:c.id}));
  const profile=()=>import('./learning-shared-teacher.js?v=teacher-page-2').then(m=>m.sharedTeacher({S,uid,validId,unavail,publishedBy,teacherCard,schoolAllowed,publicName,esc,returnHome,follow:dashboard?.directoryFollowControl,F,db,safeUrl}));
  function shareCourseView(d) { if(validId(d.id)) go('sharedcourse',{id:d.id}); }
  async function shareOpen(d) {
    if(d.kind==='sharedlesson')return;
    const identity=teacher;
    const id=identity(),initialView=S.view,initialParams=S.p;
    const current=()=>identity()===id&&S.view===initialView&&S.p===initialParams;
    const url=shareAddress(d.kind,d.id,location.href,d.lid);
    if(!id || !url) return;
    let title;
    if(d.kind==='shareteacher') {
      if(d.id!==id || initialView!=='teach') return;
      const own=(await F.getDocsFromServer(F.query(F.collection(db,'courses'),F.where('teacherUid','==',id)))).docs.map(x=>x.data()).filter(c=>c.published===true);
      if(!own.length) return;
      const name=own.map(c=>publicName(c.teacherName)).find(Boolean);
      title=name?'كورسات '+name:'صفحة المدرس على Bit by Bit';
    } else {
      const c=(await F.getDocFromServer(F.doc(db,'courses',d.id))).data();
      if(!c || c.published!==true || c.teacherUid!==id) return;
      title=c.title || 'كورس على Bit by Bit';
    }
    if(!current()) return;
    dialogState?.el.remove();
    const dlg=document.createElement('dialog');dlg.className='dash-dialog shared-dialog';const label=d.kind==='shareteacher'?'مشاركة صفحة المدرس':'مشاركة الكورس';dlg.setAttribute('aria-label',label);
    dlg.innerHTML=`<div class="dash-heading"><h2>${label}</h2><button type="button" class="sec sm" data-act="shareClose">قفل</button></div><p class="shared-name"><bdi dir="auto">${esc(title)}</bdi></p><p class="mut">اللينك بيفتح صفحة الطالب بعد تسجيل الدخول، من غير ما يغيّر الصلاحيات.</p><label>الرابط<input readonly dir="ltr" name="shareUrl" aria-label="رابط المشاركة" value="${esc(url.href)}"></label><div class="row">${typeof navigator.share==='function'?'<button type="button" data-act="shareSend">مشاركة</button>':''}<button type="button" class="sec" data-act="shareCopy">انسخ الرابط</button></div><p role="status" class="mut" data-share-status></p>`;
    document.getElementById('app').append(dlg);
    dialogState={el:dlg,payload:{title:String(title),url:url.href},uid:id,identity};
    dlg.addEventListener('close',()=>dlg.remove(),{once:true});dlg.showModal();
  }
  const ready=()=>dialogState?.el.open && dialogState.el.isConnected && dialogState.identity()===dialogState.uid ? dialogState : null;
  function report(d,msg) { d.el.querySelector('[data-share-status]').textContent=msg; }
  async function shareSend() {
    const d=ready();if(!d)return;
    try { await navigator.share(d.payload); }
    catch(e) { if(e.name!=='AbortError') report(d,'المشاركة مش متاحة هنا. تقدر تنسخ الرابط.'); }
  }
  async function shareCopy() {
    const d=ready();if(!d)return;
    try { await navigator.clipboard.writeText(d.payload.url);report(d,'الرابط اتنسخ.'); }
    catch(e) { const i=d.el.querySelector('[name=shareUrl]');i.focus();i.select();report(d,'حددنا الرابط. انسخه من قائمة الموبايل.'); }
  }
  function shareClose(){ready()?.el.close();}
  return {profile,unavail,schoolAllowed,profileButton,courseButton,lessonButton,prepareLessonShare,validateLesson,enrollmentNeeded,actions:{shareLessonNow,shareOpen,shareClose,shareSend,shareCopy,shareCourseView}};
}
