import {isWorksheetUrl} from './lesson-worksheets.js?v=7';
import {clearStudy} from './learn/study/store.mjs?v=1';
import {makeVirtualFollow,discardVirtualFollow} from './virtual-follow.js?v=1';
import {servicesCards} from './services-cards.js?v=2';
import {SUBJECTS as SUBJ,EDITORIAL_UID,formatHint,knownSubject,cachedSubject,byline,courseStaff,subjectFields,refreshStaff,supportsStaff} from './course-subjects.js?v=course-format-1';
import {realTeachers,teacherDirectoryName} from './real-teachers.js?v=review-fix-1';
import {facultyDirectoryButton,homeFacultyFallback,facultyMatch} from './home-faculty-row.js?v=4';
import {localPdfs} from './learning-offline-pdf.js?v=1';
import { localLessons } from './offline.js?v=maple-e02-1';
import { localCourses, offlineCourseView } from './learning-offline-course.js?v=1';
import {teacherRailSlot,hydrateTeacherRail,mountTeacherRail,teacherAvatar} from './teacher-strip.js?v=home-saved-avatar-1';
import {readerRecap, mountReaderRecap} from './reader-recap.js?v=1';
import { lessonSampler, watchAndFollow, resourceCard, mobilePdfLabel } from './growth-pilot.js?v=guest-subjects-1';
import { makeSharing, readShareAddress, shareAddress, updateShareAddress } from './sharing.js?v=directory-3d-2';
import { walkthroughCard } from './home-walkthrough.js';
import * as F from './fb.js?v=auth-reset-1';
import { LOGO } from './logo.js';
import {independentEntry} from './independent-entry.js?v=3';
import {homeTopRow,homeSearchInput,sheetOpen,sheetClose} from './home-search.js?v=2';
import {markSeen as notifMarkSeen,shouldCheck as notifShouldCheck,diffNew as notifDiff} from './home-notifications.js?v=2';
const examModule=()=>import('./exam.js?v=learning-pilot-7');
const gamesModule=()=>import('./games.js?v=learning-pilot-3');
import { buildTeacherDashboard, safeStudentName, wallTime } from './teacher-dashboard.js?v=explain-1';
import {shortcuts,mountPopup,quizText,keepError,installPickers} from './teacher-popups.js?v=explain-1';

const { auth, db } = F;
const $app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const SEC = { foundation: 'تأسيس', primary: 'ابتدائي', prep: 'إعدادي', secondary: 'ثانوي', skills: 'مهارات اللغة' };
const secOpts = cur => '<option value="">اختار القسم</option>' + Object.keys(SEC).map(k => `<option value="${k}" ${cur === k ? 'selected' : ''}>${SEC[k]}</option>`).join('');
const GR = {
  foundation: { kg: 'مرحلة الحضانة (KG)', fp: 'تأسيس للابتدائي', fe: 'تأسيس للإعدادي', fs: 'تأسيس للثانوي' },
  primary: { g1: 'الصف الأول الابتدائي', g2: 'الصف الثاني الابتدائي', g3: 'الصف الثالث الابتدائي', g4: 'الصف الرابع الابتدائي', g5: 'الصف الخامس الابتدائي', g6: 'الصف السادس الابتدائي' },
  prep: { g1: 'الصف الأول الإعدادي', g2: 'الصف الثاني الإعدادي', g3: 'الصف الثالث الإعدادي' },
  secondary: { g1: 'الصف الأول الثانوي', g2: 'الصف الثاني الثانوي', g3: 'الصف الثالث الثانوي' },
  skills: { listening: 'Listening (استماع)', reading: 'Reading (قراءة)', writing: 'Writing (كتابة)', speaking: 'Speaking (محادثة)', grammar: 'Grammar (قواعد)' }
};
const grOpts = (sec, cur) => '<option value="">اختار الصف</option>' + Object.keys(GR[sec] || {}).map(k => `<option value="${k}" ${cur === k ? 'selected' : ''}>${GR[sec][k]}</option>`).join('');
const LV = { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' };
const ST = { gov: 'حكومي', private: 'خاص', international: 'انترناشيونال' };
const stRadios = (name, cur) => Object.keys(ST).map(k => `<label class="chk"><input type="radio" name="${name}" value="${k}" ${cur === k ? 'checked' : ''}> ${ST[k]}</label>`).join('');
const stChecks = cur => Object.keys(ST).map(k => `<label class="chk"><input type="checkbox" name="stypes" value="${k}" ${(cur || []).includes(k) ? 'checked' : ''}> ${ST[k]}</label>`).join('');

const S = { user: null, profile: null, admin: false, view: 'auth', hist: [], p: {}, msg: '', good: false, signingUp: false, authTab: 'login', filter: 'all', section: 'all', grade: 'all', subject: 'all', teacher: 'all', fo: {}, bk: null, sm: null, q: '', quizRes: null, sgr: 'all', stch: 'all' };

const offlineUid=()=>!S.cached&&S.user?.uid===auth.currentUser?.uid?S.user?.uid:null;
const coursePacks=localCourses({uid:offlineUid});
const localPdf=localPdfs({uid:offlineUid});
const offline = localLessons({uid:offlineUid,esc,fallback:coursePacks.lesson});
const offlineLaunch=document.querySelector('meta[name=bbb-offline-launch]')?.content==='1';
let linkStatus = !navigator.onLine || offlineLaunch ? 'offline' : 'online';
let refreshSerial = 0;
const offlineFor = () => linkStatus !== 'online';
const homeRoot=()=>S.view==='home'&&S.section==='all'&&!S.sharePending;
const HOME_CACHE='bbb_readonly_student_home_v1', MINE_CACHE='bbb_readonly_student_mine_v1', HOME_TTL=7*86400000;
const canCopyCatalog=()=>homeRoot()||S.view==='list';
function clearMineCopy(){try{localStorage.removeItem(MINE_CACHE);}catch{}}
function readMineCopy(uid){
  if(!uid||S.cached||auth.currentUser?.uid!==uid)return null;
  try{const x=JSON.parse(localStorage.getItem(MINE_CACHE)||'null');return x?.uid===uid&&Number.isSafeInteger(x.at)&&x.at<=Date.now()&&x.at>Date.now()-HOME_TTL&&Array.isArray(x.courses)&&Array.isArray(x.saved)?x:null;}catch{return null;}
}
function saveMineCopy(uid,copy){
  if(!uid||S.cached||S.view!=='mine'||S.user?.uid!==uid||auth.currentUser?.uid!==uid||offlineFor()||!navigator.onLine||S.admin||S.profile?.role!=='student')return;
  try{localStorage.setItem(MINE_CACHE,JSON.stringify({uid,at:Date.now(),...copy}));}catch{}
}
const stageKeys=['foundation','primary','prep','secondary'];
const staticOffline=new Set(['games','game','series','episode','exam','course','quiz','faculty']);
const cachedOffline=new Set(['grades','subjects','list','books','sums','cards','xbooks']);
const availableOffline=v=>staticOffline.has(v)||cachedOffline.has(v)&&!!readHomeCopy(S.user?.uid)?.school||v==='mine'&&!!readMineCopy(S.user?.uid);
const offlineDestination=t=>{if(t?.view==='offline')return t;const saved=readSavedTarget();if(saved)return saved;if(t&&availableOffline(t.view))return t;const stage=readGradeAddress();return stage&&availableOffline('grades')?{view:'grades',stage}:null;};
const offlineLanding=(target,shared)=>offlineDestination(target)||{view:(target||shared||readGradeAddress())?'offline':'home'};
function clearHomeCopy(){try{localStorage.removeItem(HOME_CACHE);localStorage.removeItem(FOLLOWS_CACHE);}catch{}clearMineCopy();}
const FOLLOWS_CACHE='bbb_readonly_student_follows_v1';
function readFollowsCopy(uid){
  if(!uid||S.cached||auth.currentUser?.uid!==uid)return null;
  try{
    const x=JSON.parse(localStorage.getItem(FOLLOWS_CACHE)||'null');
    if(x?.uid!==uid||!Number.isSafeInteger(x.at)||x.at>Date.now()||x.at<=Date.now()-HOME_TTL||!Array.isArray(x.ids))return null;
    return new Set(x.ids.filter(id=>typeof id==='string'&&id.length>0&&id.length<=128).slice(0,200));
  }catch{return null}
}
function saveFollowsCopy(uid,ids){
  if(!uid||S.cached||S.user?.uid!==uid||auth.currentUser?.uid!==uid||offlineFor()||!navigator.onLine)return;
  try{localStorage.setItem(FOLLOWS_CACHE,JSON.stringify({uid,at:Date.now(),ids:[...ids].filter(id=>typeof id==='string'&&id.length>0&&id.length<=128).slice(0,200)}));}catch{}
}
function readHomeCopy(uid){
  if(!uid||S.cached||auth.currentUser?.uid!==uid)return null;
  try{
    const x=JSON.parse(localStorage.getItem(HOME_CACHE)||'null');
    if(x?.uid!==uid||!Number.isSafeInteger(x?.at)||x.at>Date.now()||x.at<=Date.now()-HOME_TTL||!stageKeys.every(k=>Number.isSafeInteger(x.counts?.[k])&&x.counts[k]>=0))return null;
    return x;
  }catch{return null;}
}
function saveHomeCopy(uid,visible,school){
  if(!uid||S.cached||S.admin||S.user?.uid!==uid||auth.currentUser?.uid!==uid||!canCopyCatalog()||offlineFor()||!navigator.onLine)return;
  const counts=Object.fromEntries(stageKeys.map(k=>[k,visible.filter(c=>c.section===k).length]));
  const courses=visible.slice(0,300).map(c=>({section:c.section,grade:c.grade,title:String(c.title||'').slice(0,120),english:!c.subject||c.subject==='english',subject:knownSubject(c.subject)?c.subject:!c.subject?'english':null}));
  const teachers=visible.filter(c=>c&&c.published===true&&typeof c.teacherUid==='string'&&c.teacherUid.length>0&&c.teacherUid.length<=128&&typeof c.teacherName==='string'&&c.teacherName.trim()).slice(0,300).map(c=>({published:true,teacherUid:c.teacherUid,teacherName:String(c.teacherName).trim().slice(0,80)}));
  try{localStorage.setItem(HOME_CACHE,JSON.stringify({uid,at:Date.now(),counts,partial:visible.length>300,school:typeof school==='string'&&Object.hasOwn(ST,school)?school:'unset',courses,teachers}));}catch{}
}
function offlineCard(){return `<div class="card"><button type="button" class="sec" data-act="nav" data-v="offline">دروسي أوفلاين</button><div class="mut">راجع الدروس اللي فتحتها على الجهاز ده.</div></div>`;}
async function refreshCurrentLesson(){
  const maybe=S.p, sourceView=S.view, n=++refreshSerial;
  const startedFromOffline=offlineFor();
  if(!auth.currentUser||S.cached||!navigator.onLine)return;
  if(sourceView!=='offlineLesson'&&sourceView!=='lesson'){
    const uid=auth.currentUser.uid, savedHome=homeRoot();
    const current=()=>n===refreshSerial&&navigator.onLine&&auth.currentUser?.uid===uid&&S.user?.uid===uid;
    const removeIfCurrent=()=>{if(savedHome&&current()){clearHomeCopy();if(S.p===maybe&&homeRoot())void render();}};
    try{
      const profile=await F.getDocFromServer(F.doc(db,'users',uid));
      if(!current())return;
      if(savedHome&&(!profile.exists()||profile.data()?.role!=='student'))removeIfCurrent();
      const old=readHomeCopy(uid);
      if(old&&(!profile.exists()||profile.data()?.role!=='student'||(profile.data()?.schoolType||'unset')!==old.school))clearHomeCopy();
      if(!S.profile)await loadProfile();
      else if(profile.exists())S.profile=profile.data();
      if(!current())return;
      linkStatus='online';
      if(S.p===maybe&&S.view===sourceView)await render();
    }catch(e){if(['permission-denied','unauthenticated'].includes(e?.code))removeIfCurrent();}return;
  }
  const uid=auth.currentUser.uid,{id:cid,lid}=maybe;
  async function revoke(){await offline.erase(cid,lid).catch(()=>{});linkStatus='online';go('offline');say('الدرس ده مش متاح لحسابك دلوقتي. النسخة المحفوظة اتمسحت.');return render();}
  const current=()=>n===refreshSerial&&S.p===maybe&&S.view===sourceView&&auth.currentUser?.uid===uid&&navigator.onLine;
  try{
    const [cs,ls,en]=await Promise.all([F.getDocFromServer(F.doc(db,'courses',cid)),F.getDocFromServer(F.doc(db,'courses',cid,'lessons',lid)),F.getDocFromServer(F.doc(db,'enrollments',eid(cid)))]);
    if(!current())return;
    if(!S.profile)await loadProfile();
    if(!current())return;
    if(!cs.exists()||!cs.data().published||!ls.exists()||!en.exists()||!sharing.schoolAllowed(cs.data()))return revoke();
    linkStatus='online';
    S.freshLesson={cid,lid,c:cs.data(),l:ls.data()}; S.offlineReconnected=startedFromOffline;
    go('lesson',maybe,true);
  }catch(e){if(e?.code==='permission-denied'&&current())return revoke();}
}
window.addEventListener('offline',()=>{linkStatus='offline';refreshSerial++;if(['lesson','sharedlesson'].includes(S.view)){S.view='offlineLesson';void render();}else if(isSavedView(S.view)||availableOffline(S.view))void render();else if(homeRoot()||S.view==='offline')void render();else if(S.user&&!S.cached){S.hist=[];go('home',{},true);}else render();});
window.addEventListener('online',()=>{if(!offlineFor())return;if(!auth.currentUser){linkStatus='online';render();return;}linkStatus='restoring';void refreshCurrentLesson().then(refreshCoursePacks);for(const ms of [3500,9000])setTimeout(()=>{if(navigator.onLine&&linkStatus==='restoring')void refreshCurrentLesson().then(refreshCoursePacks);},ms);});
window.addEventListener('focus',()=>{if(navigator.onLine&&offlineFor())void refreshCurrentLesson().then(refreshCoursePacks);});

function errText(e) {
  const c = (e && e.code) || '';
  const m = {
    'auth/email-already-in-use': 'الإيميل ده مسجل قبل كده',
    'auth/invalid-email': 'الإيميل مش مظبوط',
    'auth/weak-password': 'الباسورد ضعيفة (6 حروف على الأقل)',
    'auth/invalid-credential': 'الإيميل أو الباسورد غلط',
    'auth/wrong-password': 'الإيميل أو الباسورد غلط',
    'auth/user-not-found': 'الإيميل أو الباسورد غلط',
    'auth/missing-password': 'اكتب الباسورد',
    'auth/popup-closed-by-user': 'قفلت نافذة جوجل قبل ما تكمل',
    'auth/cancelled-popup-request': 'قفلت نافذة جوجل قبل ما تكمل',
    'auth/popup-blocked': 'المتصفح منع نافذة جوجل. اسمح بالنوافذ المنبثقة وجرب تاني',
    'auth/unauthorized-domain': 'دومين الموقع لسه مش مضاف في Authentication > Settings > Authorized domains',
    'auth/operation-not-allowed': 'تسجيل الدخول بالإيميل لسه مش مفعل في Firebase',
    'auth/configuration-not-found': 'Authentication لسه مش مفعل في Firebase',
    'auth/network-request-failed': 'مفيش اتصال بالنت',
    'auth/too-many-requests': 'محاولات كتير، جرب بعد شوية',
    'permission-denied': 'مفيش صلاحية. اتأكد إن قواعد Firestore اتنشرت',
    'failed-precondition': 'Firestore لسه مش متفعل أو محتاج إعداد',
    'unavailable': 'Firebase مش متاح دلوقتي، جرب تاني'
  };
  return m[c] || ('حصل خطأ: ' + (c || (e && e.message) || ''));
}

function say(text, good) { S.msg = text; S.good = !!good; }
function readGradeAddress(){
  const u=new URL(location.href), stages=u.searchParams.getAll('stage');
  if(['teacher','course','lesson'].some(k=>u.searchParams.has(k)))return null;
  return stages.length===1&&stageKeys.includes(stages[0])?stages[0]:null;
}
function updateGradeAddress(view,p,viaBack){
  const u=new URL(location.href);
  if(view==='grades'&&stageKeys.includes(p.stage)){
    if(readGradeAddress()===p.stage)return;
    u.searchParams.set('stage',p.stage);u.hash='';
    if(viaBack)history.replaceState(history.state,'',u);
    else history.pushState({...history.state,bbbGrade:true},'',u);
  }else if(u.searchParams.has('stage')){
    u.searchParams.delete('stage');history.replaceState(history.state,'',u);
  }
}
const learningKeys=['open','c','l','level','grade','staff','subject','pick','term'];
const detailViews=['course','lesson','quiz','offlineLesson','editcourse','editlesson','cert'];
const simpleViews=['mine','mistakes','portfolio','offline','games','exam','teach','teacherlesson','teacherfollowers','teacherlive','teacherrequestreview','studentfollows','admin','appointments','teacherappointments','classhistory','classrooms'];
const singleCourseViews=['course','editcourse','cert'];
const selectCourseViews=['stats','teacherquiz'];
const shareViews=['shareteacher','sharedcourse','sharedlesson'];
const isSavedView=v=>v==='offline'||v==='offlineLesson';
const readSavedTarget=()=>{const t=readLearningAddress();return t&&['lesson','offlineLesson'].includes(t.view)?{view:'offlineLesson',id:t.id,lid:t.lid}:t?.view==='offline'?t:null;};
const learningViews=[...detailViews,...simpleViews,'faculty','subjects','list','books','sums','cards','xbooks','game','series','episode','stats','teacherquiz'];
const validLearnId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(id);
const validSection=k=>k==='none'||Object.hasOwn(SEC,k);
const validGrade=(k,g)=>g==='all'||Object.hasOwn(GR[k]||{},g);
const libraryGradeCode=(stage,g)=>stage==='foundation'?({g1:'kg',g2:'fp',g3:'fe',g4:'fs'}[g]||g):g;
const libraryMode=view=>view==='books'||view==='sums'||view==='cards'||view==='xbooks';
function readLearningAddress(){
  const u=new URL(location.href),v=u.searchParams.getAll('open'),c=u.searchParams.getAll('c'),l=u.searchParams.getAll('l'),level=u.searchParams.getAll('level'),grade=u.searchParams.getAll('grade');
  if(['teacher','course','lesson','stage'].some(k=>u.searchParams.has(k))||v.length!==1||!learningViews.includes(v[0])||level.length>1||grade.length>1)return null;
  const [view]=v, [k]=level, g=grade[0]||'all';
  const staff=u.searchParams.getAll('staff'),subjects=u.searchParams.getAll('subject'),pick=u.searchParams.getAll('pick');
  const termRaw=u.searchParams.getAll('term'),term=termRaw.length===1&&['1','2'].includes(termRaw[0])?termRaw[0]:null;
  if(pick.length&&(!libraryMode(view)||pick.length!==1||pick[0]!=='1'||!grade.length))return null;
  if(subjects.length&&((view!=='list'&&!libraryMode(view))||subjects.length!==1||(view==='list'?!knownSubject(subjects[0]):subjects[0]!=='english')||g==='all'||!stageKeys.includes(k)))return null;
  if(view==='faculty')return !c.length&&!l.length&&!level.length&&!grade.length&&staff.length<=1&&(!staff.length||/^[a-z]{2,20}$/.test(staff[0]))?{view,staff:staff[0]}:null;
  if(staff.length)return null;
  if(detailViews.includes(view)){
    if(level.length||grade.length||c.length!==1||!validLearnId(c[0]))return null;
    if(singleCourseViews.includes(view))return l.length===0?{view,id:c[0]}:null;
    return l.length===1&&validLearnId(l[0])?{view,id:c[0],lid:l[0]}:null;
  }
  if(view==='game')return c.length===1&&l.length===1&&validLearnId(c[0])&&validLearnId(l[0])&&!level.length&&!grade.length?{view,id:c[0],lid:l[0]}:null;
  if(selectCourseViews.includes(view))return c.length<=1&&l.length<=1&&(!c.length||validLearnId(c[0]))&&(!l.length||view==='teacherquiz'&&c.length===1&&validLearnId(l[0]))&&!level.length&&!grade.length?{view,course:c[0],lesson:l[0]}:null;
  if(view==='episode')return c.length===1&&l.length===1&&validLearnId(c[0])&&/^[1-9][0-9]{0,2}$/.test(l[0])&&!level.length&&!grade.length?{view,id:c[0],lid:l[0]}:null;
  if(view==='series')return c.length<=1&&(!c.length||validLearnId(c[0]))&&!l.length&&!level.length&&!grade.length?{view,id:c[0]}:null;
  if(c.length||l.length)return null;
  if(simpleViews.includes(view))return !level.length&&!grade.length?{view}:null;
  if(view==='subjects')return stageKeys.includes(k)&&g!=='all'&&validGrade(k,g)?{view,level:k,grade:g,...(term?{term}:{})}:null;
  if(view==='list')return validSection(k)&&validGrade(k,g)?{view,level:k,grade:g,subject:subjects[0]}:null;
  if(!libraryMode(view)||(!k&&grade.length)||(k&&!stageKeys.includes(k)))return null;
  const lg=libraryGradeCode(k,g);
  return validGrade(k,lg)?{view,level:k||null,grade:lg,subject:subjects[0]||(!pick.length&&view==='sums'&&lg!=='all'?'english':'all')}:null;
}
function applyLearningFilters(target){
  if(['list','subjects'].includes(target.view)){
    if(S.section!==target.level){S.filter='all';S.subject='all';S.teacher='all';S.fo={};S.q='';}
    S.section=target.level;S.grade=target.grade;S.subject=target.subject||'all';
  }
  if(target.view==='books')S.bk=target.level;
  if(target.view==='sums'){if(S.sm!==target.level||S.libGrade!==target.grade)S.stch='all';S.sm=target.level;S.sgr='all';}
  if(target.view==='cards')S.cd=target.level;
  if(target.view==='xbooks')S.xb=target.level;
  if(libraryMode(target.view)){S.libGrade=target.grade||'all';S.libSubject=target.subject||'all';}
}
function learningURL(view,p,u){
  for(const k of learningKeys)u.searchParams.delete(k);
  if(!learningViews.includes(view))return false;
  if(detailViews.includes(view)&&(!validLearnId(p.id)||(!singleCourseViews.includes(view)&&!validLearnId(p.lid))))return false;
  if(view==='list'&&!validSection(S.section))return false;
  if(view==='subjects'&&(!stageKeys.includes(S.section)||S.grade==='all'||!validGrade(S.section,S.grade)))return false;
  if(view==='game'&&(!validLearnId(p.id)||!validLearnId(p.lid)))return false;
  if(view==='episode'&&(!validLearnId(p.id)||!/^[1-9][0-9]{0,2}$/.test(p.lid)))return false;
  if(view==='series'&&p.id&&!validLearnId(p.id))return false;
  u.searchParams.set('open',view);u.hash='';
  if(view==='faculty'&&/^[a-z]{2,20}$/.test(p.staff||''))u.searchParams.set('staff',p.staff);
  if(detailViews.includes(view)){u.searchParams.set('c',p.id);if(!singleCourseViews.includes(view))u.searchParams.set('l',p.lid);}
  if(view==='game'||view==='episode'){u.searchParams.set('c',p.id);u.searchParams.set('l',p.lid);}
  if(view==='series'&&p.id)u.searchParams.set('c',p.id);
  if(selectCourseViews.includes(view)&&validLearnId(p.course)){u.searchParams.set('c',p.course);if(view==='teacherquiz'&&validLearnId(p.lesson))u.searchParams.set('l',p.lesson);}
  if(['list','subjects'].includes(view)){u.searchParams.set('level',S.section);if(S.grade!=='all')u.searchParams.set('grade',S.grade);if(view==='subjects'&&['1','2'].includes(p.term))u.searchParams.set('term',p.term);if(view==='list'&&S.grade!=='all'&&knownSubject(S.subject))u.searchParams.set('subject',S.subject);}
  if(view==='books'&&S.bk)u.searchParams.set('level',S.bk);
  if(view==='sums'&&S.sm)u.searchParams.set('level',S.sm);
  if(view==='cards'&&S.cd)u.searchParams.set('level',S.cd);
  if(view==='xbooks'&&S.xb)u.searchParams.set('level',S.xb);
  if(libraryMode(view)&&S.libGrade&&S.libGrade!=='all'){u.searchParams.set('grade',S.libGrade);u.searchParams.set('pick','1');if(S.libSubject==='english')u.searchParams.set('subject','english');}
  return true;
}
function updateLearningAddress(view,p,viaBack){
  const u=new URL(location.href),next=learningURL(view,p,u);
  if(u.href===location.href)return;
  if(next&&!viaBack){history.pushState({bbbLearn:true},'',u);}else history.replaceState(history.state,'',u);
}
function learningParent(){
  if(history.state?.bbbLearn&&(readLearningAddress()||readShareAddress(location.href))){history.back();return;}
  if(S.view==='subjects')go('grades',{stage:S.section},true);
  else if(S.view==='list'&&knownSubject(S.subject))go('subjects',{},true);
  else if(S.view==='quiz')go('lesson',{id:S.p.id,lid:S.p.lid},true);
  else if(S.view==='cert')go('course',{id:S.p.id},true);
  else if(S.view==='editlesson')go('editcourse',{id:S.p.id},true);
  else if(['stats','editcourse','teacherlesson','teacherquiz','teacherfollowers','teacherlive'].includes(S.view))go('teach',{},true);
  else if(S.view==='teacherrequestreview')go('admin',{},true);
  else if(S.view==='studentfollows')go('mine',{},true);
  else if(S.view==='lesson')go('course',{id:S.p.id},true);
  else if(S.view==='offlineLesson')go('offline',{},true);
  else if(S.view==='game')go('games',{},true);
  else if(S.view==='episode')go('series',{id:S.p.id},true);
  else if(S.view==='series'&&S.p.id)go('series',{},true);
  else{S.section='all';S.grade='all';go('home',{},true);}
}
function go(view, p, viaBack) {
  const previous=S.view;
  if(teacherFlow && view!==shortcuts[teacherFlow.key]?.[1] && !(teacherFlow.key==='teacherlesson'&&view==='editcourse'&&p?.newLesson)) teacherFlow=null;
  if(previous==='game'&&view!=='game'){if(S.g?.timer)clearTimeout(S.g.timer);S.g=null;}
  if(view==='home'&&learningViews.includes(previous)){S.section='all';S.grade='all';}
  if(learningViews.includes(view)&&!learningViews.includes(previous)&&!viaBack){history.replaceState({...history.state,bbbLearnFrom:{view:previous,section:S.section,grade:S.grade}},'');}

  if(!Array.isArray(S.hist))S.hist=[];
  if (view === 'auth') S.hist = [];
  else if (!viaBack && S.view && S.view !== 'auth' && (S.view !== view || JSON.stringify(S.p || {}) !== JSON.stringify(p || {}))) { S.hist.push({ v: S.view, p: S.p }); if (S.hist.length > 40) S.hist.shift(); }
  S.view = view; S.p = p || {}; S.msg = '';
  if(!viaBack&&shareViews.includes(view)){const link=shareAddress(view,S.p.id,location.href,S.p.lid);if(link&&link.href!==location.href)history.pushState({bbbLearn:true},'',link);}
  if (view !== 'auth' && !(viaBack&&offlineFor()&&previous==='lesson'&&view==='offlineLesson')){const next=learningViews.includes(view);if(next&&!viaBack&&(readShareAddress(location.href)||readGradeAddress())){const u=new URL(location.href);for(const k of ['teacher','course','lesson','stage'])u.searchParams.delete(k);if(learningURL(view,S.p,u))history.pushState({bbbLearn:true},'',u);}else{updateShareAddress(view,S.p.id,S.p.lid);updateGradeAddress(view,S.p,viaBack);updateLearningAddress(view,S.p,viaBack);}}
  render();
}
function openIndependent(view,{replace=false}={}) {
  if(!S.user?.uid||S.user.uid!==auth.currentUser?.uid||!S.profile||S.cached||offlineFor()||S.sharePending||teacherFlow)return false;
  if(view==='mine'&&S.profile.role!=='student')return false;
  const target=independentEntry(view,{section:S.section,grade:S.grade,subject:S.subject});
  if(!target)return false;
  if(replace)location.replace(target.href);else location.assign(target.href);
  return true;
}
function useShareTarget() { const target=S.sharePending; S.sharePending=null; return target; }
function afterSignIn() { const target=useShareTarget()||readLearningAddress(), stage=readGradeAddress(); if(target){applyLearningFilters(target);go(target.view,{id:target.id,lid:target.lid,course:target.course,lesson:target.lesson,staff:target.staff,term:target.term},true);} else if(stage&&!offlineFor())go('grades',{stage},true);else go('home'); }
window.addEventListener('popstate',()=>{
  if(!S.user||S.cached)return;
  if(teacherFlow){closeTeacherPopup();return;}
  if(offlineFor()){const target=offlineLanding(readLearningAddress(),readShareAddress(location.href));S.hist=[];if(target.view==='home')S.section='all';applyLearningFilters(target);go(target.view,{id:target.id,lid:target.lid,stage:target.stage,staff:target.staff},true);return;}
  const learn=readLearningAddress()||readShareAddress(location.href); if(learn){applyLearningFilters(learn);S.hist=[];go(learn.view,{id:learn.id,lid:learn.lid,course:learn.course,lesson:learn.lesson,staff:learn.staff,term:learn.term},true);return;}
  const prev=history.state?.bbbLearnFrom;if(prev&&['home','mine'].includes(prev.view)&&!readGradeAddress()){S.section=prev.section;S.grade=prev.grade;S.hist=[];go(prev.view,{},true);return;}
  const stage=readGradeAddress();
  if(stage){S.hist=[];go('grades',{stage},true);}
  else if((S.view==='grades'||learningViews.includes(S.view)||shareViews.includes(S.view))&&!readShareAddress(location.href)){S.hist=[];S.section='all';go('home',{},true);}
});
function goBack() { const h = (S.hist || []).pop(); if (h) go(h.v, h.p, true); else go('home'); }

function ytId(u) {
  try {
    const x = new URL(u);
    if (x.protocol !== 'https:') return null;
    const h = x.hostname.replace(/^www\./, '');
    let id = null;
    if (h === 'youtu.be') id = x.pathname.slice(1);
    else if (h === 'youtube.com' || h === 'm.youtube.com' || h === 'youtube-nocookie.com') {
      if (x.pathname === '/watch') id = x.searchParams.get('v');
      else { const m = x.pathname.match(/^\/(embed|shorts|live)\/([\w-]{6,})/); if (m) id = m[2]; }
    }
    return id && /^[\w-]{6,}$/.test(id) ? id : null;
  } catch (e) { return null; }
}
function safeUrl(u) { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : null; } catch (e) { return null; } }

/* ---------- data ---------- */
const colSnap = async (q) => (await F.getDocs(q)).docs.map(d => ({ id: d.id, ...d.data() }));
async function loadProfile(isCurrent = () => true) {
  const u = S.user;
  const ref = F.doc(db, 'users', u.uid);
  const [snap,a] = await Promise.all([F.getDoc(ref), F.getDoc(F.doc(db, 'settings', 'app'))]);
  if (!isCurrent()) return;
  if (!snap.exists()) {
    const data = { name: u.displayName || u.email, email: u.email, role: 'student', wantsTeacher: false };
    await F.setDoc(ref, data);
    if (!isCurrent()) return;
    S.profile = data;
  } else S.profile = snap.data();
  S.admin = a.exists() && a.data().adminUid === u.uid;
}
const isTeacher = () => S.profile && S.profile.role === 'teacher';
function dlgHtml(t) {
  const rows = String(t || '').split('\n').map(x => x.trim()).filter(Boolean); if (!rows.length) return '';
  const who = []; const cols = ['#ff8a65', '#4dd0e1', '#ffd54f', '#a5d6a7'];
  const arabic = /[\u0600-\u06FF]/.test(String(t || ''));
  return '<div class="card dlg" dir="' + (arabic ? 'rtl' : 'ltr') + '" style="text-align:' + (arabic ? 'right' : 'left') + '"><h3 style="margin-top:0">' + (arabic ? 'الحوار' : 'Dialogue') + '</h3>' + rows.map(r => { const m = r.match(/^([^:]{1,24}):\s*(.*)$/); if (!m) return '<div>' + esc(r) + '</div>'; let k = who.indexOf(m[1]); if (k < 0) { who.push(m[1]); k = who.length - 1; } return '<div style="margin:6px 0"><b style="color:' + cols[k % cols.length] + '">' + esc(m[1]) + ':</b> ' + esc(m[2]) + '</div>'; }).join('') + '</div>';
}
function lessonRows(cid, lessons, done, fn) {
  if (!lessons.some(l => l.unit)) return lessons.map(fn).join('');
  const groups = []; lessons.forEach(l => { const u = l.unit || 0; let g = groups[groups.length - 1]; if (!g || g.u !== u) { g = { u, t: l.unitTitle || '', ls: [] }; groups.push(g); } g.ls.push(l); });
  const firstOpen = groups.findIndex(g => g.ls.some(l => !done.includes(l.id)));
  return groups.map((g, gi) => '<details class="unitbox" ' + (gi === (firstOpen < 0 ? 0 : firstOpen) ? 'open' : '') + ' style="margin:8px 0"><summary dir="auto" style="cursor:pointer;padding:12px 4px;font-weight:700">' + (g.u ? 'Unit ' + g.u + (g.t ? ': ' + esc(g.t) : '') : 'Lessons') + ' <span class="mut">(' + g.ls.filter(l => done.includes(l.id)).length + '/' + g.ls.length + ')</span></summary>' + g.ls.map(fn).join('') + '</details>').join('');
}
const lessonsOf = async cid => (await colSnap(F.collection(db, 'courses', cid, 'lessons'))).sort((a, b) => (a.order || 0) - (b.order || 0));
const eid = cid => S.user.uid + '_' + cid;
const dayStr = d => d.toLocaleDateString('en-CA');
const today = () => dayStr(new Date());
const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayStr(d); };
const ASSIST_API = 'https://bitbybit-teacher-chat.midomans987654321.workers.dev';
const ESSAY_WEIGHT = 2; // an essay is worth two multiple-choice questions
// Paused 2026-01-02: the Gemini API terms do not permit apps directed at under-18 users.
// Essay grading stays off until a provider route for this audience is confirmed in writing.
const ESSAY_PAUSED = false;
const GRADE_LABEL = { g1: 'أولى ثانوي', g2: 'تانية ثانوي', g3: 'تالتة ثانوي' };
function parseQuiz(text) {
  return String(text || '').split(/\n\s*\n/).map(b => b.split('\n').map(x => x.trim()).filter(Boolean)).filter(l => l.length >= 2).slice(0, 10).map(l => {
    const isWhy = x => /^(why\s*:|الشرح\s*:|>)/i.test(x);
    const explain = l.filter(isWhy).map(x => x.replace(/^(why\s*:|الشرح\s*:|>)\s?/i, '')).join(' ').trim();
    if (/^\[essay\]/i.test(l[0])) {
      const q = l[0].replace(/^\[essay\]\s*/i, '');
      const model = l.slice(1).filter(x => !isWhy(x)).join(' ').replace(/^model:\s*/i, '');
      return { q, opts: [], a: -1, essay: true, model, explain };
    }
    const opts = l.slice(1).filter(o => !isWhy(o)).map(o => ({ t: o.replace(/^\*\s*/, ''), ok: o.startsWith('*') }));
    return { q: l[0], opts, a: opts.findIndex(o => o.ok), explain };
  }).filter(q => q.essay ? q.q.length > 3 : (q.a >= 0 && q.opts.length >= 2));
}
function streakNow() {
  const p = S.profile || {};
  return (p.lastDay === today() || p.lastDay === yesterday()) ? (p.streak || 0) : 0;
}
async function markStudyDay() {
  const p = S.profile; if (offlineFor() || !p || p.lastDay === today()) return;
  const streak = p.lastDay === yesterday() ? (p.streak || 0) + 1 : 1;
  try { await F.updateDoc(F.doc(db, 'users', S.user.uid), { streak, lastDay: today() }); p.streak = streak; p.lastDay = today(); } catch (e) { console.error(e); }
}
async function syncEnroll(cid, doneIds) {
  try {
    const cs = await F.getDoc(F.doc(db, 'courses', cid)); if (!cs.exists()) return;
    const ls = await lessonsOf(cid);
    const doneCount = (doneIds || []).filter(d => ls.some(l => l.id === d)).length;
    await F.setDoc(F.doc(db, 'enrollments', eid(cid)), { uid: S.user.uid, courseId: cid, courseTitle: cs.data().title, teacherUid: cs.data().teacherUid, studentName: S.profile.name, doneCount, total: ls.length });
  } catch (e) { console.error(e); }
}

/* ---------- views ---------- */
function header() {
  return `<header><img src="${LOGO}" alt="Bit by Bit"><div><b><bdi dir="ltr">Bit by Bit</bdi></b><span>${(S.user&&S.profile?.name)?esc(S.profile.name):'كورسات لمواد مختلفة'}</span></div></header>`;
}
function msgBox() { return S.msg ? `<div class="msg ${S.good ? 'good' : ''}">${esc(S.msg)}</div>` : ''; }
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const installCard = () => {
  if (isStandalone()) return '';
  if (S.installPrompt) return `<div class="card"><div class="row"><span>📱 ثبّت Bit by Bit وافتحه من الشاشة الرئيسية</span><button class="ok sm" data-act="install">ثبّت التطبيق</button></div></div>`;
  if (isIOS() && !S.iosHintOff) return `<div class="card"><b>📱 ثبّت التطبيق</b><div class="mut">من سفاري: دوس زرار المشاركة (Share) وبعدين اختار "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).</div><button class="sec sm" data-act="ioshide" style="margin-top:6px">تمام</button></div>`;
  return '';
};
function librarySwitcher(){
  const tab=(view,label)=>`<button type="button" class="sec" data-act="libraryTab" data-v="${view}" ${S.view===view?'aria-current="page"':''}>${label}</button>`;
  return `<div class="bbb-library" role="group" aria-label="الكتب والملخصات">${tab('books','الكتب')}${tab('sums','الملخصات')}${tab('cards','كروت المراجعة')}${tab('xbooks','الكتب الخارجية')}</div>`;
}
const navGlyphs={
  home:'M3 10l9-7 9 7v10H3z M9 20v-6h6v6',
  books:'M12 6C8 3 4 4 3 5v15c3-2 6-2 9 0 3-2 6-2 9 0V5c-1-1-5-2-9 1zm0 0v14',
  games:'M8.5 7h7a4.5 4.5 0 0 1 4.3 3.2l1.2 4.3a2.6 2.6 0 0 1-4.5 2.4l-2-2H9.5l-2 2A2.6 2.6 0 0 1 3 14.5l1.2-4.3A4.5 4.5 0 0 1 8.5 7z M8 9.6v4m-2-2h4m5.5-.5h.1m2.4 1.7h.1',
  account:'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
  offline:'M12 3v12m-4-4 4 4 4-4 M4 17v4h16v-4',
  logout:'M10 4H4v16h6m1-8h10m-4-4 4 4-4 4',
  admin:'M12 3l8 4v5c0 4-3.5 7-8 9-4.5-2-8-5-8-9V7z M9 12l2 2 4-4'
};
const tabIcon=k=>`<svg class="bbb-nav-icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${navGlyphs[k]}"></path></svg>`;
function nav(offlineMode=false) {
  if(!S.user)return '';
  const tab=(v,label,icon,on=false)=>`<button type="button" data-act="${v==='logout'?'logout':'nav'}" data-v="${v}" ${v==='home'?'data-reset="1"':''} class="${on?'on':''}" ${on?'aria-current="page"':''}>${tabIcon(icon)}<span>${label}</span></button>`;
  const base=tab('home','الرئيسية','home',['home','grades','subjects','list'].includes(S.view));
  let role=S.profile?.role;
  if(offlineMode&&!role&&!S.cached&&auth.currentUser?.uid===S.user.uid)try{const old=JSON.parse(localStorage.getItem('bbb_last_user')||'null');if(old?.uid===S.user.uid)role=old.profile?.role;}catch{}
  const games=role==='student'?tab('games','ألعاب','games',['games','game'].includes(S.view)):'';
  const logout=offlineMode&&!S.profile?`<button type="button" data-restore-register disabled>${tabIcon('account')}<span>تسجيل</span></button>`:tab('logout','تسجيل خروج','logout');
  if(offlineMode)return `<nav class="bbb-bottom-nav" aria-label="التبويبات">${base}${tab('offline','دروسي أوفلاين','offline',['offline','offlineLesson'].includes(S.view))}${games}${logout}</nav>`;
  const personal=role==='teacher'?tab('teach','أنا مدرس','account',!!(teacherFlow||dashboard.teacherOnly(S.view)||['classrooms','teacherappointments'].includes(S.view))):role==='student'?tab('mine','أنا طالب','account',['mine','studentfollows','classrooms','classhistory','appointments'].includes(S.view)):'';
  return `<nav class="bbb-bottom-nav" aria-label="التبويبات">${base}${tab('books','كتب وملخصات','books',['books','sums','cards','xbooks'].includes(S.view))}${games}${personal}${S.admin?tab('admin','إدارة'+(S.pend?` <small>${S.pend}</small>`:''),'admin',S.view==='admin'):''}${logout}</nav>`;
}

const gameNames = Object.freeze({match:'مطابقة الكلمات',listen:'اسمع واختار',sentence:'رتب الجملة',race:'تحدي السرعة',scramble:'خمن الكلمة',read:'اقرأ وأجب'});
function gameEntryHint(target) {
  if (target?.view !== 'game') return '';
  const known = Object.hasOwn(gameNames, target.id);
  const course = target.lid === 'prep-g2-u1' ? 'الصف الثاني الإعدادي · الوحدة ١: Gen Alpha' : '';
  return `<section class="card" data-game-entry aria-labelledby="bbb-game-entry-title"><h2 id="bbb-game-entry-title" style="margin:0 0 8px">${known?gameNames[target.id]:'لعبة تعليمية'}</h2>${known&&course?`<p>${course}</p>`:''}<p class="mut">${known?'سجّل دخولك أو اعمل حساب مجاني عشان تكمّل للعبة اللي فتحتها.':'لو اللينك مش بيفتح اللعبة، تقدر تختار لعبة من قسم الألعاب بعد الدخول.'}</p></section>`;
}
function signupPrivacy() {
  return `<details class="card" data-signup-privacy><summary>خصوصية الطالب وولي الأمر</summary><p>بنستخدم الاسم والإيميل عشان ننشئ الحساب ونخلّيك تدخل تاني. نوع المدرسة بيساعدنا نعرض الدروس والكتب المناسبة ليك. بنحفظ تقدّمك في الكورسات عشان تكمل من مكانك.</p><p>Firebase بيشغّل تسجيل الدخول. لو كتبت تعليقًا في درس، اسمك وتعليقك بيظهروا للناس اللي تقدر تفتح الدرس. ماتكتبش رقم تليفون أو عنوان أو أي بيانات شخصية في التعليقات.</p><p>لو إنت طالب صغير، راجع المعلومات دي مع ولي أمرك قبل ما تسجّل.</p><a class="booklink" href="services/help.html">مركز المساعدة</a></details>`;
}
function vAuth() {
  const su = S.authTab === 'signup', recovering = S.authTab === 'reset';
  const destination = readLearningAddress(), gameHint = gameEntryHint(destination);
  const shareHint = S.sharePending ? `<div class="card"><b>${S.sharePending.view==='sharedlesson'?'درس متشارك معاك':S.sharePending.view==='sharedcourse'?'كورس متشارك معاك':'صفحة مدرس متشاركة معاك'}</b><div class="mut">سجّل دخول أو اعمل حساب عشان تفتح اللينك.</div></div>` : '';
  const welcome = S.sharePending || gameHint || recovering ? '' : `<section class="card bbb-auth-art"><div><b>خطوة صغيرة كل يوم</b><div class="mut">اتفرّج على درس، جرّب اختبار، وكمّل من مكانك.</div></div>${homeArt(0,true)}</section>`;
  const landingIntro=!S.sharePending&&!recovering&&!destination&&!readGradeAddress()?(document.getElementById('bbb-public-intro')?.innerHTML||''):'';
  if (recovering) return shareHint + gameHint + `<section class="card" aria-labelledby="bbb-reset-title"><h2 id="bbb-reset-title">نسيت الباسورد؟</h2><p>اكتب الإيميل اللي عملت بيه حسابك. لو بتدخل بحساب جوجل، ارجع واختار الدخول بحساب جوجل.</p><form data-form="reset"><label for="bbb-reset-email">الإيميل</label><input id="bbb-reset-email" type="email" name="email" required autocomplete="email" dir="ltr" maxlength="254" value="${esc(S.authEmail||'')}"><button type="submit" style="width:100%">ابعت لينك تغيير الباسورد</button><p role="status" aria-live="polite" data-reset-status></p></form><button class="sec" type="button" data-act="tab" data-v="login">ارجع لتسجيل الدخول</button></section>`;
  return shareHint + gameHint + landingIntro + welcome + (!S.sharePending && !gameHint && !su ? lessonSampler() : '') + `<div class="card"><div class="row"><button class="${su ? 'sec' : ''}" data-act="tab" data-v="login">دخول</button><button class="${su ? '' : 'sec'}" data-act="tab" data-v="signup">حساب جديد</button></div>
  ${su ? signupPrivacy() : ''}
  <form data-form="${su ? 'signup' : 'login'}" style="margin-top:10px">
    ${su ? '<label for="bbb-auth-name">الاسم</label><input id="bbb-auth-name" name="name" required maxlength="60" autocomplete="name">' : ''}
    <label for="bbb-auth-email">الإيميل</label><input id="bbb-auth-email" name="email" type="email" required autocomplete="email" dir="ltr" value="${esc(S.authEmail||'')}">
    <label for="bbb-auth-password">الباسورد</label><input id="bbb-auth-password" name="password" type="password" required minlength="6" autocomplete="${su ? 'new-password' : 'current-password'}" dir="ltr">
    ${su ? '<label>نوع المدرسة</label>' + stRadios('stype', '') + '<label class="chk"><input type="checkbox" name="teacher"' + (S.preT ? ' checked' : '') + '> أنا مدرس. بعد الموافقة، الدليل بيعرض اسمي وصورتي الرمزية ومواد كورساتي المنشورة للطلاب.</label><p class="mut">الدراسة مجانية للطلاب.</p>' : ''}
    <button type="submit" style="width:100%">${su ? 'إنشاء الحساب' : 'دخول'}</button>
  </form>
  ${su ? '' : '<button type="button" class="sec" data-act="authReset" style="margin-top:10px">نسيت الباسورد؟</button>'}
  ${su ? '' : '<button type="button" class="sec" style="width:100%;margin-top:12px;border:1px solid #7dd3fc;color:#7dd3fc" data-act="teachersignup">👩‍🏫 أنا مدرس - سجّل وانشر كورسك ببلاش</button>'}
  <div class="mut" style="text-align:center;margin:12px 0 8px">أو</div>
  <button class="sec" style="width:100%" data-act="google">${su ? 'التسجيل' : 'الدخول'} بحساب جوجل</button></div>`;
}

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
    ${homeTopRow(S.user?.uid)}
    ${walkthroughCard()}
    <section class="card bbb-home-teachers" aria-label="المدرسين">${rail||homeFacultyFallback()}${facultyDirectoryButton()}</section>
    ${S.profile?.role&&!S.cached?schoolFeatures(false):''}
    <section aria-labelledby="bbb-home-stages"><div class="bbb-home-heading"><h2 id="bbb-home-stages" tabindex="-1">المراحل التعليمية</h2><small>مواد مختلفة · من التأسيس للثانوي</small></div><div class="bbb-home-stages">${homeStages.map(stage).join('')}</div></section>
    <a class="bbb-home-study-link" href="#bbb-home-continue">كمّل مذاكرتك ↓</a>
    <section aria-labelledby="bbb-home-continue"><div class="bbb-home-heading"><h2 id="bbb-home-continue" tabindex="-1">أكمل التعلّم</h2><a href="#bbb-home-features">كل الخصائص</a></div>${nextTile}<div class="bbb-home-shortcuts">${tile('books','الكتب','book')}${tile('sums','الملخصات','note')}${tile('games','الألعاب','game')}${!S.cached&&!offlineFor()?tile('offline','دروسي أوفلاين','download'):''}</div></section>
    <section aria-labelledby="bbb-home-features"><div class="bbb-home-heading"><h2 id="bbb-home-features" tabindex="-1">كل الخصائص</h2></div><div class="bbb-home-features">${feature('skills',SEC.skills,'skills',{action:'section',sub:`${n('skills')} كورس`})}${feature('series','المسلسلات','series')}${n('none')?feature('none','كورسات تانية','book',{action:'section',sub:`${n('none')} كورس`}):''}${feature('exam','اختبار تحديد المستوى','exam',{sub:'English Exam',wide:true})}</div>${support}</section>
    ${S.profile?.role&&!S.cached?homeServices():''}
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
const availableCourses=()=>F.query(F.collection(db,'courses'),F.where('published','==',true));
const visibleCourses=(all,school)=>school?all.filter(c=>!c.schoolTypes||!c.schoolTypes.length||c.schoolTypes.includes(school)):all;
async function vGrades(){
  const stage=S.p.stage, id=S.user?.uid;
  if(!stageKeys.includes(stage)||!id)return '';
  const label=homeStages.find(x=>x[0]===stage)?.[1];
  const saved=offlineFor()?readHomeCopy(id):null;
  if(saved){const {gradePicker}=await import('./grade-picker.js?v=1');return offlineNotice('أعداد الكورسات من آخر اتصال. تقدر تتصفح القايمة، لكن فتح درس جديد محتاج نت.')+gradePicker({stage,label,grades:GR[stage],courses:(saved.courses||[]).filter(c=>c.section===stage),art:homeArt});}
  const school=(!S.admin&&S.profile?.role!=='teacher')?S.profile?.schoolType:null;
  const stageQuery=F.query(F.collection(db,'courses'),F.where('published','==',true),F.where('section','==',stage));
  const [{gradePicker},rows]=await Promise.all([import('./grade-picker.js?v=1'),colSnap(stageQuery)]);
  return gradePicker({stage,label,grades:GR[stage],courses:visibleCourses(rows,school),art:homeArt});
}
function termPicker({title,esc}){
 const book=t=>{const c=t==='1'?{a:'#1f5c4d',b:'#2b7a65',ink:'#eafff7',ribbon:'#7ee0c0'}:{a:'#4a3f7a',b:'#63549c',ink:'#f2edff',ribbon:'#b9a7ff'};
  return `<svg class="bbb-term-book" viewBox="0 0 120 92" aria-hidden="true" focusable="false"><ellipse cx="58" cy="83" rx="45" ry="5" fill="#000" opacity=".28"/><rect x="17" y="20" width="96" height="60" rx="5" fill="#e7eef7"/><rect x="24" y="68" width="82" height="1.6" rx=".8" fill="#c7d3e4"/><rect x="24" y="72" width="82" height="1.6" rx=".8" fill="#c7d3e4"/><rect x="24" y="76" width="66" height="1.6" rx=".8" fill="#d5deeb"/><rect x="8" y="10" width="96" height="62" rx="7" fill="${c.a}"/><rect x="8" y="10" width="96" height="9" rx="6" fill="${c.b}"/><rect x="15" y="23" width="82" height="42" rx="5" fill="none" stroke="rgba(255,255,255,.22)"/><rect x="96" y="10" width="8" height="62" rx="3" fill="rgba(0,0,0,.3)"/><path d="M23 10h10v19l-5-5-5 5z" fill="${c.ribbon}"/><text x="56" y="45" text-anchor="middle" font-size="17" font-weight="700" fill="${c.ink}" style="font-family:inherit">${t==='1'?'ترم أول':'ترم تاني'}</text><rect x="34" y="52" width="44" height="2.6" rx="1.3" fill="${c.ink}" opacity=".5"/><rect x="40" y="58" width="32" height="2.6" rx="1.3" fill="${c.ink}" opacity=".32"/></svg>`;};
 const card=(t,label,sub)=>`<button type="button" class="bbb-term-card" data-act="openTerm" data-t="${t}">${book(t)}<span class="bbb-term-copy"><strong>${label}</strong><small>${sub}</small></span></button>`;
 return `<main class="bbb-grade-screen" data-term-picker><div class="bbb-grade-title"><button aria-label="رجوع للصفوف" type="button" data-act="returnSubjectsGrade">→</button><h1>${esc(title)}</h1></div><p class="mut bbb-subject-intro">اختار الترم عشان تشوف مواده.</p><div class="bbb-term-grid">${card('1','الترم الأول','المواد اللي بتتدرس من سبتمبر ليناير')}${card('2','الترم التاني','بينزل قبل بداية الترم التاني')}</div></main>`;
}
const courseTerm=c=>c.term==='2'?'2':c.term==='na'?'both':'1';
async function vSubjects(){
 const stage=S.section,grade=S.grade,title=GR[stage]?.[grade];
 if(!title||!stageKeys.includes(stage))return '';
 const urlTerm=(()=>{const t=new URL(location.href).searchParams.getAll('term');return t.length===1&&['1','2'].includes(t[0])?t[0]:null;})();const term=['1','2'].includes(S.p?.term)?S.p.term:urlTerm;
 if(!term)return termPicker({title,esc});
 const offline=offlineFor(),copy=offline?readHomeCopy(S.user?.uid):null;
 const school=(!S.admin&&S.profile?.role!=='teacher')?S.profile?.schoolType:null;
 const query=()=>F.query(F.collection(db,'courses'),F.where('published','==',true),F.where('section','==',stage));
 const [{subjectGrid},rows]=await Promise.all([import('./subject-grid.js?v=term-tag-1'),offline?(copy?.courses||[]):colSnap(query()).then(rows=>visibleCourses(rows,school))]);
 const qualified=rows.filter(c=>c.section===stage&&c.grade===grade&&(offline||courseTerm(c)===term||courseTerm(c)==='both'));
 const counts=Object.create(null);for(const c of qualified){const key=offline?cachedSubject(c):c.subject||'english';if(knownSubject(key))counts[key]=(counts[key]||0)+1;}
 const note=offline?'النسخة المحفوظة بتعرض كل المواد من غير تقسيم ترم.':term==='2'&&!qualified.length?'منهج الترم التاني بينزل قبل بداية الترم.':'';
 return subjectGrid({title,stage,grade,term,counts,note,esc,offline,partial:!!copy?.partial||qualified.some(c=>offline&&!cachedSubject(c))});
}
async function vHome() {
  const sequence=renderTicket,uid=S.user?.uid, scoped=canCopyCatalog()&&!S.cached&&auth.currentUser?.uid===uid&&S.profile?.role==='student'&&!S.admin;
  // Existing destinations keep their fetch behavior. Only the student home saves a server-verified copy.
  const catalog=scoped?F.getDocsFromServer(availableCourses()).then(q=>q.docs.map(d=>({id:d.id,...d.data()}))):colSnap(availableCourses());
  const gradeCourseList=S.view==='list'&&stageKeys.includes(S.section)&&S.grade!=='all'&&validGrade(S.section,S.grade);
  const enrollments=gradeCourseList?Promise.resolve([]):colSnap(F.query(F.collection(db, 'enrollments'),F.where('uid','==',uid))).catch(()=>[]);
  const profile=scoped?F.getDocFromServer(F.doc(db,'users',uid)).catch(e=>e):null;
  let all,ens;
  try{[all,ens]=await Promise.all([catalog,enrollments]);}
  catch(e){
    if(scoped&&sequence===renderTicket&&S.user?.uid===uid&&auth.currentUser?.uid===uid&&homeRoot()){
      if(['permission-denied','unauthenticated'].includes(e?.code))clearHomeCopy();
      else if(!navigator.onLine||['unavailable','deadline-exceeded'].includes(e?.code)){
        const copy=readHomeCopy(uid);linkStatus=navigator.onLine?'restoring':'offline';return offlineHome(copy);
      }
    }
    throw e;
  }
  const myst = (!S.admin && S.profile && S.profile.role !== 'teacher') ? (S.profile.schoolType || null) : null;
  const vis = visibleCourses(all,myst);
  if(!offlineFor()&&uid&&auth.currentUser?.uid===uid&&ens.length&&notifShouldCheck(uid)){
    try{
      const mine=ens.slice(0,6).map(e=>vis.find(x=>x.id===e.courseId)).filter(Boolean), packs=[];
      for(const cc of mine){ try{ packs.push({id:cc.id,title:cc.title,lessons:(await lessonsOf(cc.id)).map(l=>({id:l.id,title:l.title}))}); }catch(e){} }
      if(packs.length)notifDiff(uid,packs);
    }catch(e){}
  }
  const q = (S.q || '').trim().toLowerCase();
  const virtual=S.section!=='all'&&vis.some(c=>courseStaff(c))?await import('./virtual-teachers.js?v=ask-teacher-2'):null;
  const card = c => {const staff=courseStaff(c),name=byline(c);const art=staff?virtual?.facultyPortrait(staff.id):name?facultyMatch(name)?.art:null;const face=art?`<img src="${art}" alt="" width="64" height="64" loading="lazy" decoding="async">`:teacherAvatar({id:c.teacherUid||('t'+(c.teacherName||'')),name:c.teacherName||''});const grade=(GR[c.section]||{})[c.grade]||'';const term=String(c.term??'');const termLabel=term==='1'?'الترم الأول':term==='2'?'الترم الثاني':term==='na'?'غير مرتبط بترم دراسي':'';const termLine=termLabel?`<small data-course-term>${termLabel}</small>`:'';
    return `<div class="card click bbb-ccard" data-act="course" data-id="${esc(c.id)}" data-text="${esc((c.title + ' ' + (c.description||'')).toLowerCase())}"><button class="bbb-ccard-body bbb-card-action" type="button"><b dir="auto">${esc(c.title)}</b>${grade?`<small>${esc(grade)}</small>`:''}${termLine}${formatHint(c)?`<small data-course-format>${formatHint(c)}</small>`:''}${name?`<small class="bbb-ccard-t">${esc(name)}</small>`:''}</button>${starBtn('c:' + c.id, 'c', c.title, '')}<div class="bbb-ccard-art">${face}</div></div>`;};
  let top = '', next = null;
  top += installCard();
  top += `<a class="card click bbb-tools-card" href="tools/" style="display:block;text-decoration:none;color:inherit"><b>🧰 أدوات</b><p class="mut" style="margin:4px 0 0">ورق عمل وامتحانات جاهزة، ووضع تركيز للمذاكرة — مجانًا.</p></a>`;
  const st = streakNow();
  if (st > 0) top += `<div class="card streak">🔥 ${st} ${st === 1 ? 'يوم' : 'أيام'} ورا بعض</div>`;
  for (const e of ens.slice(0, 3)) {
    const c = vis.find(x => x.id === e.courseId); if (!c) continue;
    const [ls,pr] = await Promise.all([lessonsOf(c.id), F.getDoc(F.doc(db,'progress',eid(c.id)))]);
    const done = pr.exists() ? (pr.data().done || []) : [];
    const nx = ls.find(l => !done.includes(l.id));
    if (nx) { next = {cid:c.id,lid:nx.id,title:nx.title}; if (S.section !== 'all') top += `<div class="card click next" data-act="lesson" data-id="${esc(c.id)}" data-lid="${esc(nx.id)}"><div class="mut">الدرس الجاي</div><b>${esc(nx.title)}</b><div class="mut">${esc(c.title)}</div></div>`; break; }
  }
    if(scoped){
      // Do not delay paint on this separate account check, or let a later render overwrite a newer copy.
      void profile.then(check=>{
        if(sequence!==renderTicket||!canCopyCatalog()||S.user?.uid!==uid||auth.currentUser?.uid!==uid)return;
        if(check?.exists?.()&&check.data()?.role==='student')saveHomeCopy(uid,visibleCourses(all,check.data().schoolType||null),check.data().schoolType);
        else if(check?.exists?.()===false||check?.exists?.()&&check.data()?.role!=='student'||['permission-denied','unauthenticated'].includes(check?.code))clearHomeCopy();
      });
    }else if(!S.cached&&uid&&auth.currentUser?.uid===uid&&(S.admin||S.profile?.role==='teacher'))clearHomeCopy();
  if (S.section === 'all') {
    const n = k => vis.filter(c => k === 'none' ? !SEC[c.section] : c.section === k).length;
    const rail = !S.cached && auth.currentUser?.uid===S.user?.uid && S.profile ? teacherRailSlot(vis,esc) : '';
    return redesignedHome(n,next,top,rail);
  }
  return (await import('./learning-list.js?v=staff-courses-1')).courseListView({S,vis,SEC,GR,LV,SUBJ,esc,top,q,card,byline});
}

const vCourse=(shared=false)=>import('./learning-course.js?v=unit-map-a11y-1').then(m=>m.courseView(shared,{S,F,db,eid,lessonsOf,syncEnroll,esc,LV,ST,dashboard,sharing,resourceCard,mySt,readerRecap,auth,lessonRows,courseSaveCard}));

// Lesson comments (shared markup). Used by app.js; mock page uses the same function.
function cmTime(ms) { const d = new Date(ms); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; }
function cmHtml(list, cid, lid, me, ownerUid, isAdmin, err) {
  const rows = err ? `<div class="mut">التعليقات مش متاحة دلوقتي، جرب تاني بعد شوية.</div>` : list.length ? list.map(x => {
    const own = x.uid === me, teacher = x.uid === ownerUid, canDel = own || me === ownerUid || isAdmin;
    return `<div style="border-top:1px solid var(--line);padding:10px 0"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b dir="auto">${esc(x.name || 'طالب')}</b>${teacher ? '<span class="tag" style="margin:0;background:#10301f;color:#8de0b0">مدرس</span>' : ''}<span class="mut" dir="ltr">${cmTime(x.ms)}</span>${canDel ? `<button class="sec" style="margin-inline-start:auto;padding:2px 10px;font-size:12px" data-act="delcomment" data-id="${esc(cid)}" data-lid="${esc(lid)}" data-cid="${esc(x.id)}">مسح</button>` : ''}</div><div dir="auto" style="margin-top:4px;white-space:pre-wrap;word-break:break-word">${esc(x.text)}</div></div>`;
  }).join('') : '<div class="mut">لسه مفيش تعليقات. اكتب أول سؤال أو تعليق.</div>';
  return `<div class="card"><h3 style="margin-top:0">💬 اسأل أو علّق على الدرس</h3><div class="mut" style="margin-bottom:6px">لو حاجة وقفت قدامك في الدرس اكتب سؤالك هنا والمدرس أو زميل يرد عليك.</div><form data-form="addcomment" data-id="${esc(cid)}" data-lid="${esc(lid)}"><textarea name="text" maxlength="500" dir="auto" style="min-height:70px" placeholder="اكتب سؤالك أو تعليقك (لحد 500 حرف)" required></textarea><button type="submit">إرسال</button></form><div style="margin-top:10px">${rows}</div></div>`;
}

const vLesson=(shared=false)=>import('./learning-lesson.js?v=page-mp4-1').then(m=>m.lessonView(shared,{S,F,db,eid,lessonsOf,auth,sharing,offline,offlineFor,dlgHtml,ytId,safeUrl,parseQuiz,esc}));

async function teacherRoute(view,p=S.p){
  const uid=auth.currentUser?.uid;
  const current=()=>!!uid&&!S.cached&&S.view===view&&S.p===p&&S.user?.uid===uid&&auth.currentUser?.uid===uid&&isTeacher();
  if(!current())return null;
  const prof=await F.getDocFromServer(F.doc(db,'users',uid));
  return current()&&prof.data()?.role==='teacher'?uid:null;
}
async function ownedCourse(cid,view){
  if(!validLearnId(cid))return null;
  const args=S.p, uid=await teacherRoute(view,args);
  if(!uid)return null;
  try{
    const c=await F.getDocFromServer(F.doc(db,'courses',cid));
    return auth.currentUser?.uid===uid&&S.user?.uid===uid&&S.p===args&&S.view===view&&c.data()?.teacherUid===uid?c.data():null;
  }catch(e){if(e.code==='permission-denied'||e.code==='unauthenticated')return null;throw e;}
}
const vTeach=()=>import('./learning-teach.js?v=staff-courses-1').then(async m=>(await m.vTeach({S,F,db,colSnap,dashboard,sharing,esc,LV,teacherRoute,schoolFeatures})));
const vNewCourse=async()=>await teacherRoute('teachernewcourse')?(await import('./learning-teach.js?v=staff-courses-1')).newCourseView({secOpts,grOpts,stChecks,subjects:subjectFields(S.user.uid,null,esc)}):'';
const vEdit=()=>import('./learning-edit-course.js?v=staff-courses-1').then(m=>m.vEdit({S,F,db,lessonsOf,sharing,esc,secOpts,grOpts,stChecks,ownedCourse,GR,SUBJ,subjectFields}));
const vEditLesson=()=>import('./learning-edit-lesson.js?v=board-1').then(m=>m.vEditLesson({S,F,db,esc,ownedCourse}));
const vAdmin=()=>import('./learning-admin.js?v=1').then(m=>m.vAdmin({S,F,db,auth,dashboard,esc}));
const vStats=()=>import('./learning-stats.js?v=1').then(m=>m.vStats({S,F,db,auth,esc,safeStudentName}));
const vCert=()=>import('./learning-cert.js?v=1').then(m=>m.vCert({S,F,db,auth,sharing,esc,LOGO}));

const savedList = () => (S.profile && Array.isArray(S.profile.saved)) ? S.profile.saved : [];
const isSaved = k => savedList().some(x => x.k === k);
const starBtn = (k, t, title, url) => `<button type="button" class="star ${isSaved(k) ? 'on' : ''}" data-act="save" data-k="${esc(k)}" data-t="${t}" data-ti="${esc(String(title).slice(0, 80))}" data-u="${esc(url || '')}" aria-label="حفظ">${isSaved(k) ? '★ محفوظ' : '☆ حفظ'}</button>`;
const mySt = () => offlineFor()?(ST[readHomeCopy(S.user?.uid)?.school]?readHomeCopy(S.user?.uid).school:null):(!S.admin && S.profile && S.profile.role !== 'teacher' && ST[S.profile.schoolType]) ? S.profile.schoolType : null;
const stBar = () => '';
const soon = (title, what) => `<h2>${title}</h2>` + stBar() + `<div class="card"><b>${what} لمدارس الانترناشيونال: قريباً</b><div class="mut">لسه بنجهز المحتوى ده.</div><button class="sec" data-act="sumall" style="margin-top:8px">شوف محتوى المنهج المصري</button></div>`;
const linkRow = (href,label,k,t,title) => offlineFor()?`<div class="mut">${esc(label)} · يحتاج إنترنت</div>`:`<div class="brow"><a class="booklink" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>${starBtn(k, t, title, href)}</div>`;
function savedHtml() {
  const l = savedList();
  const items = l.map(x => x.t === 'c'
    ? `<div class="card click" data-act="course" data-id="${esc(x.k.slice(2))}"><b>${esc(x.title)}</b><span class="tag">كورس</span>${starBtn(x.k, 'c', x.title, '')}</div>`
    : (safeUrl(x.url) ? `<div class="card"><b>${esc(x.title)}</b><span class="tag">${x.t === 'b' ? 'كتاب' : 'ملخص'}</span><div class="brow"><a class="booklink" href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener noreferrer">افتح من المصدر</a>${starBtn(x.k, x.t, x.title, x.url)}</div></div>` : '')).join('');
  return '<h2>المحفوظات</h2>' + (items || '<div class="card mut">لسه ما حفظتش حاجة. دوس "☆ حفظ" على أي كورس أو كتاب أو ملخص.</div>');
}
/* ---------- in-app PDF viewer (pdf.js) ---------- */
const PDF_PROXY = 'https://bitbybit-tutor-proxy.ofu-mansour.workers.dev/pdf?u=';
let pdfjsReady = null;
function loadPdfJs() {
  if (!pdfjsReady) pdfjsReady = new Promise((res, rej) => {
    const sc = document.createElement('script');
    const fail = () => { clearTimeout(timer); sc.remove(); rej(new Error('مش قادر يحمّل قارئ الـ PDF')); };
    const timer = setTimeout(fail, 12000);
    sc.src = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
    sc.onload = () => { clearTimeout(timer); if(!window.pdfjsLib){fail();return;} window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'; res(window.pdfjsLib); };
    sc.onerror = fail;
    document.head.appendChild(sc);
  }).catch(e=>{pdfjsReady=null;throw e;});
  return pdfjsReady;
}
const pdfSrc = u => /^https:\/\/github\.com\//.test(u) ? PDF_PROXY + encodeURIComponent(u) : u;
let closePdf;
async function openPdf(rawUrl, title, insideOnly = false) {
  const url=safeUrl(rawUrl); if(!url)return;
  closePdf?.();
  const focusFrom=document.activeElement, originalOverflow=document.body.style.overflow;
  const ov = document.createElement('div');
  ov.id = 'pdfv';
  ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true'); ov.setAttribute('aria-labelledby','bbb-pdf-title');
  ov.innerHTML = `<div class="pvbar"><button class="pvx" type="button" aria-label="اقفل قارئ PDF">✕</button><span class="pvt" id="bbb-pdf-title">${esc(title || 'PDF')}</span>${insideOnly?'':`<a class="pvd" href="${esc(url)}" target="_blank" rel="noopener noreferrer">افتح الملف</a>`}</div><div class="pvbar pvtools"><p role="status" aria-live="polite" aria-atomic="true" class="pvstatus"></p><button type="button" class="sec pvretry" hidden>حاول تاني</button></div><div class="pvbody" tabindex="0" aria-label="صفحات الملف"></div>`;
  document.body.appendChild(ov); document.body.style.overflow='hidden';
  const body=ov.querySelector('.pvbody'), status=ov.querySelector('.pvstatus'), retry=ov.querySelector('.pvretry'), x=ov.querySelector('.pvx');
  let current;
  const release = a=>{ if(!a)return; clearTimeout(a.slow);clearTimeout(a.limit); try{a.page?.cancel();}catch{} if(a.task)void Promise.resolve().then(()=>a.task.destroy()).catch(()=>{}); };
  const active=a=>ov.isConnected&&current===a;
  const close = () => { const a=current; current=null; release(a); ov.remove(); document.body.style.overflow=originalOverflow; if(closePdf===close)closePdf=null; if(focusFrom?.isConnected)focusFrom.focus({preventScroll:true}); };
  closePdf=close; x.onclick=close; x.focus();
  ov.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();close();return;}if(e.key!=='Tab')return;const controls=[...ov.querySelectorAll('button:not([hidden]),a[href],[tabindex="0"]')];const i=controls.indexOf(document.activeElement);if((e.shiftKey&&i===0)||(!e.shiftKey&&i===controls.length-1)){e.preventDefault();controls[e.shiftKey?controls.length-1:0]?.focus();}};
  const fallback = insideOnly ? '' : ' أو تفتح الملف مباشرة';
  async function load() {
    const old=current, a={};current=a;release(old);
    body.replaceChildren();body.scrollTop=0;body.setAttribute('aria-busy','true');retry.hidden=true;status.textContent='بنجهّز قارئ الـ PDF…';
    const watch=pages=>{
      clearTimeout(a.slow);clearTimeout(a.limit);
      a.slow=setTimeout(()=>{if(active(a)){status.textContent=pages?`جهزنا ${pages} صفحة. باقي الملف بياخد وقت أطول. تقدر تحاول تاني${fallback}.`:`الملف بياخد وقت أطول. تقدر تستنى أو تحاول تاني${fallback}.`;retry.hidden=false;}},7500);
      a.limit=setTimeout(()=>{if(!active(a))return;current=null;release(a);body.removeAttribute('aria-busy');status.textContent=pages?`باقي الملف ما فتحش في الوقت المتوقع. جرّب تاني${fallback}.`:`الملف ما فتحش في الوقت المتوقع. جرّب تاني${fallback}.`;retry.hidden=false;},40000);
    };
    watch(0);
    try {
      const lib=await loadPdfJs(); if(!active(a))return;
      if(retry.hidden)status.textContent='بنحمّل الملف…';
      a.task=lib.getDocument({url:pdfSrc(url),disableFontFace:true,isEvalSupported:false});
      let last=-1;
      a.task.onProgress=({loaded,total})=>{if(!active(a)||!body.hasAttribute('aria-busy')||!Number.isFinite(total)||total<=0)return;const step=Math.min(95,Math.floor(loaded/total*20)*5);if(step===last)return;last=step;if(retry.hidden)status.textContent=`بنحمّل بيانات الملف… ${step}٪`;};
      const doc=await a.task.promise;if(!active(a))return;
      const dpr=Math.min(window.devicePixelRatio||1,2);
      for(let pn=1;pn<=doc.numPages;pn++) {
        const page=await doc.getPage(pn);if(!active(a))return;
        const w=Math.max(body.clientWidth-8,200), vp0=page.getViewport({scale:1}), vp=page.getViewport({scale:(w/vp0.width)*dpr});
        const cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;cv.style.width=(vp.width/dpr)+'px';cv.className='pvpage';cv.setAttribute('role','img');cv.setAttribute('aria-label',`صفحة ${pn} من ${doc.numPages}`);
        a.page=page.render({canvasContext:cv.getContext('2d'),viewport:vp});await a.page.promise;if(!active(a))return;a.page=null;body.append(cv);
        if(pn===1)body.removeAttribute('aria-busy');
        if(pn<doc.numPages){if(pn===1||retry.hidden===false)status.textContent=`جهزنا ${pn} من ${doc.numPages} صفحة. بنجهّز الباقي…`;retry.hidden=true;watch(pn);}
      }
      clearTimeout(a.limit);clearTimeout(a.slow);retry.hidden=true;
      status.textContent=`الملف جاهز: ${doc.numPages} صفحة.`;
    } catch {
      if(!active(a))return;current=null;release(a);body.removeAttribute('aria-busy');status.textContent=`مقدرناش نفتح الملف كامل هنا. جرّب تاني${fallback}.`;retry.hidden=false;
    }
  }
  retry.onclick = () => { x.focus(); void load(); };
  await load();
}
{ const pvc = document.createElement('style'); pvc.textContent = '#pdfv{position:fixed;inset:0;z-index:99;background:#0b0f14;display:flex;flex-direction:column}#pdfv .pvtools{justify-content:space-between;flex-wrap:wrap;border-top:1px solid #2d3b4b}#pdfv .pvstatus{margin:0;flex:1;min-width:150px;color:#c3d1e0;font-size:13px}#pdfv .pvbar{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#1a2129}#pdfv .pvt{flex:1;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:start}#pdfv .pvx,#pdfv .pvd{background:#2b3646;color:#eee;border:1px solid #3a4654;border-radius:8px;padding:6px 12px;text-decoration:none;cursor:pointer;font-size:14px}#pdfv .pvbody{flex:1;overflow:auto;padding:4px}#pdfv .pvpage{display:block;margin:6px auto;background:#fff;max-width:100%}button.booklink{font:inherit;cursor:pointer;text-align:start}'; document.head.appendChild(pvc); }

const vSeries=()=>S.p.id?import('./learning-series-detail.js?v=amal-roby-e34-1').then(m=>m.seriesDetail(S.p.id,esc)):import('./learning-series.js?v=amal-roby-e34-1').then(m=>m.seriesList(esc));
const vEpisode=()=>import('./learning-episode.js?v=amal-roby-e34-1').then(m=>m.episodeView(S.p.id,S.p.lid,esc,offlineFor()));
const offlineNotice=t=>`<p class="card mut" role="status" data-offline-section>${esc(t)}</p>`;
async function offlineView(){
  if(S.view==='course')return offlineCourseView(await coursePacks.read(S.p.id).catch(()=>null),esc);
  if(S.view==='quiz')return offline.review(S.p.id,S.p.lid);
  if(S.view==='grades')return vGrades();
  if(S.view==='subjects')return vSubjects();
  if(S.view==='list')return (await import('./learning-offline-catalog.js?v=3')).catalogView({S,SEC,GR,esc,copy:readHomeCopy(S.user.uid)});
  if(S.view==='mine')return (await import('./learning-offline-mine.js?v=1')).mineCopyView(readMineCopy(S.user.uid),esc);
  const note={games:'الألعاب بتشتغل على الجهاز. النجوم محفوظة هنا؛ تسجيل يوم المذاكرة محتاج نت.',game:'أوفلاين: اللعب والنجوم على الجهاز. صوت اللعبة حسب دعم الجهاز.',books:'قائمة الكتب محفوظة. فتح روابط الكتب أو حفظ اختيار جديد محتاج إنترنت.',sums:'قائمة الملخصات محفوظة. افتح النسخة اللي حفظتها هنا، وباقي الملفات محتاجة إنترنت.',cards:'كروت المراجعة محفوظة. فتح الكروت أو تحميلها محتاج إنترنت.',xbooks:'قايمة الكتب الخارجية محفوظة. فتح لينك الناشر محتاج إنترنت.',series:'قائمة المسلسلات والحلقات محفوظة. مشاهدة الفيديو تحتاج إنترنت.'}[S.view];
  try{return (note?offlineNotice(note):'')+await VIEWS[S.view]();}
  catch(e){if(offlineFor())return offlineNotice('القسم ده لسه ما اتحفظش على الجهاز. افتحه بالنت الأول.')+await offline.shelf(await coursePacks.list().catch(()=>[]));throw e;}
}

const dashboard = buildTeacherDashboard({ F, S, esc, go, say, render });
const homeServices=()=>!offlineFor()&&!S.cached&&S.user?.uid&&auth.currentUser?.uid===S.user.uid?servicesCards(S.view,S.admin?'admin':S.profile?.role):'';
const schoolFeatures=(includeServices=true)=>offlineFor()?'':`<section class="card bbb-school-features" aria-label="الفصول ومواعيد الحصص"><h3>الفصول والحصص المباشرة</h3><div class="row"><button type="button" class="sec" data-act="nav" data-v="classrooms">فصولي</button><button type="button" class="sec" data-act="nav" data-v="${isTeacher()?'teacherappointments':'appointments'}">${isTeacher()?'مواعيد حصصي':'مواعيد الحصص'}</button></div></section>`+(includeServices?homeServices():'');
const sharing = makeSharing({ F, S, esc, go, dashboard });
async function courseSaveCard(course,enrolled,shared){
  if(shared||!course.published||!enrolled||offlineFor()||!offlineUid()||S.admin||S.profile?.role!=='student'||!sharing.schoolAllowed(course))return '';
  const saved=await coursePacks.read(course.id).catch(()=>null);
  return `<div class="card"><b>الكورس أوفلاين</b><div role="status" data-course-save-status class="mut">${saved?`محفوظ: ${saved.lessons.length} درس للمراجعة. `:''}الشرح وأسئلة المراجعة، من غير تنزيل الفيديوهات تلقائيًا.</div><div class="row" style="margin-top:8px"><button class="sec" type="button" data-act="offlineCourseSave" data-id="${esc(course.id)}">${saved?'حدّث نسخة الكورس':'احفظ الكورس أوفلاين'}</button></div></div>`;
}
async function fetchCoursePack(cid,{existing=false}={}){
  const u=offlineUid(), current=()=>!!u&&offlineUid()===u&&navigator.onLine&&!offlineFor()&&!S.admin&&S.profile?.role==='student';
  if(!current()||!validLearnId(cid))return 'unavailable';
  try{
    const [p,c,en]=await Promise.all([F.getDocFromServer(F.doc(db,'users',u)),F.getDocFromServer(F.doc(db,'courses',cid)),F.getDocFromServer(F.doc(db,'enrollments',u+'_'+cid))]);
    if(!current())return 'unavailable';
    if(!p.exists()||p.data().role!=='student'||!c.exists()||c.data().published!==true||!en.exists()||en.data().uid!==u||en.data().courseId!==cid||(p.data().schoolType&&c.data().schoolTypes?.length&&!c.data().schoolTypes.includes(p.data().schoolType)&&c.data().teacherUid!==u)){await coursePacks.deleteCopy(cid,u);return 'denied';}
    const lessons=(await F.getDocsFromServer(F.collection(db,'courses',cid,'lessons'))).docs.map(d=>({id:d.id,...d.data(),questions:parseQuiz(d.data().quizText)})).sort((a,b)=>(a.order||0)-(b.order||0));
    if(existing&&!lessons.length){await coursePacks.deleteCopy(cid,u);return 'empty';}
    return coursePacks.save(cid,c.data(),lessons,current,{existing});
  }catch(e){if(current()&&e?.code==='permission-denied')await coursePacks.deleteCopy(cid,u).catch(()=>{});return 'unavailable';}
}
let packSync=null;
async function refreshCoursePacks(){
  const u=offlineUid();if(!u||offlineFor()||!navigator.onLine)return;
  if(S.admin||S.profile?.role!=='student'){await coursePacks.clear(u).catch(()=>{});return;}
  if(packSync?.uid===u)return packSync.task;
  const sync={uid:u};packSync=sync;sync.task=(async()=>{try{const rows=await coursePacks.list();for(const row of rows){if(!navigator.onLine||offlineUid()!==u)break;await fetchCoursePack(row.cid,{existing:true});}if(rows.length&&!offlineFor()&&offlineUid()===u&&['course','offline'].includes(S.view))await render();}finally{if(packSync===sync)packSync=null;}})().catch(()=>{});return sync.task;
}

const vMine=()=>import('./learning-mine.js?v=mistakes-1').then(m=>m.myCoursesView({S,F,db,auth,colSnap,lessonsOf,eid,savedHtml,dashboard,esc,sharing,saveMineCopy,maySnapshot:!offlineFor(),onlyMine:teacherFlow?.key==='mine',schoolFeatures}));
const libraryStage=()=>S.view==='books'?S.bk:S.view==='cards'?S.cd:S.view==='xbooks'?S.xb:S.sm;
const libraryTitle=()=>S.view==='cards'?'كروت المراجعة':S.view==='xbooks'?'الكتب الخارجية':'الكتب والملخصات';
const libraryLanding=()=>`<main class="bbb-home" data-library-stages><section aria-labelledby="bbb-library-title"><div class="bbb-home-heading"><h2 id="bbb-library-title">${libraryTitle()}</h2><small>اختار المرحلة التعليمية</small></div><div class="bbb-home-stages">${homeStages.map(([id,title,sub],i)=>`<button type="button" class="bbb-home-stage" data-act="libraryStage" data-v="${id}"><b>${title}</b><small>${sub}</small>${homeArt(i)}</button>`).join('')}</div></section><p style="margin-top:14px"><a class="sec" href="pdf-tools.html" style="display:inline-flex;align-items:center;min-height:44px;text-decoration:none">أدوات PDF: دمج وتقسيم وضغط الملفات</a></p></main>`;
const libraryCrumb=stage=>`<div class="bbb-grade-title" data-library-stage="${stage}"><button type="button" data-act="libraryLanding" aria-label="رجوع للمراحل التعليمية">→</button><strong>${SEC[stage]}</strong></div>`;
function libraryRow(grid,type,stage,grade,title,i,count,content){
 grade=libraryGradeCode(stage,grade);
 const selected=S.libGrade;
 if(selected&&selected!=='all'){
  if(selected!==grade)return '';
  if(S.libSubject==='english')return `<section data-library-content="${type}"><div class="bbb-grade-title"><button type="button" data-act="returnLibrarySubjects" aria-label="رجوع للمواد">→</button><h2>${esc(title)} · الإنجليزي</h2></div>${content}</section>`;
  return grid({title,stage,grade,count,esc,offline:offlineFor(),mode:type});
 }
 const info=type==='books'?(count===1?'كتاب متاح':count===2?'كتابين متاحين':count?`${count} كتب متاحة`:'مفيش كتب متاحة لسه'):(count===1?'مصدر واحد متاح':count===2?'مصدرين متاحين':count?`${count} مصادر متاحة`:'مفيش ملخصات متاحة لسه');
 const amount=offlineFor()&&count?`${count} ${type==='books'?'كتب في القايمة':'مصادر في القايمة'} · الفتح محتاج نت`:info;
 return `<button type="button" class="bbb-grade-row" data-act="pickLibraryGrade" data-v="${esc(grade)}" data-library-grade="${type}-${stage}-${grade}" data-available="${!!count}"><span><strong>${esc(title)}</strong><small>${esc(amount)}</small></span>${homeArt(i+2)}</button>`;
}
const vBooks=async()=>{if(!S.bk)return libraryLanding();const [{booksView},{subjectGrid}]=await Promise.all([import('./learning-books.js?v=library-subject-1'),import('./subject-grid.js?v=term-tag-1')]);return libraryCrumb(S.bk)+booksView({S,SEC,GR,mySt,soon,stBar,linkRow,libraryRow:libraryRow.bind(null,subjectGrid),offline:offlineFor()});};
const vSums=async()=>{if(!S.sm)return libraryLanding();const [{summariesView},{subjectGrid}]=await Promise.all([import('./learning-summaries.js?v=library-subject-1'),import('./subject-grid.js?v=term-tag-1')]);return libraryCrumb(S.sm)+await summariesView({S,SEC,GR,mySt,soon,stBar,linkRow,esc,safeUrl,mobilePdfLabel,starBtn,libraryRow:libraryRow.bind(null,subjectGrid),offline:offlineFor(),localPdfCard:S.sm==='primary'&&(!S.libGrade||S.libGrade==='all')?await localPdf.card({offline:offlineFor()}):''});};
const vCards=async()=>{if(!S.cd)return libraryLanding();const gallery=await import('./lesson-review-cards.js?v=batch-5').then(m=>m.reviewGallery(esc,S.cd,offlineFor())).catch(()=>'');return libraryCrumb(S.cd)+gallery;};
const xbGradeName=(sec,g)=>{const names={foundation:'تأسيس',primary:['أولى','تانية','تالتة','رابعة','خامسة','سادسة'],prep:['أولى','تانية','تالتة'],secondary:['أولى','تانية','تالتة']}[sec];const n=Array.isArray(names)?names[Number(g)-1]:names;return n?`${n} ${sec==='primary'?'ابتدائي':sec==='prep'?'إعدادي':sec==='secondary'?'ثانوي':''}`.trim():'';};
const vXBooks=async()=>{
  if(!S.xb)return libraryLanding();
  const mod=await import('./external-books.js?v=2').catch(()=>({EXTERNAL_BOOKS:[],EXTERNAL_PUBLISHERS:[]}));
  const list=(mod.EXTERNAL_BOOKS||[]).filter(b=>b&&b.sec===S.xb&&b.url&&/^https?:/i.test(b.url));
  const pubs=(mod.EXTERNAL_PUBLISHERS||[]).filter(p=>p&&p.url&&/^https?:/i.test(p.url));
  const head=libraryCrumb(S.xb);
  const linkStyle='display:inline-flex;align-items:center;min-height:44px;padding-inline:12px;margin-block:6px';
  const pubBlock=pubs.length?`<section aria-labelledby="bbb-xpublishers-heading" style="margin-block-start:14px"><h3 id="bbb-xpublishers-heading" style="margin-block:0 6px;font-size:15px">صفحات ناشرين</h3>${pubs.map(p=>`<article class="card" data-external-publisher><b>${esc(p.name||'')}</b>${p.note?`<div class="mut">${esc(p.note)}</div>`:''}<a class="sec" style="${linkStyle}" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">افتح عند الناشر</a></article>`).join('')}</section>`:'';
  if(!list.length)return head+`<section class="card" data-external-books-empty><b>لسه مفيش كتب خارجية للمرحلة دي</b><div class="mut">بنجمع لينكات الكتب من الناشرين، وأول ما توصل بتنزل هنا بلينك للناشر. مفيش نسخ مرفوعة على Bit by Bit.</div></section>`+pubBlock;
  const rows=list.map(b=>`<article class="card" data-external-book><b>${esc(b.t||'')}</b><div class="mut">${esc([b.kind,xbGradeName(S.xb,b.g),b.pub||b.a].filter(Boolean).join(' · '))}</div>${b.note?`<div class="mut">${esc(b.note)}</div>`:''}<a class="sec" style="${linkStyle}" href="${esc(b.url)}" target="_blank" rel="noopener noreferrer">${esc(b.cta||'صفحة الشراء عند الناشر')}</a>${b.collection&&/^https?:/i.test(b.collection)?`<a class="sec" style="${linkStyle};margin-inline-start:6px" href="${esc(b.collection)}" target="_blank" rel="noopener noreferrer">كل كتب الصف</a>`:''}</article>`).join('');
  return head+`<section aria-labelledby="bbb-xbooks-heading"><h2 id="bbb-xbooks-heading" style="margin-block:0 4px">كتب خارجية · ${esc(SEC[S.xb]||'')}</h2><p class="mut" style="margin-block:0 8px">دي كتب من الناشرين، بنوجهك ليها بلينك. مش نسخ مرفوعة على Bit by Bit.</p>${rows}</section>`+pubBlock;
};
const offlineShelfView=async()=>(await localPdf.card({offline:offlineFor(),shelf:true}))+await offline.shelf(await coursePacks.list().catch(()=>[]));
let teacherFlow=null;
function closeTeacherPopup(){const old=teacherFlow;teacherFlow=null;if(!old)return;S.hist=old.hist;S.view='teach';S.p={};S.msg='';void render().then(()=>{if(S.view==='teach')$app.querySelector(`[data-act=teacherPopup][data-key=${old.key}]`)?.focus();});}
function newLessonEditor(){
  const template=$app.querySelector('[data-new-lesson]');if(!template||!isTeacher()||offlineFor())return;
  const trigger=$app.querySelector('[data-act=openLessonEditor]');
  mountPopup($app,'lessonEditor',template.firstElementChild.cloneNode(true),()=>{if(teacherFlow?.key==='teacherlesson'){closeTeacherPopup();return;}trigger?.focus();});
}
let salmaMod;
const virtualFollow=()=>import('./virtual-teachers.js?v=ask-teacher-2').then(({isFaculty,facultyRows})=>makeVirtualFollow({auth,S,esc,offline:offlineFor,say,render,known:isFaculty,facultyRows}));
const salmaProfile=()=>salmaMod||=(import('./faculty-salma.js?v=3').then(m=>m.salmaFaculty({F,db,auth,S,esc,offline:offlineFor,GR,sharing,say,render})).catch(e=>{salmaMod=null;throw e;}));
const directory=realTeachers({F,db,auth,S,esc,offline:offlineFor,go,render,say});
let appointmentsModule;
const appointments=()=>appointmentsModule||=(import('./live-appointments.js?v=1').then(m=>m.liveAppointments({F,db,S,auth,esc,go,render})).catch(e=>{appointmentsModule=null;throw e;}));
let classroomsView;
const classrooms=()=>classroomsView||=(import('./learning-classrooms.js?v=digest-1').then(m=>m.learningClassrooms({F,db,auth,S,esc,go,render,offline:offlineFor,schoolAllowed:sharing.schoolAllowed,wallTime})).catch(e=>{classroomsView=null;throw e;}));
const classHistory=()=>{const uid=auth.currentUser?.uid,params=S.p;const current=()=>!S.cached&&!offlineFor()&&S.view==='classhistory'&&uid===S.user?.uid&&S.p===params;return import('./classroom-history.js?v=1').then(m=>m.classroomHistory({F,db,auth,uid,current,esc}));};

async function facultyCourses(staff){
 if(offlineFor()||!S.user||S.cached||auth.currentUser?.uid!==S.user.uid)return null;
 const uid=S.user.uid;
 try{const q=await F.getDocsFromServer(F.query(availableCourses(),F.where('teacherUid','==',EDITORIAL_UID)));if(auth.currentUser?.uid!==uid||S.user?.uid!==uid||offlineFor())return null;return q.docs.map(d=>({id:d.id,...d.data()})).filter(c=>c.published===true&&validLearnId(c.id)&&sharing.schoolAllowed(c)&&courseStaff(c)?.id===staff);}
 catch{return null;}
}
const VIEWS = { ...dashboard.views, classrooms:()=>classrooms().then(m=>m.view()), appointments:()=>appointments().then(m=>m.student()), teacherappointments:()=>appointments().then(m=>m.teacherView(S.p)), classhistory:classHistory, teachernewcourse:vNewCourse, teachersaved:()=>savedHtml(), offline: offlineShelfView, offlineLesson: () => offlineFor()?offline.page(S.p.id,S.p.lid,dlgHtml):'<div class="card mut">بنتأكد إن الدرس متاح لحسابك…</div>', shareteacher: sharing.profile, sharedcourse: () => vCourse(true), sharedlesson: () => vLesson(true), exam: async () => (await examModule()).examView(S,esc,offlineFor()), games: async () => (await gamesModule()).vGames(S), game: async () => {const p=S.p;const [core,view]=await Promise.all([gamesModule(),import('./learning-game.js?v=a11y-1')]);if(S.view!=='game'||S.p!==p)return '';core.openGame(p,{S,go,render,markStudyDay});return view.vGame(S);}, series: vSeries, episode:vEpisode, sums: vSums, cards: vCards, xbooks: vXBooks, books: vBooks, stats: vStats, cert: vCert, portfolio:()=>import('./learning-portfolio.js?v=portfolio-4').then(m=>m.vPortfolio({S,F,db,auth,esc,parseQuiz})), home: vHome, list: vHome, grades: vGrades, subjects:vSubjects, faculty: async()=>{const staff=S.p.staff;const [{facultyPage},salma,real,assigned,follow]=await Promise.all([import('./virtual-teachers.js?v=ask-teacher-2'),staff==='salma'&&!offlineFor()?salmaProfile().then(m=>m.view()):null,!staff?directory.directory():null,staff?facultyCourses(staff):null,staff?virtualFollow().then(m=>m.view(staff)):null]);return facultyPage(staff,salma||{},real||{},assigned,esc,staff==='salma'?salma?.follow:follow);}, studentfollows:async()=>{const [f,m,v]=await Promise.allSettled([dashboard.views.studentfollows(),salmaProfile().then(m=>m.manage()),virtualFollow().then(m=>m.manage())]);return (f.status==='fulfilled'?f.value:'<h2>المدرسون اللي بتتابعهم</h2><p class="card mut">متابعة حسابات المدرسين مش متاحة دلوقتي.</p>')+(m.status==='fulfilled'?m.value:'')+(v.status==='fulfilled'?v.value:'');}, course: vCourse, lesson: vLesson, quiz: () => import('./learning-quiz.js?v=essay-live-1').then(m=>m.quizView({S,F,db,eid,esc,parseQuiz,loadQuizAccess,essayPaused:ESSAY_PAUSED})), mine: vMine, mistakes: () => import('./learning-mistakes.js?v=3').then(m=>m.mistakesView({S,F,db,esc,eid,colSnap})), teach: vTeach, editcourse: vEdit, editlesson: vEditLesson, admin: vAdmin };

let renderTicket = 0, displayedView, displayedPageKey, transitionStop;
const pageWaitText={classrooms:'بنحمّل الفصول…',classhistory:'بنحمّل سجل الفصل…',course:'بنحمّل الكورس…',sharedcourse:'بنحمّل الكورس…',lesson:'بنفتح الدرس…',sharedlesson:'بنفتح الدرس…',quiz:'بنتأكد إن الاختبار متاح…',books:'بنحمّل الكتب…',sums:'بنحمّل الملخصات…',faculty:'بنحمّل دليل المدرّسين…',list:'بنحمّل الكورسات…',teach:'بنجهّز صفحة المدرّس…',admin:'بنجهّز صفحة الإدارة…'};
const waitText=view=>Object.hasOwn(pageWaitText,view)?pageWaitText[view]:'بنجهّز الصفحة…';
function fullPageWait(view,current,retry){
  let page;
  const reveal=setTimeout(()=>{
    if(!current()||offlineFor())return;
    page=document.getElementById('bbb-classes-loading').content.firstElementChild.cloneNode(true);
    delete page.dataset.classesLoading;page.dataset.fullPageLoading='';
    page.querySelector('h1').id='bbb-transition-title';page.setAttribute('aria-labelledby','bbb-transition-title');
    page.querySelector('[data-class-load-status]').textContent=waitText(view);
    page.querySelector('[data-class-load-retry]').addEventListener('click',e=>{e.preventDefault();if(current())retry();});
    $app.inert=true;document.body.append(page);
  },160);
  const recover=setTimeout(()=>{if(current()&&page?.isConnected){page.querySelector('[data-class-load-status]').textContent='التحميل واخد وقت أطول من المعتاد.';page.querySelector('[data-class-load-retry]').hidden=false;}},12000);
  const stop=()=>{clearTimeout(reveal);clearTimeout(recover);if(page?.isConnected){page.remove();$app.inert=false;}if(transitionStop===stop)transitionStop=null;};
  transitionStop=stop;return stop;
}

let motionModule;
const motion=()=>motionModule??=import('./learning-motion.js?v=1').catch(()=>null);
function signedInMotion(view,current){
  if(!S.user||S.cached||!current())return()=>{};
  let alive=true,stop=()=>{};
  const offline=offlineFor();
  void motion().then(m=>{if(m&&alive&&current())stop=m.begin(offline?'cache':view,{offline,current});});
  return()=>{alive=false;stop();};
}
async function render({finishRestore=false,retryPage=false} = {}) {
  if (restoringSession&&!finishRestore) return;
  localPdf.close();
  const ticket = ++renderTicket;
  transitionStop?.();
  offline.release();
  const guardedUid = S.user?.uid;
  const renderingAdmin = S.view === 'admin' || S.view === 'teacherrequestreview';
  const adminUid = renderingAdmin ? auth.currentUser?.uid : null;
  const focusedMatch=S.view==='game'&&$app.contains(document.activeElement)&&document.activeElement.matches('button[data-a=flip]') ? document.activeElement.dataset.i : null;
  let body,renderFailed=false;
  const stillCurrent=()=>ticket===renderTicket&&guardedUid===S.user?.uid&&!!guardedUid&&guardedUid===auth.currentUser?.uid;
  const view=S.view, viewKey=JSON.stringify([view,S.p?.id||null,S.p?.lid||null,S.p?.staff||null,S.section,S.grade,S.subject]);
  const classEntry=view==='classrooms'&&!offlineFor()&&S.user&&stillCurrent()&&(finishRestore||displayedView!=='classrooms');
  const classWait=classEntry?setTimeout(()=>{if(stillCurrent())showClassesLoading();},120):null;
  const pageKey=JSON.stringify([view,S.p?.id||null,S.p?.lid||null,S.p?.staff||null,S.p?.part||null,S.p?.course||null,S.p?.lesson||null]);
  const fullBoot=!!$app.querySelector('[data-full-boot]');
  const fullWait=!classEntry&&!offlineFor()&&!S.cached&&!teacherFlow&&stillCurrent()&&view!=='auth'&&view!=='offline'&&view!=='offlineLesson'&&!fullBoot&&(retryPage||!!displayedPageKey&&pageKey!==displayedPageKey);
  const stopMotion=classEntry?()=>clearTimeout(classWait):fullWait?fullPageWait(view,stillCurrent,()=>render({finishRestore,retryPage:true})):fullBoot?()=>{}:signedInMotion(view,stillCurrent);
  try {
    if (!S.user) body = offlineFor()?'<section class="card" data-offline-guest><h2>إنت أوفلاين</h2><p>التطبيق فتح من غير نت. محتاج اتصال عشان تسجّل الدخول لأول مرة أو تفتح كورسات جديدة.</p><button type="button" data-act="retryOnline">جرّب تاني</button></section>':vAuth();
    else if (offlineFor() && S.view==='home') body=offlineHome(readHomeCopy(guardedUid));
    else if (offlineFor() && availableOffline(S.view)) body=await offlineView();
    else if (offlineFor() && S.view!=='offlineLesson' && S.view!=='lesson') body = await offlineShelfView();
    else if ((dashboard.teacherOnly(S.view) || S.view==='teacherappointments') && !isTeacher()) body = '<div class="card">القسم ده للمدرسين بس.</div>';
    else if (renderingAdmin && !S.admin) body = '<div class="card">القسم ده للإدارة بس.</div>';
    else body = await VIEWS[S.view]();
  } catch (e) { if (ticket !== renderTicket || S.user?.uid !== guardedUid) {stopMotion();return;} console.error(e); S.msg = errText(e); S.good = false; body = ''; renderFailed=true; }
  if (!offlineFor() && S.admin && (!S.pendAt || Date.now() - S.pendAt > 60000)) { try { const pu = await colSnap(F.query(F.collection(db, 'users'), F.where('wantsTeacher', '==', true))); S.pend = pu.filter(u => u.role !== 'teacher').length; S.pendAt = Date.now(); } catch (e) { /* count unavailable */ } }
  stopMotion();
  if (ticket !== renderTicket || S.user?.uid !== guardedUid) return;
  if (renderingAdmin && auth.currentUser?.uid !== adminUid) return;
  if(finishRestore){
    if(guardedUid!==auth.currentUser?.uid)return;
    if(renderFailed){showRestoreHome('error');return;}
    restoringSession=false;
  }
  const bk = (S.user && S.view !== 'auth' && !['grades','subjects'].includes(S.view) && !(libraryMode(S.view)&&S.libGrade&&S.libGrade!=='all') && !(S.view==='classrooms'&&(S.p.id||S.p.part)) && S.hist && S.hist.length) ? '<button class="sec back-nav" data-act="goback" style="width:100%;margin-bottom:8px">→ رجوع</button>' : '';
  const flow=teacherFlow && !offlineFor() && !S.cached && isTeacher() && guardedUid===teacherFlow.uid ? teacherFlow : null;
  const promptLesson=S.view==='editcourse' && S.p.newLesson===true;
  const popupBody=flow&&!promptLesson?body:null;
  if(popupBody!==null)body=dashboard.dashboardTop();
  displayedView=view;displayedPageKey=pageKey;
  if(renderFailed)body='<section class="card" data-render-failed><p>حصلت مشكلة وإحنا بنجهّز الصفحة دي.</p><button type="button" class="sec" data-act="retryFullPage">حاول تاني</button><button type="button" class="sec" data-act="reloadPage">إعادة تحميل الصفحة</button></section>';
  $app.innerHTML = header() + bk + msgBox() + (S.user&&!S.cached&&!offlineFor()&&S.view==='home'&&!body.startsWith('<main class="bbb-home">')?offlineCard():'') + (S.user&&!S.cached&&['books','sums','cards','xbooks'].includes(S.view)&&(!offlineFor()||availableOffline(S.view))?librarySwitcher():'') + body + nav(offlineFor());
  if(focusedMatch!==null&&view==='game') {
    const cards=[...$app.querySelectorAll('button[data-a=flip]:not(:disabled)')];
    (cards.find(c=>c.dataset.i===focusedMatch)||cards.find(c=>Number(c.dataset.i)>Number(focusedMatch))||cards[0]||$app.querySelector('button[data-a=again]'))?.focus({preventScroll:true});
  }
  if(stillCurrent()&&!S.cached&&!flow&&!promptLesson)void motion().then(m=>{if(m&&stillCurrent())m.settle($app,viewKey,{error:renderFailed});});
  const liveForm=$app.querySelector('[data-live-editor]');if(S.view==='teacherappointments'&&liveForm&&!teacherFlow)installPickers(liveForm);
  void sharing.prepareLessonShare($app.querySelector('[data-act=shareLessonNow]'));
  mountTeacherRail($app);
  mountReaderRecap($app);
  const cm=$app.querySelector('[data-lesson-comments]');
  if(cm){
    const {course:cid,lesson:lid,owner}=cm.dataset, admin=!!S.admin;
    const draw=(rows,failed)=>{if(cm.isConnected&&ticket===renderTicket&&S.user?.uid===guardedUid&&S.p.id===cid&&S.p.lid===lid)cm.innerHTML=cmHtml(rows,cid,lid,guardedUid,owner,admin,failed);};
    colSnap(F.collection(db,'courses',cid,'lessons',lid,'comments')).then(rows=>draw(rows.map(x=>({...x,ms:x.ts?.toMillis?.()||Date.now()})).sort((p,q)=>q.ms-p.ms).slice(0,60),false),()=>draw([],true));
  }
  hydrateTeacherRail($app,esc,guardedUid,S.profile?.role,async()=>{
    if(offlineFor()||S.cached)return readFollowsCopy(guardedUid)||new Set();
    const current=()=>!S.cached && S.view==='home' && S.section==='all' && !!S.profile && guardedUid===auth.currentUser?.uid && guardedUid===S.user?.uid && ticket===renderTicket;
    if(!current())return null;
    const snap=await F.getDocsFromServer(F.collection(db,'studentTeacherFollows',guardedUid,'teachers'));
    if(!current())return null;
    const followed=new Set(snap.docs.map(row=>row.id));
    saveFollowsCopy(guardedUid,followed);
    return followed;
  },async ids=>{
    const current=()=>!offlineFor()&&!S.cached&&S.view==='home'&&S.section==='all'&&!!S.profile&&guardedUid===auth.currentUser?.uid&&guardedUid===S.user?.uid&&ticket===renderTicket;
    if(!current())return null;
    const avatars=new Map(),directory=F.collection(db,'bbbTeacherDirectory');
    for(let i=0;i<ids.length;i+=30){
      if(!current())return null;
      const group=ids.slice(i,i+30);
      const snap=await F.getDocsFromServer(F.query(directory,F.where(F.documentId(),'in',group),F.limit(30)));
      if(!current())return null;
      for(const row of snap.docs)avatars.set(row.id,row.data().avatar);
    }
    return avatars;
  });
  const railSlot=$app.querySelector('[data-teacher-filter-choices]');
  if(railSlot&&!railSlot.children.length)railSlot.outerHTML=homeFacultyFallback();
  window.scrollTo(0, 0);
  dashboard.onRendered();
  if(popupBody!==null){const d=mountPopup($app,flow.key,popupBody,closeTeacherPopup);if(S.msg){const status=document.createElement('p');status.setAttribute('role','status');status.textContent=S.msg;d.children[1].prepend(status);}}
  if(promptLesson){S.p.newLesson=false;newLessonEditor();}
}

async function loadQuizAccess(id,lid){
  const params=S.p,viewer=auth.currentUser?.uid;
  const stillHere=()=>!!viewer&&viewer===S.user?.uid&&viewer===auth.currentUser?.uid&&!S.cached&&!offlineFor()&&navigator.onLine&&S.view==='quiz'&&S.p===params&&params.id===id&&params.lid===lid;
  if(!stillHere()||!validLearnId(id)||!validLearnId(lid))return null;
  try{
    const [c,en]=await Promise.all([F.getDocFromServer(F.doc(db,'courses',id)),F.getDocFromServer(F.doc(db,'enrollments',eid(id)))]);
    if(!stillHere()||!c.exists()||!en.exists()||!sharing.schoolAllowed(c.data())||(!c.data().published&&c.data().teacherUid!==viewer))return null;
    const l=await F.getDocFromServer(F.doc(db,'courses',id,'lessons',lid));
    return stillHere()&&l.exists()?{viewer,c:c.data(),l:l.data(),stillHere}:null;
  }catch(e){if(e?.code==='permission-denied'||e?.code==='unauthenticated')return null;throw e;}
}
/* ---------- actions ---------- */
// اسأل المدرس: شيت محادثة بيستخدم مادة المدرس صاحب الصفحة (الفلترة نفسها بتحصل على السيرفر).
function askTeacherSheet(d){
  if(document.getElementById('bbb-ask')) return;
  const staff=String(d.staff||''), name=String(d.name||'المدرس'), subject=String(d.subject||'');
  const wrap=document.createElement('div');
  wrap.id='bbb-ask'; wrap.setAttribute('role','dialog'); wrap.setAttribute('aria-modal','true');
  wrap.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center';
  wrap.innerHTML='<div class="card" dir="rtl" style="width:100%;max-width:520px;max-height:86vh;display:flex;flex-direction:column;gap:8px;border-radius:16px 16px 0 0;padding:12px;margin:0">'
    +'<div style="display:flex;align-items:center;gap:8px"><b style="flex:1">اسأل '+esc(name)+'</b><button type="button" class="sec sm" data-close="1">إغلاق</button></div>'
    +'<div class="mut" style="font-size:12px">'+esc(subject?('هترد عليك في '+subject+' بس'):'من شرح الدروس')+'</div>'
    +'<div id="bbb-ask-log" style="flex:1;overflow:auto;display:flex;flex-direction:column;gap:8px;padding:4px 0;min-height:120px"></div>'
    +'<div style="display:flex;gap:6px"><input id="bbb-ask-q" type="text" placeholder="اكتب سؤالك…" style="flex:1;min-width:0;padding:10px;border-radius:10px;border:1px solid #3a4358;background:transparent;color:inherit;font:inherit" /><button type="button" class="sec" id="bbb-ask-send" style="white-space:nowrap">اسأل</button></div>'
    +'</div>';
  document.body.appendChild(wrap);
  const log=wrap.querySelector('#bbb-ask-log'), inp=wrap.querySelector('#bbb-ask-q'), btn=wrap.querySelector('#bbb-ask-send');
  const bubble=(txt,mine)=>{const b=document.createElement('div');b.style.cssText='align-self:'+(mine?'flex-start':'stretch')+';background:'+(mine?'#2f4a7a':'#222a3a')+';color:#f2f4f8;padding:8px 10px;border-radius:10px;white-space:pre-wrap;line-height:1.7';b.textContent=txt;log.appendChild(b);log.scrollTop=log.scrollHeight;return b;};
  const close=()=>wrap.remove();
  wrap.addEventListener('click',e=>{if(e.target===wrap||e.target.dataset.close)close();});
  bubble('أهلاً بيك 👋 اسألني في '+(subject||'الدروس')+' وأنا أجاوبك من الشرح.',false);
  const send=async()=>{
    const q=String(inp.value||'').trim(); if(!q||btn.disabled)return;
    bubble(q,true); inp.value=''; btn.disabled=true;
    const wait=bubble('بفكر…',false);
    try{
      const idToken=auth.currentUser?await auth.currentUser.getIdToken():'';
      const r=await fetch(ASSIST_API+'/api/ask',{method:'POST',headers:{'content-type':'application/json',...(idToken?{authorization:'Bearer '+idToken}:{})},body:JSON.stringify({q,teacher:staff})});
      const j=await r.json();
      wait.textContent=j.answer||(j.error==='auth_required'?'سجّل دخولك الأول عشان تسأل.':'حصلت مشكلة، جرّب تاني.');
    }catch(e){ wait.textContent='النت مش متاح دلوقتي، جرّب تاني.'; }
    btn.disabled=false; log.scrollTop=log.scrollHeight;
  };
  btn.addEventListener('click',send);
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();send();}});
  setTimeout(()=>{try{inp.focus();}catch(e){}},60);
}
const ACT = {
  askTeacher:d=>askTeacherSheet(d),
  teacherDirectoryToggle:async(d,el)=>{if(el.disabled)return;el.disabled=true;try{await directory.toggle(d.v);}finally{if(el.isConnected)el.disabled=false;}},
  teacherDirectoryPage:d=>directory.page(d.id),
  virtualFacultyFollow:(d,el)=>!offlineFor()?virtualFollow().then(m=>m.toggle(d,el)):null,
  salmaShowLessons:(d,el)=>salmaProfile().then(m=>m.showLessons(d.id,el)),
  ...dashboard.actions,
  ...sharing.actions,
  classroomRemoveMember:(d,el)=>classrooms().then(m=>m.removeMember(d,el)),
  classroomTool:(d,el)=>classrooms().then(m=>m.content.action(d,el)),
  liveScheduleJoin:(d,el)=>S.view==='appointments'&&!offlineFor()?appointments().then(m=>m.join(d.course,d.id,el)):null,
  classroomsBack:()=>{if(S.view==='classrooms'&&!offlineFor())go('classrooms',{},true);},
  classroomsCreate:()=>{if(S.view==='classrooms'&&isTeacher()&&!offlineFor())go('classrooms',{part:'create'},true);},
  classroomsOpen:d=>{if(S.view==='classrooms'&&!offlineFor()&&/^[a-zA-Z0-9_-]{12,40}$/.test(d.id))go('classrooms',{id:d.id},true);},
  liveScheduleCancel:()=>{if(S.view==='teacherappointments')go('teacherappointments',{},true);},
  liveScheduleEdit:d=>{if(S.view==='teacherappointments'&&isTeacher()&&!offlineFor())go('teacherappointments',{id:d.id,course:d.course},true);},
  liveScheduleRemove:d=>S.view==='teacherappointments'&&isTeacher()&&!offlineFor()?appointments().then(m=>m.remove(d.course,d.id)):null,
  teacherPopup:async(d,el)=>{const key=d.key;if(!Object.hasOwn(shortcuts,key)||key==='services'||S.view!=='teach'||!el.isConnected)return;const uid=await teacherRoute('teach');if(!uid)return;teacherFlow={key,uid,hist:Array.isArray(S.hist)?[...S.hist]:[]};go(shortcuts[key][1],{},true);},
  openLessonEditor:d=>{if(S.view==='editcourse'&&d.id===S.p.id)newLessonEditor();},
  quizRemoveQuestion:(d,el)=>{if(el.form?.dataset.kind==='popup')el.closest('fieldset.dash-question')?.remove();else dashboard.actions.quizRemoveQuestion(d,el);},
  lessonAddQuestion:(d,el)=>{const list=el.form?.querySelector('.dash-questions');if(list&&list.childElementCount<10)list.insertAdjacentHTML('beforeend',dashboard.quizQuestion());else if(list)keepError(el.form,'الحد الأقصى ١٠ أسئلة.');},
  lessonAddEssay:(d,el)=>{const list=el.form?.querySelector('.dash-questions');if(list&&list.childElementCount<10)list.insertAdjacentHTML('beforeend',dashboard.quizQuestion({essay:true}));else if(list)keepError(el.form,'الحد الأقصى ١٠ أسئلة.');},
  teacherRailOpen:d=>{if(/^[A-Za-z0-9_-]{1,128}$/.test(d.id)) go('shareteacher',{id:d.id});},
  learningParent,
  openquiz: d => {if(!offlineFor()&&['lesson','sharedlesson'].includes(S.view)&&S.p.id===d.id&&S.p.lid===d.lid)go('quiz',{id:d.id,lid:d.lid});},
  goback: () => {if(learningViews.includes(S.view)||shareViews.includes(S.view)){learningParent();return;}if(S.view==='grades'&&history.state?.bbbGrade&&readGradeAddress()){history.back();return;}if(S.view==='grades'){S.section='all';S.hist=[];if(!openIndependent('home'))go('home',{},true);return;}goBack();},
  homeRetry: () => {if(navigator.onLine){linkStatus='restoring';void refreshCurrentLesson();}},
  offlineHomeShelf: () => {if(offlineFor()&&S.view==='home')go('offline');},
  salmaFacultyFollow: (d,el)=>!offlineFor()?salmaProfile().then(m=>m.toggle(d,el)):null,
  openGrades: d => {if((!offlineFor()||availableOffline('grades'))&&stageKeys.includes(d.v))go('grades',{stage:d.v});},
  mistakes: () => {if(S.view==='mine')go('mistakes',{},true);},
  gsopen: () => {if(S.view==='home')sheetOpen('search');},
  notifopen: () => {if(S.view==='home')sheetOpen('notif');},
  gsclose: () => sheetClose(),
  gsearch: d => {if(S.view==='home'&&validLearnId(d.id)&&validLearnId(d.lid)){sheetClose();go('lesson',{id:d.id,lid:d.lid});}},
  notifgo: d => {if(S.view==='home'&&validLearnId(d.id)&&validLearnId(d.lid)){sheetClose();go('lesson',{id:d.id,lid:d.lid});}},
  notifseen: () => {if(S.view==='home'){notifMarkSeen(S.user?.uid);void render();}},
  pickStageGrade: d => {
    if((offlineFor()&&!availableOffline('list'))||S.view!=='grades'||S.p.stage!==d.stage||!stageKeys.includes(d.stage)||!Object.hasOwn(GR[d.stage],d.v))return;
    S.section=d.stage;S.grade=d.v;S.filter='all';S.subject='all';S.teacher='all';S.fo={};S.q='';S.hist=[];
    go('subjects');
  },
  openTerm: d => {const t=String(d.t||'');if(!['1','2'].includes(t))return;if(S.view!=='subjects'||!stageKeys.includes(S.section)||S.grade==='all'||!validGrade(S.section,S.grade))return;go('subjects',{level:S.section,grade:S.grade,term:t});},
  openCourseSubject: d => {if(S.view==='subjects'&&stageKeys.includes(S.section)&&S.grade!=='all'&&validGrade(S.section,S.grade)&&(!offlineFor()||availableOffline('list'))){if(!knownSubject(d.subject))return;S.subject=d.subject;S.filter='all';S.teacher='all';S.q='';S.fo={};if(!openIndependent('list'))go('list');}},
  returnSubjectsGrade: () => {if(S.view==='subjects')learningParent();},
  gact: async d => (await gamesModule()).gAct(d, { S, go, render, markStudyDay }),
  examstart: async () => {const m=await examModule();if(S.view!=='exam'||(offlineFor()&&!await m.offlineExamReady()))return;S.ex=m.examNew();render();},
  exampick: async d => {const exam=S.ex,index=exam?.i,uid=S.user?.uid,m=await examModule();if(offlineFor()&&!await m.offlineExamReady())return;if(!exam||exam.done||S.view!=='exam'||S.user?.uid!==uid||S.ex!==exam||exam.i!==index)return;m.examPick(exam,Number(d.i));render();},
  examback: async () => { (await examModule()).examBack(S.ex); render(); },
  libraryStage: d => {if(!['books','sums','cards','xbooks'].includes(S.view)||!stageKeys.includes(d.v)||(offlineFor()&&!availableOffline(S.view)))return;applyLearningFilters({view:S.view,level:d.v,grade:'all'});go(S.view);},
  libraryTab: d => {if(!['books','sums','cards','xbooks'].includes(S.view)||!['books','sums','cards','xbooks'].includes(d.v)||S.view===d.v)return;const level=libraryStage()||null;applyLearningFilters({view:d.v,level,grade:level?(S.libGrade||'all'):'all'});go(d.v);},
  pickLibraryGrade:d=>{const stage=libraryStage();if(libraryMode(S.view)&&stage&&d.v!=='all'&&validGrade(stage,d.v)){S.libGrade=d.v;S.libSubject='all';go(S.view);}},
  returnLibraryGrades:()=>{if(libraryMode(S.view)&&libraryStage()){S.libGrade='all';S.libSubject='all';go(S.view,{},true);}},
  openLibraryEnglish:()=>{if(libraryMode(S.view)&&libraryStage()&&S.libGrade!=='all'&&validGrade(libraryStage(),S.libGrade)){S.libSubject='english';go(S.view);}},
  returnLibrarySubjects:()=>{if(libraryMode(S.view)&&libraryStage()&&S.libGrade!=='all'){S.libSubject='all';go(S.view,{},true);}},
  libraryLanding: () => {if(!['books','sums','cards','xbooks'].includes(S.view))return;const view=S.view;applyLearningFilters({view,level:null,grade:'all'});go(view);},
  sgrade: d => {if(S.view==='sums'&&validSumGrade(S.sm,d.v)){S.sgr=d.v;S.stch='all';updateLearningAddress('sums',S.p,true);render();}},
  steacher: d => { S.stch = d.v; render(); },
  save: async (d, el) => {
    const cur = savedList();
    const has = cur.some(x => x.k === d.k);
    let next;
    if (has) next = cur.filter(x => x.k !== d.k);
    else { if (cur.length >= 100) { S.msg = 'وصلت الحد الأقصى (100 عنصر محفوظ).'; S.good = false; return render(); } next = cur.concat([{ k: d.k, t: d.t, title: d.ti, url: d.u || '' }]); }
    try {
      await F.updateDoc(F.doc(db, 'users', S.user.uid), { saved: next });
      S.profile.saved = next;
      if (S.view === 'mine') { const y = window.scrollY; await render(); window.scrollTo(0, y); }
      else { const on = !has; el.classList.toggle('on', on); el.textContent = on ? '★ محفوظ' : '☆ حفظ'; }
    } catch (e) { console.error(e); S.msg = errText(e); S.good = false; render(); }
  },
  localPdfSave:async (d,el)=>{const u=offlineUid(),active=()=>!!u&&offlineUid()===u&&S.view==='sums'&&el.isConnected&&!offlineFor()&&navigator.onLine;if(!active())return;el.disabled=true;const line=el.closest('[data-local-pdf]')?.querySelector('[data-local-pdf-status]');if(line)line.textContent='جاري حفظ الملف وتجهيز القارئ…';let ok=false;try{ok=await localPdf.save(active);}catch(e){}if(!el.isConnected)return;if(ok)return render();if(line)line.textContent='الملف ما اتحفظش. اتأكد من الاتصال والمساحة وحاول تاني.';el.disabled=false;},
  localPdfOpen:async (d,el)=>{if(offlineUid()&&['sums','offline'].includes(S.view))await localPdf.open(el);},
  localPdfRemove:async (d,el)=>{if(offlineUid()&&['sums','offline'].includes(S.view)){await localPdf.clear(offlineUid());return render();}},
  openpdf: d => openPdf(d.u, d.t),
  opendrawing: async (d, el) => {
    if(!['lesson','sharedlesson'].includes(S.view)||!el.closest('[data-lesson-drawing]'))return;
    const {openDrawing}=await import('./lesson-drawing.js?v=1');
    if(el.isConnected)openDrawing({title:document.querySelector('[data-drawing-lesson-title]')?.textContent,trigger:el});
  },
  openworksheet: (d, el) => ['lesson','sharedlesson'].includes(S.view)&&el.closest('.card.body')&&isWorksheetUrl(d.u) ? openPdf(d.u,'ورقة الشغل',true) : null,
  series: d => go('series', { id: d.id }),
  episode:d=>{if(validLearnId(d.id)&&/^[1-9][0-9]{0,2}$/.test(d.lid))go('episode',{id:d.id,lid:d.lid});},
  retryOnline: () => { if(navigator.onLine) location.reload();else {say('لسه الاتصال مش متاح. جرّب تاني لما النت يرجع.');render();} },
  offlineOpen: d => {go('offlineLesson',{id:d.id,lid:d.lid});if(!offlineFor())return refreshCurrentLesson();},
  offlineDownload: async (d,el) => {
    const uid=offlineUid(),params=S.p,cid=d.id,lid=d.lid;
    const active=()=>!!uid&&offlineUid()===uid&&!offlineFor()&&navigator.onLine&&S.view==='lesson'&&S.p===params&&params.id===cid&&params.lid===lid;
    if(!active()||!validLearnId(cid)||!validLearnId(lid))return;
    const allow=async source=>{
      if(!active()||!offline.mirror(source))return false;
      const [p,c,l,e]=await Promise.all([F.getDocFromServer(F.doc(db,'users',uid)),F.getDocFromServer(F.doc(db,'courses',cid)),F.getDocFromServer(F.doc(db,'courses',cid,'lessons',lid)),F.getDocFromServer(F.doc(db,'enrollments',uid+'_'+cid))]);
      return active()&&p.data()?.role==='student'&&c.data()?.published===true&&sharing.schoolAllowed(c.data())&&(!p.data()?.schoolType||!c.data()?.schoolTypes?.length||c.data().schoolTypes.includes(p.data().schoolType))&&l.data()?.videoUrl===source&&e.data()?.uid===uid&&e.data()?.courseId===cid;
    };
    el.disabled=true;const badge=el.parentElement?.querySelector('[data-offline-note]');if(badge)badge.textContent='جاري حفظ الفيديو على الجهاز…';
    const requiresCheck=!!offline.mirror((await offline.lookup(cid,lid).catch(()=>null))?.source)?.sha;
    const status=await offline.download(cid,lid,allow);if(!el.isConnected)return;
    if(status==='saved'){if(badge)badge.textContent='الفيديو والشرح محفوظين للجهاز ده.';if(!requiresCheck){el.remove();return;}el.textContent='امسح الفيديو بس';el.dataset.act='offlineDropVideo';el.disabled=false;return;}
    if(badge)badge.textContent=status==='denied'?'راجع اشتراكك واتصالك. الفيديو ما اتحفظش.':status==='full'?'مساحة الجهاز مش كفاية للفيديو. الشرح محفوظ.':'الفيديو ما اتحفظش. الشرح محفوظ.';
    el.disabled=false;
  },
  offlineDropVideo:async d=>{if(!validLearnId(d.id)||!validLearnId(d.lid))return;if(S.view!=='offline'&&(S.view!=='lesson'||S.p.id!==d.id||S.p.lid!==d.lid))return;await offline.dropVideo(d.id,d.lid);return render();},
  offlineReview: d => {if(offlineFor()&&validLearnId(d.id)&&validLearnId(d.lid))go('quiz',{id:d.id,lid:d.lid});},
  offlineCourseSave: async (d,el) => {if(offlineFor()||!['course'].includes(S.view)||S.p.id!==d.id)return;el.disabled=true;const card=el.closest('.card'), status=card?.querySelector('[data-course-save-status]');if(status)status.textContent='بنتأكد من الاشتراك ونحفظ الدروس…';const r=await fetchCoursePack(d.id);if(!el.isConnected)return;if(r==='saved')return render();if(status)status.textContent={full:'المساحة محدودة. امسح نسخة كورس من «دروسي أوفلاين» وجرب تاني.', limit:'الكورس أكبر من حد النسخة الحالية. تقدر تحفظ دروس منفردة.', empty:'الكورس لسه مفيهوش دروس.', denied:'لازم تكون مشترك والكورس متاح لنوع مدرستك.'}[r]||'الكورس ما اتحفظش. جرّب تاني بالنت.';el.disabled=false;},
  offlineCourseDelete: async d => {if(S.view!=='offline')return;await coursePacks.deleteCopy(d.id).catch(()=>{});return render();},
  offlineDelete: async d => {await offline.erase(d.id,d.lid).catch(()=>{});await render();},
  retryFullPage:()=>render({retryPage:true}),
  reloadPage:()=>location.reload(),
  nav: d => { if(['books','sums','cards','xbooks'].includes(d.v))applyLearningFilters({view:d.v,level:null,grade:'all'}); if (d.reset) { S.section = 'all'; S.filter = 'all'; S.grade = 'all'; S.subject = 'all'; S.teacher = 'all'; S.fo = {}; S.q = ''; } S.hist = []; if(!openIndependent(d.v))go(d.v, undefined, !learningViews.includes(d.v)); },
  google: async () => {
    const wantsTeacher = !!(document.querySelector('[name=teacher]') || {}).checked;
    const stEl = document.querySelector('[name=stype]:checked');
    S.signingUp = true;
    try {
      const cred = await F.signInWithPopup(auth, F.googleProvider);
      S.user = cred.user;
      const ref = F.doc(db, 'users', cred.user.uid);
      const snap = await F.getDoc(ref);
      if (!snap.exists()) {
        try { await F.setDoc(F.doc(db, 'settings', 'app'), { adminUid: cred.user.uid }); } catch (e) { /* admin already exists */ }
        await F.setDoc(ref, { name: cred.user.displayName || cred.user.email, email: cred.user.email, role: 'student', wantsTeacher, ...(wantsTeacher&&teacherDirectoryName(cred.user.displayName)?{directoryConsent:true}:{}) });
        if (stEl && ST[stEl.value]) await F.updateDoc(ref, { schoolType: stEl.value });
      }
      await loadProfile();
      S.signingUp = false;
      afterSignIn();
    } finally { S.signingUp = false; }
  },
  cert: d => go('cert', { id: d.id }),
  print: () => window.print(),
  async submitquiz(d) {
    const access=await loadQuizAccess(d.id,d.lid);if(!access)return;
    const {l,viewer,stillHere}=access;const quiz=parseQuiz(l.quizText);if(!quiz.length||!stillHere())return;
    const picks = quiz.map((x, qi) => {
      if (x.essay) { const t = document.querySelector(`textarea[name=e${qi}]`); return t ? t.value.trim() : ''; }
      const r = document.querySelector(`input[name=q${qi}]:checked`); return r ? Number(r.value) : -1;
    });
    const blank = quiz.some((x, qi) => (x.essay && !ESSAY_PAUSED) ? String(picks[qi] || '').length < 10 : (!x.essay && picks[qi] === -1));
    if (blank) { say(quiz.some(x => x.essay) ? 'جاوب على كل الأسئلة الأول (الإجابة المكتوبة 10 حروف على الأقل)' : 'جاوب على كل الأسئلة الأول'); return render(); }
    const quizTotal = quiz.reduce((n, x) => n + (x.essay ? (ESSAY_PAUSED ? 0 : ESSAY_WEIGHT) : 1), 0);
    let score = quiz.filter((x, qi) => !x.essay && picks[qi] === x.a).length;
    const essays = [];
    if (!ESSAY_PAUSED && quiz.some(x => x.essay)) {
      S.msg = 'بصحح إجابتك المكتوبة… استنى شوية'; S.good = false; render();
      let idToken = ''; try { idToken = (await auth.currentUser?.getIdToken()) || ''; } catch (e) { idToken = ''; }
      const level = GRADE_LABEL[l.lessonGrade] || '';
      for (let qi = 0; qi < quiz.length; qi++) {
        const x = quiz[qi]; if (!x.essay) continue;
        let g = null;
        try {
          const r = await fetch(ASSIST_API + '/api/grade', { method: 'POST', headers: { 'content-type': 'application/json', ...(idToken ? { authorization: 'Bearer ' + idToken } : {}) }, body: JSON.stringify({ question: x.q, model: x.model || '', answer: picks[qi], level }) });
          g = await r.json();
        } catch (e) { g = { error: 'net' }; }
        if (!stillHere()) return;
        const ok = !!(g && !g.error && Number(g.score) >= 6);
        if (ok) score += ESSAY_WEIGHT;
        essays.push({ qi, answer: picks[qi], score: g && g.score != null ? Number(g.score) : null, ok, verdict: g && g.verdict || '', corrected: g && g.corrected || '', mistakes: (g && g.mistakes) || [], tip: g && g.tip || '', error: g && g.error || null });
      }
      S.msg = '';
    }
    const ref = F.doc(db, 'progress', eid(d.id));
    const pr = await F.getDocFromServer(ref); if(!stillHere())return;const old=pr.exists()?pr.data():{};
    const clipE=(v,n)=>typeof v==='string'?v.slice(0,n):'';
    const prevQ=(old.quizzes||{})[d.lid]||{};
    const savedEssays=essays.slice(0,12).map(e=>({qi:e.qi,answer:clipE(e.answer,600),score:e.score,ok:!!e.ok,verdict:clipE(e.verdict,200),corrected:clipE(e.corrected,600),tip:clipE(e.tip,200),mistakes:(e.mistakes||[]).slice(0,6).map(m=>typeof m==='string'?{wrong:clipE(m,120),right:'',why:''}:{wrong:clipE((m&&(m.wrong||m.fix))||'',120),right:clipE((m&&m.right)||'',120),why:clipE((m&&(m.why||m.note))||'',160)}).filter(m=>m.wrong||m.right),error:e.error||null}));
    await F.setDoc(ref, { uid: viewer, courseId: d.id, done: old.done || [], quizzes: { ...(old.quizzes || {}), [d.lid]: { score, total: quizTotal, essays: savedEssays, at: Date.now(), tries: Number(prevQ.tries||0)+1 } } });
    if(!stillHere())return;await markStudyDay();
    if(stillHere()){S.quizRes={cid:d.id,lid:d.lid,picks,score,total:quizTotal,essays};render();}
  },
  retryquiz() { S.quizRes = null; render(); },
  install: async () => {
    const p = S.installPrompt;
    if (!p) return;
    S.installPrompt = null;
    try { p.prompt(); await p.userChoice; } catch (e) { /* dismissed */ }
    render();
  },
  ioshide: () => { S.iosHintOff = true; render(); },
  askteacher: async () => {
    if (S.view!=='mine'||offlineFor()||S.admin||S.profile?.role!=='student'||S.user?.uid!==auth.currentUser?.uid||S.profile.wantsTeacher) return;
    if(!confirm('إرسال طلب تفعيل مدرس؟ بعد الموافقة، اسمك وصورتك الرمزية بيتضافوا للدليل لو الاسم مناسب. الدليل بيعرض مواد كورساتك المنشورة كمان. تقدر تخفي حسابك من الدليل.'))return;
    try {
      await F.updateDoc(F.doc(db, 'users', S.user.uid), { wantsTeacher: true,...(teacherDirectoryName(S.profile.name)?{directoryConsent:true}:{}) });
      S.profile.wantsTeacher = true;
      say('طلبك اتبعت للإدارة. هيتفعل حسابك كمدرس بعد الموافقة.', true);
    } catch (e) { say(errText(e), false); }
    render();
  },
  tab: d => { if(S.user||!['login','signup'].includes(d.v))return; S.authTab = d.v; S.msg = ''; render(); },
  authReset: async () => { if(S.user||offlineFor())return; S.authEmail = $app.querySelector('[data-form=login] [name=email]')?.value.trim()||''; S.authTab='reset'; S.msg=''; await render(); $app.querySelector('#bbb-reset-email')?.focus(); },
  teachersignup: () => { S.authTab = 'signup'; S.preT = true; S.msg = ''; render(); },
  schooltype: async d => {
    if (S.view!=='mine'||offlineFor()||S.admin||S.profile?.role!=='student'||S.user?.uid!==auth.currentUser?.uid||!Object.hasOwn(ST,d.v)) return;
    try {
      await F.updateDoc(F.doc(db, 'users', S.user.uid), { schoolType: d.v });
      S.profile.schoolType = d.v; S.stEdit = false; S.sumAll = false;
      say('اتحفظ: مدرسة ' + ST[d.v], true);
    } catch (e) { say(errText(e), false); }
    render();
  },
  sumall: () => { S.sumAll = true; render(); },
  stedit: () => { if(S.view!=='mine'||offlineFor()||S.admin||S.profile?.role!=='student'||S.user?.uid!==auth.currentUser?.uid)return;S.stEdit = !S.stEdit; render(); },
  grade: d => {if(validGrade(S.section,d.v)){S.grade=d.v;if(S.view==='list')updateLearningAddress('list',S.p,true);render();}},
  subject: d => { S.subject = d.v; render(); },
  teacher: d => { S.teacher = d.v; render(); },
  fbox: d => { S.fo[d.v] = !S.fo[d.v]; render(); },
  filter: d => { S.filter = d.v; render(); },
  section: d => {if(d.v!=='all'&&!validSection(d.v))return;S.section=d.v;S.filter='all';S.grade='all';S.subject='all';S.teacher='all';S.fo={};S.q='';if(d.v==='all')go('home',{},true);else go('list');},
  course: d => go('course', { id: d.id }),
  editcourse: d => go('editcourse', { id: d.id }),
  editlesson: d => go('editlesson', { id: d.id, lid: d.lid }),
  async lesson(d) {
    if(offlineFor())return go('offlineLesson',{id:d.id,lid:d.lid});
    const [enrollment,cs] = await Promise.all([F.getDoc(F.doc(db,'enrollments',eid(d.id))),F.getDoc(F.doc(db,'courses',d.id))]);
    const en=enrollment.exists();
    if (!en && !(cs.exists() && cs.data().teacherUid === S.user.uid)) { say('اشترك في الكورس الأول (مجاناً)'); return render(); }
    go('lesson', { id: d.id, lid: d.lid });
  },
  async enroll(d) {
    const cs = await F.getDoc(F.doc(db, 'courses', d.id));
    await F.setDoc(F.doc(db, 'enrollments', eid(d.id)), { uid: S.user.uid, courseId: d.id, courseTitle: cs.data().title, teacherUid: cs.data().teacherUid, studentName: S.profile.name, doneCount: 0, total: (await lessonsOf(d.id)).length });
    say('اشتركت في الكورس', true); render();
  },
  async toggledone(d) {
    const ref = F.doc(db, 'progress', eid(d.id));
    const pr = await F.getDoc(ref);
    let done = pr.exists() ? (pr.data().done || []) : [];
    done = done.includes(d.lid) ? done.filter(x => x !== d.lid) : done.concat(d.lid);
    await F.setDoc(ref, { uid: S.user.uid, courseId: d.id, done, quizzes: pr.exists() ? (pr.data().quizzes || {}) : {} });
    await syncEnroll(d.id, done);
    if (done.includes(d.lid)) await markStudyDay();
    render();
  },
  async delcourse(d) {
    if (!confirm('تمسح الكورس وكل دروسه؟')) return;
    for (const l of await lessonsOf(d.id)) await F.deleteDoc(F.doc(db, 'courses', d.id, 'lessons', l.id));
    await F.deleteDoc(F.doc(db, 'courses', d.id));
    say('الكورس اتمسح', true); go('teach');
  },
  async delcomment(d) {
    if (!confirm('تمسح التعليق؟')) return;
    await F.deleteDoc(F.doc(db, 'courses', d.id, 'lessons', d.lid, 'comments', d.cid));
    render();
  },
  async dellesson(d) {
    if (!confirm('تمسح الدرس؟')) return;
    await F.deleteDoc(F.doc(db, 'courses', d.id, 'lessons', d.lid));
    go('editcourse', { id: d.id });
  },
  approve:d=>directory.setTeacherRole(d.id,true),
  revoke:d=>directory.setTeacherRole(d.id,false),
  async logout() { const uid=auth.currentUser?.uid; refreshSerial++; try { localStorage.removeItem('bbb_last_user'); } catch (e) {} clearHomeCopy(); await Promise.all([offline.clear(uid).catch(()=>{}),coursePacks.clear(uid).catch(()=>{}),localPdf.clear(uid).catch(()=>{})]); await F.signOut(auth); }
};

document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]');
  if (!el || !ACT[el.dataset.act]) return;
  try { await ACT[el.dataset.act](el.dataset, el); } catch (er) { console.error(er); say(errText(er)); render(); }
});

const FORMS = {
  accountProfile: f=>import('./teacher-account-profile.js?v=2').then(m=>m.saveAccountProfile(f,{F,auth,db,S,say,render,syncDirectory:directory.syncOwnProfile})),
  ...dashboard.forms,
  classroomContent:f=>classrooms().then(m=>m.content.submit(f)),
  makeClassroom:f=>S.view==='classrooms'?classrooms().then(m=>m.submit(f,'create')):null,
  addClassroomMember:f=>S.view==='classrooms'?classrooms().then(m=>m.submit(f,'add')):null,
  updateClassroomGrade:f=>S.view==='classrooms'?classrooms().then(m=>m.submit(f,'grade')):null,
  liveScheduleSave:f=>S.view==='teacherappointments'&&isTeacher()&&!offlineFor()?appointments().then(m=>m.save(f)):null,
  async login(f) {
    await F.signInWithEmailAndPassword(auth, f.elements.email.value.trim(), f.elements.password.value);
  },
  async reset(f) {
    if(S.user||S.authTab!=='reset'||offlineFor())return;
    const email=f.elements.email.value.trim(), status=f.querySelector('[data-reset-status]');
    S.authEmail=email;
    const message='لو الإيميل مربوط بحساب بالباسورد، هيوصلك لينك التغيير. راجع صندوق الوارد والسبام.';
    status.textContent='ثواني، بنطلب لينك التغيير…';
    try { await F.sendPasswordResetEmail(auth,email); status.textContent=message; }
    catch(e) {
      status.textContent=['auth/user-not-found','auth/invalid-credential'].includes(e?.code)?message:e?.code==='auth/too-many-requests'?'حاول تاني بعد شوية.':'مقدرناش نكمّل الطلب. اتأكد من النت وجرّب تاني.';
    }
  },
  async signup(f) {
    const name = f.elements.name.value.trim(), email = f.elements.email.value.trim();
    S.signingUp = true;
    try {
      const cred = await F.createUserWithEmailAndPassword(auth, email, f.elements.password.value);
      await F.updateProfile(cred.user, { displayName: name });
      S.user = cred.user;
      try { await F.setDoc(F.doc(db, 'settings', 'app'), { adminUid: cred.user.uid }); } catch (e) { /* admin already exists */ }
      await F.setDoc(F.doc(db, 'users', cred.user.uid), { name, email, role: 'student', wantsTeacher: f.elements.teacher.checked,...(f.elements.teacher.checked&&teacherDirectoryName(name)?{directoryConsent:true}:{}) });
      { const stEl = f.querySelector('[name=stype]:checked'); if (stEl && ST[stEl.value]) await F.updateDoc(F.doc(db, 'users', cred.user.uid), { schoolType: stEl.value }); }
      await loadProfile();
      S.signingUp = false;
      say(f.elements.teacher.checked ? 'الحساب اتعمل. طلب المدرس مستني موافقة الإدارة.' : 'الحساب اتعمل', true);
      afterSignIn(); S.msg = 'الحساب اتعمل'; S.good = true; render();
    } finally { S.signingUp = false; }
  },
  async newcourse(f) {
    if(!await teacherRoute('teachernewcourse')||!f.isConnected)throw Error('سجّل دخولك كمدرس وحاول تاني.');
    if(!GR[f.elements.section.value]?.[f.elements.grade.value])throw Error('اختار القسم والصف.');
    const stypes = [...f.querySelectorAll('[name=stypes]:checked')].map(x => x.value);
    const uid=S.user.uid,subject=f.elements.subject.value,staff=f.elements.fictionalInstructor?.value||'';
    if(!knownSubject(subject)||staff&&!supportsStaff(uid,subject,staff))throw Error('اختار المادة والمدرس المناسب.');
    const ref = await F.addDoc(F.collection(db, 'courses'), { title: f.elements.title.value.trim(), description: f.elements.description.value.trim(), level: f.elements.level.value, section: f.elements.section.value, grade: f.elements.grade.value, subject, ...(staff?{fictionalInstructor:staff}:{}), teacherUid:uid, teacherName: S.profile.name, published: false, schoolTypes: stypes, createdAt: F.serverTimestamp() });
    go('editcourse', { id: ref.id });
  },
  async saveCourseTerm(f) {
    const id=f.dataset.id,term=f.elements.courseTerm.value,uid=auth.currentUser?.uid,params=S.p;
    const current=()=>uid&&auth.currentUser?.uid===uid&&S.user?.uid===uid&&S.view==='editcourse'&&S.p===params&&params.id===id&&f.isConnected&&!offlineFor()&&navigator.onLine;
    if(!validLearnId(id)||!['1','2','na'].includes(term)||!current()||!await teacherRoute('editcourse',params)||!current())throw Error('الترم ما اتحفظش. افتح الكورس بالنت وحاول تاني.');
    const ref=F.doc(db,'courses',id);
    await F.runTransaction(db,async tx=>{
      const snap=await tx.get(ref),course=snap.data();
      if(!current()||course?.teacherUid!==uid)throw Error('الكورس مش متاح للتعديل.');
      if(String(course.term??'')!==f.dataset.term)throw Error('الترم اتغيّر في مكان تاني. افتح الكورس تاني قبل الحفظ.');
      if(String(course.term??'')!==term)tx.update(ref,{term});
    });
    if(current()){say('الترم اتحفظ',true);render();}
  },
  async savecourse(f) {
    const stypes = [...f.querySelectorAll('[name=stypes]:checked')].map(x => x.value);
    const current=await ownedCourse(f.dataset.id,'editcourse');
    if(!current||!f.isConnected)throw Error('الكورس مش متاح للتعديل.');
    const subject=f.elements.subject.value, staff=f.elements.fictionalInstructor?.value||'';
    if((!knownSubject(subject)&&subject!==current.subject)||staff&&!supportsStaff(current.teacherUid,subject,staff))throw Error('اختار المادة والمدرس المناسب.');
    const prior=courseStaff(current)?.id||'';
    const credit=staff!==prior?{fictionalInstructor:staff}:{};
    await F.updateDoc(F.doc(db, 'courses', f.dataset.id), { title: f.elements.title.value.trim(), description: f.elements.description.value.trim(), level: f.elements.level.value, section: f.elements.section.value, grade: f.elements.grade.value, ...(current.subject!==undefined||subject!=='english'?{subject}:{}), ...credit, published: f.elements.published.checked, schoolTypes: stypes });
    say('اتحفظ', true); render();
  },
  async addcomment(f) {
    const text = f.elements.text.value.trim();
    if (!text) return;
    const nm = (S.profile && S.profile.name) || S.user.displayName || 'طالب';
    await F.addDoc(F.collection(db, 'courses', f.dataset.id, 'lessons', f.dataset.lid, 'comments'), { uid: S.user.uid, name: String(nm).slice(0, 60), text: text.slice(0, 500), ts: F.serverTimestamp() });
    render();
  },
  async savelesson(f) {
    const cid = f.dataset.id, lid = f.dataset.lid;
    const popup=f.dataset.kind==='popup';
    const course=await ownedCourse(cid,lid?'editlesson':'editcourse');
    if(!course||!f.isConnected||S.p.id!==cid||(lid&&S.p.lid!==lid))throw Error('الدرس مش متاح للحساب ده.');
    const data = { title: f.elements.title.value.trim(), body: f.elements.body.value, videoUrl: f.elements.videoUrl.value.trim(), order: Number(f.elements.order.value) || 1, quizText: popup?quizText(f):f.elements.quizText.value.trim(), unit: Number(f.elements.unit.value) || 0, unitTitle: f.elements.unitTitle.value.trim(), dialogue: f.elements.dialogue.value.trim() };
    if(!data.title)throw Error('اكتب عنوان الدرس.');
    if(data.videoUrl&&!safeUrl(data.videoUrl))throw Error('لينك الفيديو لازم يبدأ بـ https');
    if(popup){
      const g=f.elements.lessonGrade.value,t=f.elements.lessonTerm.value,n=Number(f.elements.lessonNumber.value);
      if((g&&!Object.hasOwn(GR[course.section]||{},g))||(!g&&Object.hasOwn(GR[course.section]||{},course.grade))||!['1','2','na'].includes(t)||!Number.isInteger(n)||n<1||n>999)throw Error('راجع الصف والترم ورقم الدرس.');
      Object.assign(data,{subject:course.subject||'english',lessonGrade:g,lessonTerm:t,lessonNumber:n});
    }
    if (lid) await F.updateDoc(F.doc(db, 'courses', cid, 'lessons', lid), data);
    else await F.addDoc(F.collection(db, 'courses', cid, 'lessons'), data);
    say('اتحفظ', true); go('editcourse', { id: cid }); S.msg = 'اتحفظ'; S.good = true; render();
  }
};
document.addEventListener('submit', async e => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  const btn = f.querySelector('button[type=submit]');
  if(['makeClassroom','reset'].includes(f.dataset.form)&&btn?.disabled)return;
  if(btn)btn.disabled=true;
  try { await FORMS[f.dataset.form](f); } catch (er) { console.error(er); if(f.closest('dialog.bbb-teach-popup'))keepError(f,errText(er));else{say(errText(er));await render();} }
  if(btn&&!f.dataset.roomCreateUnconfirmed)btn.disabled=false;
});

const CK = 'bbb_last_user';
let previousLocalUid;
try{previousLocalUid=JSON.parse(localStorage.getItem(CK)||'null')?.uid;}catch{}
S.sharePending = readShareAddress(location.href);
let splashDone=false,restoringSession=true,authGeneration=0;
const hideSplash=()=>{if(splashDone)return;splashDone=true;const sp=document.getElementById('splash');if(!sp)return;sp.classList.add('hide');setTimeout(()=>sp.remove(),220);};
function showClassesLoading(state='pending'){
  let page=$app.querySelector('[data-classes-loading]');
  const template=document.getElementById('bbb-classes-loading');
  if(!page&&template){
    $app.replaceChildren(template.content.cloneNode(true));
    page=$app.querySelector('[data-classes-loading]');
    setTimeout(()=>{if(page?.isConnected)page.querySelector('[data-class-load-retry]').hidden=false;},12000);
  }
  if(state==='error'&&page){
    page.dataset.classLoadState='error';
    page.querySelector('[data-class-load-status]').textContent='الفصول ما اتحمّلتش. جرّب تاني.';
    page.querySelector('[data-class-load-retry]').hidden=false;
  }
  hideSplash();
}
function showRestoreHome(state='pending'){
  if(!offlineFor()){
    const target=readLearningAddress(),destination=target?.view||(S.sharePending||readShareAddress(location.href))?.view||(readGradeAddress()?'grades':null);
    if(target?.view==='classrooms'){showClassesLoading(state);return;}
    if(S.user?.uid&&S.user.uid===auth.currentUser?.uid&&destination&&!['home','offline','offlineLesson'].includes(destination)){
      showClassesLoading(state);const page=$app.querySelector('[data-classes-loading]');
      if(page){page.dataset.fullBoot='';if(state!=='error')page.querySelector('[data-class-load-status]').textContent=waitText(destination);else page.querySelector('[data-class-load-status]').textContent='الصفحة ما اتحمّلتش. جرّب تاني.';}
      return;
    }
  }
  const template=document.getElementById('bbb-restore-home');
  if(!template)return;
  if(!$app.querySelector('[data-restore-home]'))$app.replaceChildren(template.content.cloneNode(true));
  if(state==='error'){
    $app.querySelector('[data-restore-status]').textContent='بيانات الحساب ما اتحمّلتش. جرّب تاني.';
    $app.querySelector('[data-restore-retry]').hidden=false;
  }
  hideSplash();
}
if(!offlineFor())showRestoreHome();
setTimeout(()=>{if(restoringSession){showRestoreHome();const retry=$app.querySelector('[data-restore-retry],[data-class-load-retry]');if(retry)retry.hidden=false;}},12000);
F.onAuthStateChanged(auth, async u => {
  const gen=++authGeneration,current=()=>gen===authGeneration&&auth.currentUser?.uid===u?.uid;
  if (S.signingUp) { restoringSession=false;hideSplash();return; }
  if (u) {
    const previousUid=S.user?.uid||previousLocalUid;
    if(previousUid&&previousUid!==u.uid){clearStudy(localStorage,previousUid);discardVirtualFollow();clearHomeCopy();await Promise.all([offline.clear(previousUid).catch(()=>{}),coursePacks.clear(previousUid).catch(()=>{}),localPdf.clear(previousUid).catch(()=>{})]);}
    if(!current())return;
    previousLocalUid=u.uid;S.user=u;S.cached=false;
    if(previousUid!==u.uid){S.profile=null;S.admin=false;S.ex=null;}
    try {
      if(offlineFor()) { S.admin=false; S.profile=null; S.section='all'; const route=readLearningAddress(),target=offlineDestination(route)||(S.sharePending?{view:'offline'}:{view:'home'}); applyLearningFilters(target); S.view=target.view; S.p={id:target.id,lid:target.lid,stage:target.stage,staff:target.staff}; await render({finishRestore:true}); hideSplash();if(navigator.onLine)void refreshCurrentLesson().then(refreshCoursePacks);return; }
      if(restoringSession||!S.profile){restoringSession=true;showRestoreHome();}
      await loadProfile(current);
      if(!current())return;
      if(S.profile?.role==='teacher')void directory.syncOwnProfile();
      const target=useShareTarget()||readLearningAddress(),stage=readGradeAddress();
      if (target) { applyLearningFilters(target);S.view=target.view;S.p={id:target.id,lid:target.lid,course:target.course,lesson:target.lesson,staff:target.staff}; } else if(stage&&S.view==='auth'){S.view='grades';S.p={stage};} else if (S.view==='auth') S.view='home';
      try { localStorage.setItem(CK, JSON.stringify({ uid: u.uid, email: u.email, name: u.displayName, profile: S.profile, admin: S.admin })); } catch (e) {}
    } catch (e) {
      if(!current())return;
      console.error(e);
      S.profile=null;S.admin=false;S.view='home';S.p={};restoringSession=true;
      if(['permission-denied','unauthenticated'].includes(e?.code))clearHomeCopy();
      showRestoreHome('error');return;
    }
    await render({finishRestore:restoringSession});
    if(current()&&S.view==='offlineLesson'&&navigator.onLine)void refreshCurrentLesson();
  } else {
    if(motionModule)void motionModule.then(m=>m?.stop());
    const previousUid=S.user?.uid||previousLocalUid;previousLocalUid=null;clearStudy(localStorage,previousUid);
    discardVirtualFollow();
    try { localStorage.removeItem(CK); } catch (e) {}
    clearHomeCopy();
    if(previousUid)await Promise.all([offline.clear(previousUid).catch(()=>{}),coursePacks.clear(previousUid).catch(()=>{}),localPdf.clear(previousUid).catch(()=>{})]);
    if(!current())return;
    restoringSession=false;
    teacherFlow=null; S.user = null; S.cached = false; S.profile = null; S.admin = false; S.ex=null; S.view = 'auth'; S.hist = []; S.p = {};
    if (!S.sharePending) S.sharePending = readShareAddress(location.href);
    await render();
  }
  hideSplash();
},()=>showRestoreHome('error'));

document.addEventListener('input', e => {
  if (e.target.id === 'gs') { void homeSearchInput(e.target); return; }
  if (e.target.id !== 'q') return;
  S.q = e.target.value;
  const t = S.q.trim().toLowerCase();
  document.querySelectorAll('#clist .card').forEach(c => { c.style.display = !t || c.dataset.text.includes(t) ? '' : 'none'; });
});
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.installPrompt = e; if (S.user&&!document.querySelector('dialog[open]')) render(); });
window.addEventListener('appinstalled', () => { S.installPrompt = null; if (S.user&&!document.querySelector('dialog[open]')) render(); });
document.addEventListener('change', e => {
  if(e.target.matches?.('[data-bbb-sample-subject]')&&!S.user&&S.view==='auth'){
    const card=e.target.closest('#bbb-open-sample');if(!card)return;
    const value=e.target.value;card.outerHTML=lessonSampler(value);
    $app.querySelector('[data-bbb-sample-subject]')?.focus({preventScroll:true});return;
  }

  dashboard.onChange(e);
  if(e.target.name==='subject'&&['newcourse','savecourse'].includes(e.target.form?.dataset.form))refreshStaff(e.target.form);
  if (e.target.name !== 'section') return;
  const g = e.target.form && e.target.form.elements.grade; if (g) g.innerHTML = grOpts(e.target.value, '');
});
{ const st = document.createElement('style'); st.textContent = '.grp{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:4px 12px;margin:10px 0}.grp>summary{cursor:pointer;font-weight:700;padding:10px 0}.grp .card{margin:8px 0}'; document.head.appendChild(st); }



{ const st2 = document.createElement('style'); st2.textContent = '.fbox{background:var(--card);border:1px solid var(--line);border-radius:12px;margin:8px 0;padding:2px 10px}.fhead{display:flex;justify-content:space-between;align-items:center;width:100%;background:none;border:0;color:inherit;font:inherit;font-weight:700;padding:10px 0;cursor:pointer}.fbox .chips{padding-bottom:8px}'; document.head.appendChild(st2); }

{ const st3 = document.createElement('style'); st3.textContent = '.booklink{display:block;margin-top:8px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;color:inherit;text-decoration:none;background:rgba(255,255,255,.04)}nav{overflow-x:auto}.brow{display:flex;gap:8px;align-items:stretch}.brow .booklink{flex:1;margin-top:8px}.star{margin-top:8px;padding:6px 10px;font-size:13px;background:transparent;border:1px solid var(--line);border-radius:10px;color:inherit;white-space:nowrap}.star.on{color:#fbbf24;border-color:#fbbf24}nav button{padding-left:5px;padding-right:5px;font-size:13px;white-space:nowrap;flex:0 0 auto}'; document.head.appendChild(st3); }
