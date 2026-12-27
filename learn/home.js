import {servicesCards} from '../services-cards.js?v=2';
import {start} from './start.js?v=audit-fixes-1';
import {F,db,esc,SEC,schoolFeatures,colSnap,lessonsOf,readCopy,saveCopy,saveHome,schoolAllowed,same,isOffline,clearCopies,listScaffold} from './shared.js?v=independent-install-1';
import {facultyDirectoryButton,homeFacultyFallback} from '../home-faculty-row.js?v=4';
import {teacherRailSlot,hydrateTeacherRail,mountTeacherRail} from '../teacher-strip.js?v=home-saved-avatar-1';
import {watchAndFollow} from '../growth-pilot.js?v=20261218a';
import {walkthroughCard} from '../home-walkthrough.js';
start('home',S=>{
const offlineFor=isOffline,readMineCopy=()=>readCopy(S,'mine');
const palettes=[['#4f8cff','#f3ad7d','#0b1220','#ffd27a'],['#34d399','#b97452','#0b1220','#e8eefc'],['#e8412c','#e4a17c','#121c33','#4f8cff'],['#4f8cff','#b87353','#0b1220','#ffd27a']];
function homeArt(n=0,hero=false){const [cloth,skin,hair,book]=palettes[n%4];return `<svg class="bbb-home-art" viewBox="0 0 156 124" aria-hidden="true"><ellipse cx="77" cy="115" rx="65" ry="6" fill="#0b1220" opacity=".66"/><circle cx="77" cy="60" r="45" fill="${hero?'#243257':'#1b2a4d'}" opacity=".52"/><path d="M24 55h14m-7-7v14m86-26h14m-7-7v14" stroke="${hero?'#9fb0d6':'#4f8cff'}" stroke-width="2.2" stroke-linecap="round"/><path d="M43 114v-11c0-18 11-31 31-32h12c19 1 31 13 31 29v14z" fill="${cloth}"/><path d="M59 68l-7 13v31m47-44 8 13v31" stroke="#0e1730" stroke-width="6" opacity=".28"/><path d="M69 61h19v18l-9 7-10-7z" fill="${skin}"/><path d="M54 42c0-18 10-29 26-29 18 0 26 12 26 29v17H54z" fill="${hair}"/><ellipse cx="56" cy="49" rx="5" ry="7" fill="${skin}"/><ellipse cx="103" cy="49" rx="5" ry="7" fill="${skin}"/><rect x="59" y="27" width="41" height="44" rx="18" fill="${skin}"/><path d="M57 44c-5-12 2-28 17-30 17-3 28 4 30 22-11 3-22-3-24-10-4 11-16 12-23 18z" fill="${hair}"/><circle cx="70" cy="47" r="2" fill="#0b1220"/><circle cx="88" cy="47" r="2" fill="#0b1220"/><path d="M75 56q4 5 8 0" stroke="#3a1d1d" stroke-width="1.8" stroke-linecap="round" fill="none"/>${n%2===0?`<path d="M65 43h11v8H65zm18 0h11v8H83zm-7 3h7" fill="none" stroke="${hair}" stroke-width="1.3"/>`:``}<path d="M51 87l24 7 29-8v24l-29 8-24-7z" fill="${book}"/><path d="M75 94v24m-21-23 14 4m11 0 19-6" stroke="#e8eefc" stroke-width="1.5" opacity=".7"/><ellipse cx="52" cy="105" rx="5" ry="7" fill="${skin}"/><ellipse cx="102" cy="105" rx="5" ry="7" fill="${skin}"/></svg>`;}
const homeStages = [
  ['foundation','تأسيس','ابدأ من الصفر'], ['primary','المرحلة الابتدائية','من أولى لسادسة'],
  ['prep','المرحلة الإعدادية','من أولى لتالتة'], ['secondary','المرحلة الثانوية','من أولى لتالتة']
];
const homeIcons={play:'M4 5h16v14H4z M10 9l5 3-5 3z',book:'M12 6C8 3 4 4 4 5v14c3-2 6-1 8 1 2-2 5-3 8-1V5c0-1-4-2-8 1v14',note:'M6 3h9l4 4v14H6zM9 12h7m-7 4h7',game:'M4 9h16l2 8-3 2-4-4H9l-4 4-3-2zM7 11v5m-2.5-2.5h5m5.5 0h.01m3 0h.01',download:'M12 4v11m-4-4 4 4 4-4M5 17v3h14v-3',skills:'M4 5h16v10H9l-5 4V5zm4 5h8m-8 3h5',series:'M4 7h16v13H4zM7 4h10m-7 7 5 3-5 3z',exam:'M7 5h10a2 2 0 0 1 2 2v13H5V7a2 2 0 0 1 2-2zm2-2h6v4H9zm0 10 2 2 4-4'};
const homeIcon = name => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${homeIcons[name]}"/></svg>`;
function redesignedHome(n, next, support, rail) {
  const stage = ([id,title,sub],i) => `<button type="button" class="bbb-home-stage" data-act="openGrades" data-v="${id}"><b>${title}</b><small>${sub} · <bdi>${n(id)} كورس</bdi></small>${homeArt(i)}</button>`;
  const tile = (view,label,icon) => `<button type="button" class="bbb-home-tile" data-act="nav" data-v="${view}"><span>${homeIcon(icon)}</span><b>${label}</b></button>`;
  const nextTile = next ? `<button type="button" class="bbb-home-next" data-act="lesson" data-id="${esc(next.cid)}" data-lid="${esc(next.lid)}"><span>${homeIcon('play')}</span><span><b>الدرس التالي</b><small dir="auto">${esc(next.title)}</small></span></button>` : `<button type="button" class="bbb-home-next" data-act="nav" data-v="mine"><span>${homeIcon('play')}</span><span><b>كورساتي</b><small>تابع دروسك وتقدّمك</small></span></button>`;
  const feature = (view,label,icon,{sub='',action='nav',wide=false}={}) => `<button type="button" class="${wide?'bbb-home-next':'bbb-home-tile'} bbb-home-feature" data-act="${action}" data-v="${view}"><span>${homeIcon(icon)}</span><span class="bbb-feature-label"><b>${label}</b>${sub?`<small dir="auto">${sub}</small>`:''}</span></button>`;
  return `<main class="bbb-home"><section class="bbb-subject-banner" aria-labelledby="bbb-home-title"><div><p class="bbb-home-tag">تعلّم مع <bdi>Bit by Bit</bdi></p><h1 id="bbb-home-title">كل مادة، خطوة بخطوة</h1><p class="bbb-banner-caption">اختار صفك وابدأ بالمواد المتاحة.</p><a class="bbb-home-cta" href="#bbb-home-stages">اختار صفك</a></div><img src="subject-banner-mentor.webp" alt="" width="164" height="200" fetchpriority="high"></section>
    ${walkthroughCard()}
    <section class="card bbb-home-teachers" aria-label="المدرسين">${rail||homeFacultyFallback()}${facultyDirectoryButton()}</section>
    ${S.profile?.role&&!S.cached?schoolFeatures(S):''}
    <section aria-labelledby="bbb-home-stages"><div class="bbb-home-heading"><h2 id="bbb-home-stages" tabindex="-1">المراحل التعليمية</h2><small>مواد مختلفة · من التأسيس للثانوي</small></div><div class="bbb-home-stages">${homeStages.map(stage).join('')}</div></section>
    <a class="bbb-home-study-link" href="${esc(location.pathname+location.search)}#bbb-home-continue">كمّل مذاكرتك ↓</a>
    <section aria-labelledby="bbb-home-continue"><div class="bbb-home-heading"><h2 id="bbb-home-continue" tabindex="-1">أكمل التعلّم</h2><a href="${esc(location.pathname+location.search)}#bbb-home-features">كل الخصائص</a></div>${nextTile}<div class="bbb-home-shortcuts">${tile('books','الكتب','book')}${tile('sums','الملخصات','note')}${tile('games','الألعاب','game')}${!S.cached&&!offlineFor()?tile('offline','دروسي أوفلاين','download'):''}</div></section>
    <section aria-labelledby="bbb-home-features"><div class="bbb-home-heading"><h2 id="bbb-home-features" tabindex="-1">كل الخصائص</h2></div><div class="bbb-home-features">${feature('skills',SEC.skills,'skills',{action:'section',sub:`${n('skills')} كورس`})}${feature('series','المسلسلات','series')}${n('none')?feature('none','كورسات تانية','book',{action:'section',sub:`${n('none')} كورس`}):''}${feature('exam','اختبار تحديد المستوى','exam',{sub:'English Exam',wide:true})}</div>${support}</section>
    ${S.profile?.role&&!S.cached?servicesCards('home',S.admin?'admin':S.profile?.role):''}
    ${watchAndFollow()}</main>`;
}

function offlineHome(copy) {
  const action=(v,t)=>`<button class="sec" type="button" data-act="nav" data-v="${v}">${t}</button>`;
  const cachedFaculty=(()=>{const rows=Array.isArray(copy?.teachers)?copy.teachers.filter(t=>t&&t.published===true&&typeof t.teacherUid==='string'&&typeof t.teacherName==='string'&&t.teacherName.trim()):[];return S.user?.uid&&rows.length?teacherRailSlot(rows,esc):'';})();
  const stamp=copy?new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium'}).format(copy.at):'';
  const note=copy?'تقدر تتصفح اللي اتحفظ من آخر اتصال. فتح كورس أو درس جديد محتاج نت.':'تقدر تفتح الدروس اللي حفظتها والأدوات المتاحة من غير نت. الكورسات هتظهر لما النت يرجع.';
  return `<main class="bbb-home" ${copy?'data-home-saved':'data-home-offline-shell'}><section class="bbb-subject-banner" aria-labelledby="bbb-home-title"><div><p class="bbb-home-tag">الصفحة الرئيسية</p><h1 id="bbb-home-title">كل مادة، خطوة بخطوة</h1><p class="bbb-banner-caption">${copy?'نسخة محفوظة · '+esc(stamp):'الرئيسية أوفلاين'}</p></div><img src="subject-banner-mentor.webp" alt="" width="164" height="200"></section>
    <section class="card bbb-home-teachers" aria-label="المدرسين">${cachedFaculty||homeFacultyFallback()}${facultyDirectoryButton()}</section>
    <div class="card" role="status"><b>${copy?'بتشوف آخر نسخة محفوظة':'النت مش متصل'}</b><div class="mut">${note}</div><button class="bbb-home-next" type="button" data-act="offlineHomeShelf"><span>${homeIcon('download')}</span><span><b>دروسي أوفلاين</b><small>افتح الدروس اللي اتحفظت على الجهاز</small></span></button>${navigator.onLine?'<button class="sec sm" type="button" data-act="homeRetry">حاول تحدّث الصفحة</button>':''}</div>
    ${copy?servicesCards('home',S.admin?'admin':S.profile?.role):''}
    <section aria-labelledby="bbb-home-stages"><div class="bbb-home-heading"><h2 id="bbb-home-stages">المراحل التعليمية</h2></div><div class="bbb-home-stages">${homeStages.map(([id,title,sub],i)=>copy?.school?`<button class="bbb-home-stage" type="button" data-act="openGrades" data-v="${id}"><b>${title}</b><small>${sub} · ${copy.counts[id]} كورس</small>${homeArt(i)}</button>`:`<div class="bbb-home-stage"><b>${title}</b><small>${sub}</small>${homeArt(i)}</div>`).join('')}</div></section>
    <div class="row" style="margin-top:12px">${action('games','الألعاب')}${action('series','المسلسلات')}${action('exam','اختبار تحديد المستوى')}${copy?.school?action('books','الكتب')+action('sums','الملخصات'):''}${readMineCopy(S.user?.uid)?action('mine','كورساتي'):''}</div></main>`;
}

async function view(valid){
    if(isOffline())return offlineHome(readCopy(S,'home'));
    const uid=S.user.uid,scoped=S.profile.role==='student'&&!S.admin;
    const q=F.query(F.collection(db,'courses'),F.where('published','==',true));
    const catalog=scoped?F.getDocsFromServer(q).then(s=>s.docs.map(d=>({id:d.id,...d.data()}))):colSnap(q);
    const en=colSnap(F.query(F.collection(db,'enrollments'),F.where('uid','==',uid))).catch(()=>[]);
    const self=scoped?F.getDocFromServer(F.doc(db,'users',uid)).catch(()=>null):null;
    let all,enrolled;
    try{[all,enrolled]=await Promise.all([catalog,en]);}catch(e){if(!valid())return '';if(['permission-denied','unauthenticated'].includes(e?.code))clearCopies();throw e;}
    if(!valid())return '';
    const vis=all.filter(c=>schoolAllowed(S,c));let next=null;
    for(const e of enrolled.slice(0,3)){
      if(!valid())return '';if(!vis.some(c=>c.id===e.courseId))continue;
      const [ls,pr]=await Promise.all([lessonsOf(e.courseId),F.getDoc(F.doc(db,'progress',uid+'_'+e.courseId))]);
      const done=pr.data()?.done||[],l=ls.find(x=>!done.includes(x.id));if(l){next={cid:e.courseId,lid:l.id,title:l.title};break;}
    }
    if(scoped)void self.then(fresh=>{if(!valid())return;const data=fresh?.data();if(data?.role==='student'&&data.schoolType===S.profile.schoolType)saveHome(S,vis,data.schoolType);else if(fresh?.exists()===false||data)clearCopies();});
    const n=k=>vis.filter(c=>k==='none'?!Object.hasOwn(SEC,c.section):c.section===k).length;
    return redesignedHome(n,next,listScaffold(S),teacherRailSlot(vis,esc));
}
let jumpedToGrades=false,servicesWorkerStarted=false;
function mount(root,valid){
 if(!servicesWorkerStarted&&!isOffline()&&'serviceWorker' in navigator&&root.querySelector('[data-bbb-services]')){
  servicesWorkerStarted=true;
  navigator.serviceWorker.register(new URL('../sw.js',import.meta.url)).catch(()=>{servicesWorkerStarted=false;});
 }
 if(!jumpedToGrades&&location.hash==='#bbb-home-stages'){
  const heading=root.querySelector('#bbb-home-stages');
  if(heading){jumpedToGrades=true;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});}
 }
 const uid=S.user?.uid;mountTeacherRail(root);

 hydrateTeacherRail(root,esc,uid,S.profile?.role,async()=>{if(isOffline())return new Set(readCopy(S,'follows')?.ids||[]);if(!valid())return null;
 const snap=await F.getDocsFromServer(F.collection(db,'studentTeacherFollows',uid,'teachers'));if(!valid())return null;const ids=snap.docs.map(x=>x.id).slice(0,200);saveCopy(S,'follows',{ids});return new Set(ids);},async ids=>{if(!valid()||isOffline())return null;const out=new Map();for(let i=0;i<ids.length;i+=30){if(!valid())return null;const q=F.query(F.collection(db,'bbbTeacherDirectory'),F.where(F.documentId(),'in',ids.slice(i,i+30)),F.limit(30));const snap=await F.getDocsFromServer(q);if(!valid())return null;for(const row of snap.docs)out.set(row.id,row.data().avatar);}return out;});
}
return {view,mount};
});
