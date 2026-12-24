// The virtual profile lists only the course explicitly published under Ms Salma's name.
// Its private follow preference does not follow the course owner's real account.
const SALMA_COURSE='4CXViNK0uf3vdyBiR9TT';
const FIELD='followVirtualSalma';
export function salmaFaculty({F,db,auth,S,esc,offline,GR,sharing,say,render}){
 const actor=()=>!S.cached&&!offline()&&navigator.onLine&&auth.currentUser?.uid===S.user?.uid?S.user?.uid:null;
 const current=(uid,p)=>uid===actor()&&S.p===p&&(S.view==='studentfollows'||S.view==='faculty'&&S.p.staff==='salma');
 const ordinaryProfile=u=>F.doc(db,'users',u);
 function followButton(following,manage=false){return `<button type="button" class="${following?'sec':'ok'} bbb-salma-follow" data-act="salmaFacultyFollow" data-next="${following?'0':'1'}" aria-pressed="${following}">${following?(manage?'إلغاء المتابعة':'✓ بتتابع مس سلمى'):'متابعة مس سلمى'}</button>`;}
 async function view(){
  const u=actor(),p=S.p;
  if(!u)return {courses:null,follow:''};
  const [course,prof]=await Promise.allSettled([F.getDocFromServer(F.doc(db,'courses',SALMA_COURSE)),F.getDocFromServer(ordinaryProfile(u))]);
  if(!current(u,p))return {};
  const info=course.status==='fulfilled'?course.value.data():null;
  const c=info?.published===true&&(!info.subject||info.subject==='english')&&sharing.schoolAllowed(info)?info:null;
  const confirmed=prof.status==='fulfilled'&&prof.value.exists();
  const following=confirmed&&prof.value.data()?.[FIELD]===true;
  const result=course.status==='rejected'&&course.reason?.code!=='permission-denied'?null:[];
  if(c)result?.push(`<a class="bbb-salma-course" href="?open=course&amp;c=${SALMA_COURSE}"><strong><bdi>${esc(c.title)}</bdi></strong><small>${esc(GR[c.section]?.[c.grade]||'')}${String(c.term)==='1'?' · الترم الأول':String(c.term)==='2'?' · الترم الثاني':''}</small><span>افتح الكورس ←</span></a>`);
  return {courses:result,follow:confirmed?`<div class="bbb-salma-follow-wrap">${followButton(following)}<p>المتابعة بتتحفظ في حسابك. مش متابعة لحساب مدرس حقيقي.</p></div>`:'<p class="mut">المتابعة مش متاحة دلوقتي. جرّب تاني لما النت يرجع.</p>'};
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
 return {view,manage,toggle};
}
