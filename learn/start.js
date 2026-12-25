import {clearStudy} from './study/store.mjs?v=1';
import {F,auth,db,esc,header,nav,learn,legacy,parseList,isOffline,same,ST,LV,clearCopies} from './shared.js?v=independent-install-1';
const renderError='حصلت مشكلة في التحميل. جرّب تاني أو افتح النسخة الحالية.';
const validId=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(x);
export function start(view,create){
 const $app=document.querySelector('#app'), boot=$app.querySelector('[data-learn-loading]')?.cloneNode(true), here=new URL(location.href),filters=view==='list'?parseList(here):{section:'all',grade:'all',subject:'all'};
 const S={user:null,profile:null,admin:false,view,p:{},...filters,filter:'all',teacher:'all',fo:{},q:'',msg:'',good:false};
 let ticket=0,sessionTicket=0,first=true,closed=false,waiting=false;
 let motionPromise;
 const motion=()=>motionPromise??=import('../learning-motion.js?v=1').catch(()=>null);
 function pending(view,current){if($app.querySelector('[data-learn-loading]'))return()=>{};let alive=true,stop=()=>{};const offline=isOffline();void motion().then(m=>{if(m&&alive&&current())stop=m.begin(offline?'cache':view,{offline,current});});return()=>{alive=false;stop();};}
 const page=create(S),move=u=>{if(u.href!==location.href)location.assign(u.href);};
 const returnUrl=()=>legacy(view==='home'||!filters?null:view,{classic:'1',...(view==='list'&&filters?{level:S.section,grade:S.grade==='all'?null:S.grade,subject:S.subject==='all'?null:S.subject}:{})});
 const fallback=()=>`<a class="sec sm" data-classic-fallback href="${esc(returnUrl())}">افتح النسخة الحالية</a>`;
 const recovery=()=>header(S)+status(renderError,'alert')+fallback();
 const valid=(n,uid)=>!closed&&n===ticket&&same(S,uid);
 const status=(msg,aria='status')=>`<p class="card mut" role="${aria}">${esc(msg)}</p>`;
 const say=(msg,good=false)=>{S.msg=msg;S.good=good;};
 const guest=()=>header(S)+(isOffline()?'<section class="card" data-offline-guest><h2>إنت أوفلاين</h2><p>محتاج اتصال عشان تسجّل الدخول لأول مرة.</p><button type="button" data-act="reload">جرّب تاني</button></section>':`<section class="card" data-learn-guest><h2>سجّل دخولك أولًا</h2><a class="bbb-home-cta" href="${esc(returnUrl())}">الدخول من التطبيق</a></section>`);
 async function draw(){
  const n=++ticket,uid=S.user?.uid;
  if(!uid||!same(S,uid)){$app.innerHTML=guest();return;}
  if(!filters){$app.innerHTML=header(S)+status('رابط قائمة الكورسات مش صحيح.','alert')+fallback()+nav(S);return;}
  if(view==='mine'&&S.profile?.role!=='student'){$app.innerHTML=header(S)+status('القسم ده للطلاب بس.')+fallback()+nav(S);return;}
  let body,failed=false;const stop=pending(view,()=>valid(n,uid));try{body=await page.view(()=>valid(n,uid));}catch(e){if(valid(n,uid)&&['permission-denied','unauthenticated'].includes(e?.code))clearCopies();body=status(renderError,'alert')+fallback();failed=true;}finally{stop();}
  if(!valid(n,uid))return;
  $app.innerHTML=header(S)+(S.msg?`<div class="msg ${S.good?'good':''}" role="status">${esc(S.msg)}</div>`:'')+body+nav(S);
  void motion().then(m=>{if(m&&valid(n,uid))m.settle($app,[view,S.section,S.grade,S.subject].join(':'),{error:failed});});
  page.mount?.($app,()=>valid(n,uid));
  if(view==='list')applySearch();
  if(first){first=false;performance.mark('bbb-learn-content-ready');if(!isOffline()&&'serviceWorker' in navigator){const install=()=>navigator.serviceWorker.register(new URL('./sw.js',import.meta.url)).catch(()=>{});if('requestIdleCallback' in window)window.requestIdleCallback(install,{timeout:1800});else setTimeout(install,1200);}}
 }
 function retire(){ticket++;sessionTicket++;if(motionPromise)void motionPromise.then(m=>m?.stop());$app.replaceChildren();}
 const CK='bbb_last_user',PID='bbb_learn_role_v1';
 const deadline=setTimeout(()=>{if(!S.user&&!closed&&$app.querySelector('[data-session-loading]'))$app.innerHTML=recovery();},8500);
 async function session(u){
   closed=false;const seq=++sessionTicket;ticket++;page.reset?.();S.user=null;S.profile=null;S.admin=false;S.p={};S.msg='';
   if(boot){const loading=$app.querySelector('[data-learn-loading]')||boot.cloneNode(true);loading.dataset.sessionLoading='';loading.querySelector('[data-classic-fallback]').href=returnUrl().href;if(!loading.isConnected)$app.replaceChildren(loading);}
   else $app.innerHTML='<p class="card mut" role="status" data-session-loading>جاري التحميل…</p>'+fallback();
   if(!u){if(motionPromise)void motionPromise.then(m=>m?.stop());clearTimeout(deadline);clearCopies();try{localStorage.removeItem(PID);}catch{}$app.innerHTML=guest();return;}
   let last=null;try{last=JSON.parse(localStorage.getItem(PID)||localStorage.getItem(CK)||'null');}catch{}
   if(last?.uid&&last.uid!==u.uid){clearCopies();clearStudy(localStorage,last.uid);}
   const current=()=>seq===sessionTicket&&!closed&&auth.currentUser?.uid===u.uid;
   if(isOffline()){
     if(!current())return;
     S.user=u;S.profile=last?.uid===u.uid?{role:last.profile?.role}:null;await draw();return;
   }
   try{
     page.prepare?.(u.uid);
     const stop=pending('profile',current);
     let p,settings;try{[p,settings]=await Promise.all([F.getDocFromServer(F.doc(db,'users',u.uid)),F.getDoc(F.doc(db,'settings','app'))]);}finally{stop();}
     if(!current())return;
     if(!p.exists()){clearCopies();$app.innerHTML=guest();return;}
     S.user=u;S.profile=p.data();S.admin=settings.data()?.adminUid===u.uid;
     if(S.admin||S.profile.role==='teacher')clearCopies();
     try{localStorage.setItem(PID,JSON.stringify({uid:u.uid,profile:{role:S.profile.role}}));}catch{}
     await draw();
   }catch(e){if(current()){if(['permission-denied','unauthenticated'].includes(e?.code))clearCopies();$app.innerHTML=recovery();}}
 }
 F.onAuthStateChanged(auth,session);
 window.addEventListener('pagehide',()=>{closed=true;retire();});
 window.addEventListener('pageshow',e=>{if(e.persisted)void session(auth.currentUser);});
 window.addEventListener('online',()=>{if(waiting)return;if(isOffline())location.reload();else void session(auth.currentUser);});
 window.addEventListener('offline',()=>{if(!waiting)void session(auth.currentUser);});
 const guarded=()=>same(S,S.user?.uid)&&!isOffline();
 const cleanView=x=>['books','sums','games','offline','faculty','series','exam','teach','admin','classrooms','appointments','teacherappointments','studentfollows'].includes(x);
 const navigate=v=>{if(v==='home'&&view==='home')return scrollTo({top:0,behavior:'auto'});if(v==='home'||v==='mine'&&S.profile?.role==='student')return move(learn(v));if(v==='mine')return move(legacy('mine',{classic:'1'}));if(cleanView(v))return move(legacy(v));};
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();S.installPrompt=e;if(S.user&&!document.querySelector('dialog[open]'))void draw();});
 window.addEventListener('appinstalled',()=>{S.installPrompt=null;if(S.user)void draw();});
 function applySearch(){const q=S.q.trim().toLowerCase();for(const tile of $app.querySelectorAll('#clist [data-text]'))tile.hidden=!!q&&!tile.dataset.text.includes(q);const list=$app.querySelector('#clist');let note=$app.querySelector('[data-no-search-match]');if(!note&&list){note=document.createElement('p');note.className='card mut';note.dataset.noSearchMatch='';note.textContent='مفيش كورس بالاسم ده.';list.after(note);}if(note)note.hidden=[...list.children].some(el=>!el.hidden);}
 $app.addEventListener('input',event=>{if(event.target.id!=='q')return;S.q=event.target.value;applySearch();});
 $app.addEventListener('submit',async e=>{const f=e.target.closest('form[data-form=accountProfile]');if(!f)return;e.preventDefault();if(!guarded()||view!=='mine'||S.profile?.role!=='student')return;const m=await import('../teacher-account-profile.js?v=2');await m.saveAccountProfile(f,{F,auth,db,S,say,render:draw});});
 $app.addEventListener('click',async e=>{
  const link=e.target.closest('a[href^="?open=faculty"]');if(link){e.preventDefault();const u=new URL(link.href),id=u.searchParams.get('staff');return move(legacy('faculty',id&&/^[a-z]{2,20}$/.test(id)?{staff:id}:{}));}
  const b=e.target.closest('[data-act]');if(!b||!$app.contains(b))return;
  const d=b.dataset,a=d.act,v=d.v;
  if(a==='nav')return navigate(v);
  if(a==='openGrades'&&['foundation','primary','prep','secondary'].includes(v))return move(legacy(null,{stage:v}));
  if(a==='section')return v==='all'?move(learn('home')):(parseList(learn('list',{level:v}))?move(learn('list',{level:v})):null);
  if(a==='goback')return S.grade&&S.grade!=='all'?move(legacy('subjects',{level:S.section,grade:S.grade})):move(learn('home'));
  if(a==='course'&&validId(d.id))return move(legacy('course',{c:d.id}));
  if(a==='lesson'&&validId(d.id)&&validId(d.lid))return move(legacy('lesson',{c:d.id,l:d.lid}));
  if(a==='teacherRailOpen'&&validId(d.id))return move(legacy(null,{teacher:d.id}));
  if(a==='openFaculty')return move(legacy('faculty'));
  if(a==='retryOnline'||a==='homeRetry'||a==='reload')return location.reload();
  if(a==='offlineHomeShelf')return move(legacy('offline'));
  if(a==='stedit'&&view==='mine'&&guarded()&&S.profile?.role==='student'&&!S.admin){S.stEdit=!S.stEdit;return draw();}
  if(a==='ioshide'){S.iosHintOff=true;return draw();}
  if(a==='install'){const prompt=S.installPrompt;if(!prompt)return;S.installPrompt=null;try{await prompt.prompt();await prompt.userChoice;}catch{}return draw();}
  if(a==='fbox'&&['level','teacher'].includes(v)){S.fo[v]=!S.fo[v];return draw();}
  if(a==='filter'&&(v==='all'||Object.hasOwn(LV,v))){S.filter=v;return draw();}
  if(a==='teacher'&&typeof v==='string'&&v.length<=100){S.teacher=v;return draw();}
  if(waiting||!same(S,S.user?.uid))return;
  if(a==='logout'){
   const uid=S.user.uid;waiting=true;
   try{const [{localLessons},{localCourses},{localPdfs}]=await Promise.all([import('../offline.js?v=maple-e02-1'),import('../learning-offline-course.js?v=1'),import('../learning-offline-pdf.js?v=1')]);retire();clearCopies();clearStudy(localStorage,uid);try{localStorage.removeItem(CK);localStorage.removeItem(PID);}catch{}const acc=()=>uid;await Promise.allSettled([localLessons({uid:acc,esc}).clear(uid),localCourses({uid:acc}).clear(uid),localPdfs({uid:acc}).clear(uid)]);await F.signOut(auth);location.replace(legacy().href);}catch{waiting=false;void session(auth.currentUser);}return;
  }
  if(!guarded())return;
  const uid=S.user.uid,ref=F.doc(db,'users',uid);waiting=true;
  try{
   if(a==='schooltype'&&view==='mine'&&Object.hasOwn(ST,v)&&S.profile.role==='student'&&!S.admin){await F.updateDoc(ref,{schoolType:v});if(!same(S,uid))return;S.profile.schoolType=v;S.stEdit=false;clearCopies();say('اتحفظ: مدرسة '+ST[v],true);}
   else if(a==='askteacher'&&view==='mine'&&!S.admin&&S.profile.role==='student'&&!S.profile.wantsTeacher){if(!confirm('إرسال طلب تفعيل مدرس؟ بعد الموافقة، اسمك وصورتك الرمزية بيتضافوا للدليل لو الاسم مناسب. الدليل بيعرض مواد كورساتك المنشورة كمان. تقدر تخفي حسابك من الدليل.'))return;const {teacherDirectoryName}=await import('../real-teachers.js?v=directory-3d-1');if(!same(S,uid))return;await F.updateDoc(ref,{wantsTeacher:true,...(teacherDirectoryName(S.profile.name)?{directoryConsent:true}:{})});if(!same(S,uid))return;S.profile.wantsTeacher=true;say('طلبك اتبعت للإدارة. هيتفعل حسابك كمدرس بعد الموافقة.',true);}
   else if(a==='save'&&typeof d.k==='string'&&d.k.length<=1024&&['c','b','s'].includes(d.t)){const cur=Array.isArray(S.profile.saved)?S.profile.saved:[],has=cur.some(x=>x.k===d.k);if(!has&&cur.length>=100){say('وصلت الحد الأقصى (100 عنصر محفوظ).');return draw();}const saved=has?cur.filter(x=>x.k!==d.k):[...cur,{k:d.k,t:d.t,title:d.ti||'',url:d.u||''}];await F.updateDoc(ref,{saved});if(!same(S,uid))return;S.profile.saved=saved;}
   else return;
   const scroll=scrollY;await draw();scrollTo(0,scroll);
  }catch{if(same(S,uid)){say('مقدرناش نتأكد من الحفظ. جرّب تاني.');await draw();}}
  finally{waiting=false;}
 });
}
