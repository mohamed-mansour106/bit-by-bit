import {servicesCards} from '../services-cards.js?v=2';
import {start} from './start.js?v=audit-fixes-1';
import {F,db,auth,esc,schoolFeatures,colSnap,lessonsOf,star,saveCopy,readCopy,isOffline,schoolAllowed} from './shared.js?v=independent-install-1';
import {myCoursesView} from '../learning-mine.js?v=today-step-1';
import {todayCard} from './today.js?v=audit-fixes-1';
const link=u=>typeof u==='string'&&/^https:\/\//i.test(u)?u:'';
start('mine',S=>{
 const savedHtml=()=>{
  const rows=(Array.isArray(S.profile?.saved)?S.profile.saved:[]).slice(0,100);
  const items=rows.map(x=>x.t==='c'&&typeof x.k==='string'?`<div class="card click" data-act="course" data-id="${esc(x.k.slice(2))}"><b>${esc(x.title)}</b><span class="tag">كورس</span>${star(S,x.k,'c',x.title)}</div>`:link(x.url)?`<div class="card"><b>${esc(x.title)}</b><span class="tag">${x.t==='b'?'كتاب':'ملخص'}</span><div class="brow"><a class="booklink" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">افتح من المصدر</a>${star(S,x.k,x.t,x.title,x.url)}</div></div>`:'').join('');
  return '<h2>المحفوظات</h2>'+(items||'<div class="card mut">لسه ما حفظتش حاجة. دوس "☆ حفظ" على أي كورس أو كتاب أو ملخص.</div>');
 };
 const dashboard={manageLink:()=>'<div class="card"><button type="button" class="sec" data-act="nav" data-v="studentfollows">المدرسون اللي بتتابعهم</button></div>'};
 async function view(valid){
  if(isOffline()){const copy=readCopy(S,'mine');return copy?(await import('../learning-offline-mine.js?v=1')).mineCopyView(copy,esc):'<p class="card mut">كورساتي لسه ما اتحفظتش على الجهاز. افتحه بالنت الأول.</p><button class="sec" data-act="nav" data-v="offline">دروسي أوفلاين</button>';}
  return myCoursesView({S,F,db,auth,colSnap,lessonsOf,eid:cid=>S.user.uid+'_'+cid,savedHtml,dashboard,esc,sharing:{schoolAllowed:c=>schoolAllowed(S,c)||c.teacherUid===S.user.uid},saveMineCopy:(uid,copy)=>{if(valid()&&uid===S.user.uid)saveCopy(S,'mine',copy);},maySnapshot:true,renderToday:todayCard,schoolFeatures:()=>schoolFeatures(S)+(S.profile?.role==='student'&&!S.cached?servicesCards('mine','student'):'')});
 }
 return {view};
});
