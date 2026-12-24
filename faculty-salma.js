import {SALMA_NARRATION} from './salma-lesson-credits.js?v=1';
// The virtual profile separates her own storytelling course and narration in Dina courses.
// Its private follow preference does not follow the course owner's real account.
const SALMA_COURSE='4CXViNK0uf3vdyBiR9TT';
const FIELD='followVirtualSalma';
export function salmaFaculty({F,db,auth,S,esc,offline,GR,sharing,say,render}){
 const actor=()=>!S.cached&&!offline()&&navigator.onLine&&auth.currentUser?.uid===S.user?.uid?S.user?.uid:null;
 const current=(uid,p)=>uid===actor()&&S.p===p&&(S.view==='studentfollows'||S.view==='faculty'&&S.p.staff==='salma');
 const ordinaryProfile=u=>F.doc(db,'users',u);
 function followButton(following,manage=false){return `<button type="button" class="${following?'sec':'ok'} bbb-salma-follow" data-act="salmaFacultyFollow" data-next="${following?'0':'1'}" aria-pressed="${following}">${following?(manage?'إلغاء المتابعة':'✓ بتتابع مس سلمى'):'متابعة مس سلمى'}</button>`;}
 const validCourse=c=>c?.published===true&&(!c.subject||c.subject==='english')&&sharing.schoolAllowed(c);
 const term=c=>String(c.term)==='1'?' · الترم الأول':String(c.term)==='2'?' · الترم الثاني':'';
 const info=c=>esc(GR[c.section]?.[c.grade]||'')+term(c);
 const count=n=>new Intl.NumberFormat('ar-EG').format(n);
 const creditCard=(id,c)=>`<article class="bbb-salma-credit" data-salma-credit="${id}"><a class="bbb-salma-course" href="?open=course&amp;c=${id}"><strong><bdi>${esc(c.title)}</bdi></strong><small>${info(c)}</small><span>افتح الكورس ←</span></a><button type="button" class="sec" data-act="salmaShowLessons" data-id="${id}" aria-expanded="false" aria-controls="salma-lessons-${id}">اعرض دروس مس سلمى في الكورس</button><div class="bbb-salma-lessons" id="salma-lessons-${id}" hidden></div></article>`;
 async function showLessons(id,button){
  const u=actor(),p=S.p,known=Object.hasOwn(SALMA_NARRATION,id)?SALMA_NARRATION[id]:null;
  if(!u||!current(u,p)||S.view!=='faculty'||!known||!button?.isConnected)return;
  const panel=button.closest('[data-salma-credit]')?.querySelector('.bbb-salma-lessons');if(!panel)return;
  const active=()=>current(u,p)&&button.isConnected;
  if(!panel.hidden){panel.hidden=true;button.setAttribute('aria-expanded','false');return;}
  panel.hidden=false;button.setAttribute('aria-expanded','true');
  if(panel.dataset.ready==='1')return;
  button.disabled=true;panel.innerHTML='<p role="status">بنحمّل الدروس…</p>';
  try{
   const course=await F.getDocFromServer(F.doc(db,'courses',id));
   if(!active())return;
   if(!validCourse(course.data())){panel.innerHTML='<p>الكورس مش متاح لحسابك دلوقتي.</p>';return;}
   const snapshot=await F.getDocsFromServer(F.collection(db,'courses',id,'lessons'));
   if(!active())return;
   const lessons=snapshot.docs.filter(s=>Object.hasOwn(known,s.id)&&s.data()?.videoUrl?.split('/').pop()===known[s.id]).sort((a,b)=>(a.data().order||0)-(b.data().order||0));
   panel.innerHTML=lessons.length?`<p role="status">عدد الدروس بصوت مس سلمى: ${count(lessons.length)}</p><ul>${lessons.map(s=>`<li><a href="?course=${id}&amp;lesson=${s.id}"><bdi>${esc(s.data().title)}</bdi> ←</a></li>`).join('')}</ul>`:'<p>مفيش دروس مؤكدة بصوت مس سلمى في الكورس ده حاليًا.</p>';
   panel.dataset.ready='1';
  }catch(e){if(active())panel.innerHTML='<p role="status">الدروس ما اتحمّلتش. اقفل القائمة وافتحها تاني.</p>';}
  finally{if(button.isConnected)button.disabled=false;}
 }
 async function view(){
  const u=actor(),p=S.p;
  if(!u)return {courses:null,credits:null,follow:''};
  const ids=Object.keys(SALMA_NARRATION);
  const [course,prof,...credits]=await Promise.allSettled([F.getDocFromServer(F.doc(db,'courses',SALMA_COURSE)),F.getDocFromServer(ordinaryProfile(u)),...ids.map(id=>F.getDocFromServer(F.doc(db,'courses',id)))]);
  if(!current(u,p))return {};
  const courseData=course.status==='fulfilled'?course.value.data():null;
  const c=validCourse(courseData)?courseData:null;
  const confirmed=prof.status==='fulfilled'&&prof.value.exists();
  const following=confirmed&&prof.value.data()?.[FIELD]===true;
  const result=course.status==='rejected'&&course.reason?.code!=='permission-denied'?null:[];
  if(c)result?.push(`<a class="bbb-salma-course" href="?open=course&amp;c=${SALMA_COURSE}"><strong><bdi>${esc(c.title)}</bdi></strong><small>${esc(GR[c.section]?.[c.grade]||'')}${String(c.term)==='1'?' · الترم الأول':String(c.term)==='2'?' · الترم الثاني':''}</small><span>افتح الكورس ←</span></a>`);
  const cards=credits.flatMap((r,i)=>r.status==='fulfilled'&&validCourse(r.value.data())?[creditCard(ids[i],r.value.data())]:[]);
  return {courses:result,credits:cards.length?cards:credits.some(r=>r.status==='rejected'&&r.reason?.code!=='permission-denied')?null:[],follow:confirmed?`<div class="bbb-salma-follow-wrap">${followButton(following)}<p>المتابعة بتتحفظ في حسابك. مش متابعة لحساب مدرس حقيقي.</p></div>`:'<p class="mut">المتابعة مش متاحة دلوقتي. جرّب تاني لما النت يرجع.</p>'};
 }
 async function manage(){
  const u=actor(),p=S.p;if(!u)return '';
  const s=await F.getDocFromServer(ordinaryProfile(u)).catch(()=>null);
  return current(u,p)&&s?.data()?.[FIELD]===true?`<section class="card bbb-salma-follow-wrap"><h3>الشخصيات التعليمية اللي بتتابعها</h3><p><a href="?open=faculty&amp;staff=salma">مس سلمى · اللغة الإنجليزية</a></p>${followButton(true,true)}</section>`:'';
 }
 async function toggle(d,button){
  const u=actor(),p=S.p;if(!u||!current(u,p)||!button?.isConnected||button.disabled||!['1','0'].includes(d.next))return;
  const want=d.next==='1', ref=ordinaryProfile(u);button.disabled=true;
  try{
   await F.runTransaction(db,async tx=>{if(!current(u,p))throw Error('view changed');const s=await tx.get(ref);if(!s.exists()||!current(u,p))throw Error('view changed');if((s.data()?.[FIELD]===true)!==want)tx.update(ref,{[FIELD]:want});},{maxAttempts:2});
   const confirmed=await F.getDocFromServer(ref);if(!current(u,p))return;if((confirmed.data()?.[FIELD]===true)!==want)throw Error('not saved');
   if(S.profile)S.profile={...S.profile,[FIELD]:want};say(want?'بتتابع مس سلمى دلوقتي.':'المتابعة اتلغت.',true);await render();
  }catch(e){if(current(u,p)){say('المتابعة ما اتغيرتش. اتأكد من النت وحاول تاني.',false);await render();}}
  finally{if(button.isConnected)button.disabled=false;}
 }
 return {view,manage,toggle,showLessons};
}
