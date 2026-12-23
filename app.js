import { localLessons } from './offline.js?v=red-back-4';
import {teacherRailSlot,hydrateTeacherRail,mountTeacherRail} from './teacher-strip.js?v=teacher-filter-menu-2';
import {readerRecap, mountReaderRecap} from './reader-recap.js?v=1';
import { lessonSampler, watchAndFollow, resourceCard, mobilePdfLabel } from './growth-pilot.js?v=20261218a';
import { makeSharing, readShareAddress, updateShareAddress } from './sharing.js?v=red-back-4';
import { walkthroughCard } from './home-walkthrough.js';
import * as F from './fb.js?v=teacher-dashboard-20261217';
import { LOGO } from './logo.js';
import { SERIES } from './series.js';
const examModule=()=>import('./exam.js?v=red-back-4');
const gamesModule=()=>import('./games.js?v=red-back-4');
import { buildTeacherDashboard, safeStudentName } from './teacher-dashboard.js?v=red-back-4';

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
const SUBJ = { english: 'إنجليزي' };
const BOOKS = {"primary": {"g1": [["الترم الأول", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Primary/Primary1/Term1/StudentBook/English_Prim1_Tr1.pdf"], ["الترم التاني", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Primary/Primary1/Term2/StudentBook/English_Prim1_Tr2.pdf"]], "g2": [["الترم الأول", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Primary/Primary2/Term1/StudentBook/English_Prim2_Tr1.pdf"], ["الترم التاني", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Primary/Primary2/Term2/StudentBook/English_Prim2_Tr2.pdf"]], "g3": [["الترم الأول", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Primary/Primary3/Term1/StudentBook/English_Prim3_Tr1.pdf"], ["الترم التاني", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Primary/Primary3/Term2/StudentBook/English_Prim3_Tr2.pdf"]], "g4": [["الترم الأول", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Primary/Primary4/Term1/StudentBook/English_Prim4_Tr1.pdf"], ["الترم التاني", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Primary/Primary4/Term2/StudentBook/English_Prim4_Tr2.pdf"]], "g5": [["الترم الأول", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Primary/Primary5/Term1/StudentBook/English_language_prim5_t1.pdf"], ["الترم التاني", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Primary/Primary5/Term2/StudentBook/English_Prim5_Tr2.pdf"]], "g6": [["الترم الأول", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Primary/Primary6/Term1/StudentBook/English_Prim6_Tr1.pdf"], ["الترم التاني", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Primary/Primary6/Term2/StudentBook/English_Prim6_Tr2.pdf"]]}, "prep": {"g1": [["الترم الأول (2026/2027)", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Prepratory/Prepratory1/Term1/StudentBook/English_Prp1_Tr1.pdf"]], "g2": [["الترم الأول (2026/2027)", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Prepratory/Prepratory2/Term1/StudentBook/English_Prp2_Tr1.pdf"]], "g3": [["الترم الأول (2026/2027)", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Prepratory/Prepratory3/Term1/StudentBook/English_Prp3_Tr1.pdf"], ["الترم التاني", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Prepratory/Prepratory3/Term2/StudentBook/English_Prp3_Tr2.pdf"]]}, "secondary": {"g1": [["الترم الأول (2025/2026)", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026/Secondry/Secondry1/Term1/StudentBook/English_1sec_t1.pdf"], ["الترم الأول - لغة أجنبية تانية (2026/2027)", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry1/Term1/StudentBook/English_second_language_secondary1.pdf"]], "g2": [["الترم الأول (2026/2027)", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry2/Term1/StudentBook/English_language_2sec_t1.pdf"], ["الترم الأول - لغة أجنبية تانية (2026/2027)", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry2/Term1/StudentBook/English_second_language_secondary2.pdf"]], "g3": [["الترم الأول (2026/2027)", "https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry3/Term1/StudentBook/English_language_Sec3_tr1.pdf"]]}};
const LV = { beginner: 'مبتدئ', intermediate: 'متوسط', advanced: 'متقدم' };
const ST = { gov: 'حكومي', private: 'خاص', international: 'انترناشيونال' };
const stRadios = (name, cur) => Object.keys(ST).map(k => `<label class="chk"><input type="radio" name="${name}" value="${k}" ${cur === k ? 'checked' : ''}> ${ST[k]}</label>`).join('');
const stChecks = cur => Object.keys(ST).map(k => `<label class="chk"><input type="checkbox" name="stypes" value="${k}" ${(cur || []).includes(k) ? 'checked' : ''}> ${ST[k]}</label>`).join('');

const S = { user: null, profile: null, admin: false, view: 'auth', p: {}, msg: '', good: false, signingUp: false, authTab: 'login', filter: 'all', section: 'all', grade: 'all', subject: 'all', teacher: 'all', fo: {}, bk: 'primary', sm: 'primary', q: '', quizRes: null, sgr: 'all', stch: 'all' };

const offline = localLessons({uid:()=>!S.cached && S.user?.uid===auth.currentUser?.uid ? S.user?.uid : null,esc});
const offlineLaunch=document.querySelector('meta[name=bbb-offline-launch]')?.content==='1';
let linkStatus = !navigator.onLine || offlineLaunch ? 'offline' : 'online';
let refreshSerial = 0;
const offlineFor = () => linkStatus !== 'online';
const homeRoot=()=>S.view==='home'&&S.section==='all'&&!S.sharePending;
const HOME_CACHE='bbb_readonly_student_home_v1', HOME_TTL=7*86400000;
const stageKeys=['foundation','primary','prep','secondary'];
function clearHomeCopy(){try{localStorage.removeItem(HOME_CACHE);}catch{}}
function readHomeCopy(uid){
  if(!uid||S.cached||auth.currentUser?.uid!==uid)return null;
  try{
    const x=JSON.parse(localStorage.getItem(HOME_CACHE)||'null');
    if(x?.uid!==uid||!Number.isSafeInteger(x?.at)||x.at>Date.now()||x.at<=Date.now()-HOME_TTL||!stageKeys.every(k=>Number.isSafeInteger(x.counts?.[k])&&x.counts[k]>=0))return null;
    return x;
  }catch{return null;}
}
function saveHomeCopy(uid, visible){
  if(!uid||S.cached||S.admin||S.user?.uid!==uid||auth.currentUser?.uid!==uid||!homeRoot()||offlineFor()||!navigator.onLine)return;
  const counts=Object.fromEntries(stageKeys.map(k=>[k,visible.filter(c=>c.section===k).length]));
  try{localStorage.setItem(HOME_CACHE,JSON.stringify({uid,at:Date.now(),counts}));}catch{}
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
      if(!S.profile)await loadProfile();
      else if(savedHome&&profile.exists())S.profile=profile.data();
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
window.addEventListener('offline',()=>{linkStatus='offline';refreshSerial++;if(['lesson','sharedlesson'].includes(S.view))go('offlineLesson',S.p,true);else if(homeRoot()&&readHomeCopy(S.user?.uid))render();else if(S.user&&!S.cached)go('offline',{},true);else render();});
window.addEventListener('online',()=>{if(!offlineFor())return;if(!auth.currentUser){linkStatus='online';render();return;}linkStatus='restoring';refreshCurrentLesson();for(const ms of [3500,9000])setTimeout(()=>{if(navigator.onLine&&linkStatus==='restoring')refreshCurrentLesson();},ms);});
window.addEventListener('focus',()=>{if(navigator.onLine&&offlineFor())refreshCurrentLesson();});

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
function go(view, p, viaBack) {
  S.hist = S.hist || [];
  if (view === 'auth') S.hist = [];
  else if (!viaBack && S.view && S.view !== 'auth' && (S.view !== view || JSON.stringify(S.p || {}) !== JSON.stringify(p || {}))) { S.hist.push({ v: S.view, p: S.p }); if (S.hist.length > 40) S.hist.shift(); }
  S.view = view; S.p = p || {}; S.msg = '';
  if (view !== 'auth'){updateShareAddress(view,S.p.id,S.p.lid);updateGradeAddress(view,S.p,viaBack);}
  render();
}
function useShareTarget() { const target=S.sharePending; S.sharePending=null; return target; }
function afterSignIn() { const target=useShareTarget(), stage=readGradeAddress(); if(target) go(target.view,{id:target.id,lid:target.lid},true); else if(stage&&!offlineFor())go('grades',{stage},true);else go('home'); }
window.addEventListener('popstate',()=>{
  if(!S.user||S.cached||offlineFor())return;
  const stage=readGradeAddress();
  if(stage){S.hist=[];go('grades',{stage},true);}
  else if(S.view==='grades'&&!readShareAddress(location.href)){S.hist=[];S.section='all';go('home',{},true);}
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
async function loadProfile() {
  const u = S.user;
  const ref = F.doc(db, 'users', u.uid);
  const [snap,a] = await Promise.all([F.getDoc(ref), F.getDoc(F.doc(db, 'settings', 'app'))]);
  if (!snap.exists()) {
    const data = { name: u.displayName || u.email, email: u.email, role: 'student', wantsTeacher: false };
    await F.setDoc(ref, data);
    S.profile = data;
  } else S.profile = snap.data();
  S.admin = a.exists() && a.data().adminUid === u.uid;
}
const isTeacher = () => S.profile && S.profile.role === 'teacher';
function dlgHtml(t) {
  const rows = String(t || '').split('\n').map(x => x.trim()).filter(Boolean); if (!rows.length) return '';
  const who = []; const cols = ['#ff8a65', '#4dd0e1', '#ffd54f', '#a5d6a7'];
  return '<div class="card dlg" dir="ltr" style="text-align:left"><h3 style="margin-top:0">Dialogue</h3>' + rows.map(r => { const m = r.match(/^([^:]{1,24}):\s*(.*)$/); if (!m) return '<div>' + esc(r) + '</div>'; let k = who.indexOf(m[1]); if (k < 0) { who.push(m[1]); k = who.length - 1; } return '<div style="margin:6px 0"><b style="color:' + cols[k % cols.length] + '">' + esc(m[1]) + ':</b> ' + esc(m[2]) + '</div>'; }).join('') + '</div>';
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
function parseQuiz(text) {
  return String(text || '').split(/\n\s*\n/).map(b => b.split('\n').map(x => x.trim()).filter(Boolean)).filter(l => l.length >= 3).slice(0, 10).map(l => {
    const opts = l.slice(1).map(o => ({ t: o.replace(/^\*\s*/, ''), ok: o.startsWith('*') }));
    return { q: l[0], opts, a: opts.findIndex(o => o.ok) };
  }).filter(q => q.a >= 0);
}
function streakNow() {
  const p = S.profile || {};
  return (p.lastDay === today() || p.lastDay === yesterday()) ? (p.streak || 0) : 0;
}
async function markStudyDay() {
  const p = S.profile; if (!p || p.lastDay === today()) return;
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
  return `<header><img src="${LOGO}" alt="Bit by Bit"><div><b>Bit by Bit</b><span>${S.user ? esc(S.profile ? S.profile.name : '') : 'كورسات إنجليزي'}</span></div></header>`;
}
function msgBox() { return S.msg ? `<div class="msg ${S.good ? 'good' : ''}">${esc(S.msg)}</div>` : ''; }
const pendBanner = () => (S.profile && S.profile.wantsTeacher && S.profile.role !== 'teacher') ? `<div class="card"><b>⏳ طلب تفعيل المدرس قيد المراجعة</b><div class="mut">طلبك وصل للإدارة ومستني الموافقة. لحد ما يتفعل، تقدر تستخدم التطبيق كطالب عادي.</div></div>` : '';
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isStandalone = () => (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
const installCard = () => {
  if (isStandalone()) return '';
  if (S.installPrompt) return `<div class="card"><div class="row"><span>📱 ثبّت Bit by Bit على موبايلك واشتغل من غير متصفح</span><button class="ok sm" data-act="install">ثبّت التطبيق</button></div></div>`;
  if (isIOS() && !S.iosHintOff) return `<div class="card"><b>📱 ثبّت التطبيق</b><div class="mut">من سفاري: دوس زرار المشاركة (Share) وبعدين اختار "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).</div><button class="sec sm" data-act="ioshide" style="margin-top:6px">تمام</button></div>`;
  return '';
};
function nav() {
  if (!S.user) return '';
  const t = (v, l) => `<button data-act="nav" data-v="${v}" ${v === 'home' ? 'data-reset="1"' : ''} class="${(S.view === v || v==='home'&&S.view==='grades') ? 'on' : ''}">${l}</button>`;
  return `<nav>${t('home', 'الكورسات')}${t('books', 'الكتب')}${t('sums', 'ملخصات')}${t('games', 'ألعاب')}${t('mine', 'كورساتي')}${isTeacher() ? t('teach', 'تدريس') + t('stats', 'إحصائيات') : ''}${S.admin ? t('admin', 'إدارة' + (S.pend ? `<span style="background:#ef4444;color:#fff;border-radius:10px;padding:1px 7px;font-size:12px;margin-inline-start:4px">${S.pend}</span>` : '')) : ''}<button data-act="logout">خروج</button></nav>`;
}

function vAuth() {
  const su = S.authTab === 'signup';
  const shareHint = S.sharePending ? `<div class="card"><b>${S.sharePending.view==='sharedlesson'?'درس متشارك معاك':S.sharePending.view==='sharedcourse'?'كورس متشارك معاك':'صفحة مدرس متشاركة معاك'}</b><div class="mut">سجّل دخول أو اعمل حساب عشان تفتح اللينك.</div></div>` : '';
  return shareHint + (!S.sharePending && !su ? lessonSampler() : '') + `<div class="card"><div class="row"><button class="${su ? 'sec' : ''}" data-act="tab" data-v="login">دخول</button><button class="${su ? '' : 'sec'}" data-act="tab" data-v="signup">حساب جديد</button></div>
  <form data-form="${su ? 'signup' : 'login'}" style="margin-top:10px">
    ${su ? '<label>الاسم</label><input name="name" required maxlength="60" autocomplete="name">' : ''}
    <label>الإيميل</label><input name="email" type="email" required autocomplete="email" dir="ltr">
    <label>الباسورد</label><input name="password" type="password" required minlength="6" autocomplete="${su ? 'new-password' : 'current-password'}" dir="ltr">
    ${su ? '<label>نوع المدرسة</label>' + stRadios('stype', '') + '<label class="chk"><input type="checkbox" name="teacher"' + (S.preT ? ' checked' : '') + '> أنا مدرس (الحساب بيتفعل بعد موافقة الإدارة)</label><p class="mut">الدراسة مجانية للطلاب.</p>' : ''}
    <button type="submit" style="width:100%">${su ? 'إنشاء الحساب' : 'دخول'}</button>
  </form>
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
const homeIcons={play:'M4 5h16v14H4z M10 9l5 3-5 3z',book:'M12 6C8 3 4 4 4 5v14c3-2 6-1 8 1 2-2 5-3 8-1V5c0-1-4-2-8 1v14',note:'M6 3h9l4 4v14H6zM9 12h7m-7 4h7',game:'M4 9h16l2 8-3 2-4-4H9l-4 4-3-2zM7 11v5m-2.5-2.5h5m5.5 0h.01m3 0h.01',download:'M12 4v11m-4-4 4 4 4-4M5 17v3h14v-3'};
const homeIcon = name => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${homeIcons[name]}"/></svg>`;
function redesignedHome(n, next, support, rail, rec) {
  const stage = ([id,title,sub],i) => `<button type="button" class="bbb-home-stage" data-act="openGrades" data-v="${id}"><b>${title}</b><small>${sub} · <bdi>${n(id)} كورس</bdi></small>${homeArt(i)}</button>`;
  const tile = (view,label,icon) => `<button type="button" class="bbb-home-tile" data-act="nav" data-v="${view}"><span>${homeIcon(icon)}</span><b>${label}</b></button>`;
  const nextTile = next ? `<button type="button" class="bbb-home-next" data-act="lesson" data-id="${esc(next.cid)}" data-lid="${esc(next.lid)}"><span>${homeIcon('play')}</span><span><b>الدرس التالي</b><small dir="auto">${esc(next.title)}</small></span></button>` : `<button type="button" class="bbb-home-next" data-act="nav" data-v="mine"><span>${homeIcon('play')}</span><span><b>كورساتي</b><small>تابع دروسك وتقدّمك</small></span></button>`;
  const other=(id,name)=>`<button type="button" class="sec" data-act="section" data-v="${id}">${name} <small>· ${n(id)} كورس</small></button>`;
  return `<main class="bbb-home"><section class="bbb-home-hero" aria-labelledby="bbb-home-title"><div><p class="bbb-home-tag">الصفحة الرئيسية</p><h1 id="bbb-home-title">الإنجليزي أسهل مع <bdi>Bit by Bit</bdi></h1><p>اختار صفك، اتفرّج على الدرس وجرّب نفسك بعده.</p><a class="bbb-home-cta" href="#bbb-home-stages">اختار صفك</a></div>${homeArt(0,true)}</section>
    <section aria-labelledby="bbb-home-stages"><div class="bbb-home-heading"><h2 id="bbb-home-stages" tabindex="-1">المراحل التعليمية</h2><small>إنجليزي للمدارس المصرية</small></div><div class="bbb-home-stages">${homeStages.map(stage).join('')}</div></section>
    <section aria-labelledby="bbb-home-continue"><div class="bbb-home-heading"><h2 id="bbb-home-continue">أكمل التعلّم</h2><a href="#bbb-home-features">كل الخصائص</a></div>${nextTile}<div class="bbb-home-shortcuts">${tile('books','الكتب','book')}${tile('sums','الملخصات','note')}${tile('games','الألعاب','game')}${!S.cached&&!offlineFor()?tile('offline','دروسي أوفلاين','download'):''}</div></section>
    <section aria-labelledby="bbb-home-features"><div class="bbb-home-heading"><h2 id="bbb-home-features" tabindex="-1">كل الخصائص</h2></div><div class="bbb-home-features">${other('skills',SEC.skills)}${n('none')?other('none','كورسات تانية'):''}<button type="button" class="sec" data-act="nav" data-v="series">المسلسلات</button><button type="button" class="sec" data-act="nav" data-v="exam">English Exam · اختبار تحديد المستوى</button></div>${rail}${support}${rec}${watchAndFollow()}</section></main>`;
}

function offlineHome(copy) {
  const stamp=new Intl.DateTimeFormat('ar-EG',{dateStyle:'medium',timeStyle:'short'}).format(copy.at);
  return `<main class="bbb-home" data-home-saved><section class="bbb-home-hero" aria-labelledby="bbb-home-title"><div><p class="bbb-home-tag">الصفحة الرئيسية</p><h1 id="bbb-home-title">الإنجليزي أسهل مع <bdi>Bit by Bit</bdi></h1><p>نسخة محفوظة · ${esc(stamp)}</p></div>${homeArt(0,true)}</section>
    <div class="card" role="status"><b>بتشوف آخر نسخة محفوظة</b><div class="mut">فتح الصفوف والكورسات محتاج إنترنت. افتح دروسك المحفوظة، والرئيسية هتتحدّث لما تتصل.</div><button class="bbb-home-next" type="button" data-act="offlineHomeShelf"><span>${homeIcon('download')}</span><span><b>دروسي أوفلاين</b><small>افتح الدروس اللي اتحفظت على الجهاز</small></span></button>${navigator.onLine?'<button class="sec sm" type="button" data-act="homeRetry">حاول تحدّث الصفحة</button>':''}</div>
    <section aria-labelledby="bbb-home-stages"><div class="bbb-home-heading"><h2 id="bbb-home-stages">المراحل التعليمية</h2></div><div class="bbb-home-stages">${homeStages.map(([id,title,sub],i)=>`<div class="bbb-home-stage"><b>${title}</b><small>${sub} · ${copy.counts[id]} كورس</small>${homeArt(i)}</div>`).join('')}</div></section>
    </main>`;
}
const availableCourses=()=>F.query(F.collection(db,'courses'),F.where('published','==',true));
const visibleCourses=(all,school)=>school?all.filter(c=>!c.schoolTypes||!c.schoolTypes.length||c.schoolTypes.includes(school)):all;
async function vGrades(){
  const stage=S.p.stage, id=S.user?.uid;
  if(!stageKeys.includes(stage)||!id)return '';
  const label=homeStages.find(x=>x[0]===stage)?.[1];
  const school=(!S.admin&&S.profile?.role!=='teacher')?S.profile?.schoolType:null;
  const stageQuery=F.query(F.collection(db,'courses'),F.where('published','==',true),F.where('section','==',stage));
  const [{gradePicker},rows]=await Promise.all([import('./grade-picker.js?v=1'),colSnap(stageQuery)]);
  return gradePicker({stage,label,grades:GR[stage],courses:visibleCourses(rows,school),art:homeArt});
}
async function vHome() {
  const sequence=renderTicket,uid=S.user?.uid, scoped=homeRoot()&&!S.cached&&auth.currentUser?.uid===uid&&S.profile?.role==='student'&&!S.admin;
  // Existing destinations keep their fetch behavior. Only the student home saves a server-verified copy.
  const catalog=scoped?F.getDocsFromServer(availableCourses()).then(q=>q.docs.map(d=>({id:d.id,...d.data()}))):colSnap(availableCourses());
  const enrollments=colSnap(F.query(F.collection(db, 'enrollments'),F.where('uid','==',uid))).catch(()=>[]);
  const profile=scoped?F.getDocFromServer(F.doc(db,'users',uid)).catch(e=>e):null;
  let all,ens;
  try{[all,ens]=await Promise.all([catalog,enrollments]);}
  catch(e){
    if(scoped&&sequence===renderTicket&&S.user?.uid===uid&&auth.currentUser?.uid===uid&&homeRoot()){
      if(['permission-denied','unauthenticated'].includes(e?.code))clearHomeCopy();
      else if(!navigator.onLine||['unavailable','deadline-exceeded'].includes(e?.code)){
        const copy=readHomeCopy(uid);if(copy){linkStatus=navigator.onLine?'restoring':'offline';return offlineHome(copy);}
      }
    }
    throw e;
  }
  const myst = (!S.admin && S.profile && S.profile.role !== 'teacher') ? (S.profile.schoolType || null) : null;
  const vis = visibleCourses(all,myst);
  const q = (S.q || '').trim().toLowerCase();
  const list = vis.filter(c => (S.filter === 'all' || c.level === S.filter) && (S.grade === 'all' || c.grade === S.grade) && (S.subject === 'all' || (c.subject || 'english') === S.subject) && (S.teacher === 'all' || c.teacherName === S.teacher) && (S.section === 'all' || (S.section === 'none' ? !SEC[c.section] : c.section === S.section)) && (!q || (c.title + ' ' + c.description).toLowerCase().includes(q)));
  const chip = (v, l) => `<button class="${S.filter === v ? 'on' : ''}" data-act="filter" data-v="${v}">${l}</button>`;
  const schip = (v, l) => `<button class="${S.section === v ? 'on' : ''}" data-act="section" data-v="${v}">${l}</button>`;
  const card = c => `<div class="card click" data-act="course" data-id="${esc(c.id)}" data-text="${esc((c.title + ' ' + c.description).toLowerCase())}"><b>${esc(c.title)}</b>${SEC[c.section] ? `<span class="tag">${SEC[c.section]}</span>` : ''}<span class="tag">${LV[c.level] || ''}</span>${c.schoolTypes && c.schoolTypes.length ? `<span class="tag">${c.schoolTypes.map(k => ST[k] || k).join(' / ')}</span>` : ''}<div class="mut">${esc(c.description)}</div><div class="mut">المدرس: ${esc(c.teacherName)}</div>${starBtn('c:' + c.id, 'c', c.title, '')}</div>`;
  let top = S.section === 'all' ? walkthroughCard() : '', rec = '', next = null;
  top += installCard();
  const st = streakNow();
  if (st > 0) top += `<div class="card streak">🔥 ${st} ${st === 1 ? 'يوم' : 'أيام'} ورا بعض</div>`;
  if (S.profile && S.profile.role !== 'teacher' && !S.admin) {
    const st0 = S.profile.schoolType;
    if (!st0 || S.stEdit) top += `<div class="card"><b>إنت في مدرسة إيه؟</b><div class="mut">اختار نوع مدرستك عشان نظهرلك المنهج المناسب</div><div class="row" style="margin-top:6px">${Object.keys(ST).map(k => `<button class="${st0 === k ? 'ok' : 'sec'}" data-act="schooltype" data-v="${k}">${ST[k]}</button>`).join('')}</div></div>`;
    else top += `<div class="card"><div class="row"><span class="mut">مدرستك: <b>${ST[st0] || st0}</b></span><button class="sec sm" data-act="stedit">غيّر</button></div></div>`;
    if (!S.profile.wantsTeacher) top += `<div class="card"><div class="row"><span class="mut">لو إنت مدرس وعايز تضيف كورساتك:</span><button class="sec sm" data-act="askteacher">اطلب تفعيل مدرس</button></div></div>`;
  }
  for (const e of ens.slice(0, 3)) {
    const c = vis.find(x => x.id === e.courseId); if (!c) continue;
    const [ls,pr] = await Promise.all([lessonsOf(c.id), F.getDoc(F.doc(db,'progress',eid(c.id)))]);
    const done = pr.exists() ? (pr.data().done || []) : [];
    const nx = ls.find(l => !done.includes(l.id));
    if (nx) { next = {cid:c.id,lid:nx.id,title:nx.title}; if (S.section !== 'all') top += `<div class="card click next" data-act="lesson" data-id="${esc(c.id)}" data-lid="${esc(nx.id)}"><div class="mut">الدرس الجاي</div><b>${esc(nx.title)}</b><div class="mut">${esc(c.title)}</div></div>`; break; }
  }
  if (!q && S.filter === 'all' && S.section === 'all') {
    const mine = [];
    for (const e of ens) { const c = vis.find(x => x.id === e.courseId); if (c && !mine.some(m => m.id === c.id)) mine.push(c); }
    for (const s of savedList()) { if (!s.k.startsWith('c:')) continue; const c = vis.find(x => x.id === s.k.slice(2)); if (c && !mine.some(m => m.id === c.id)) mine.push(c); }
    rec = `<h3>كورسات ليك</h3>` + (mine.length ? mine.map(card).join('') : `<div class="card mut">لسه مفيش كورسات هنا. اختار قسم من اللي فوق وابدأ أول كورس مجاناً — أي كورس تبدأه أو تحفظه هيظهرلك هنا.</div>`);
  }
  if (S.section === 'all') {
    const n = k => vis.filter(c => k === 'none' ? !SEC[c.section] : c.section === k).length;
    const rail = !S.cached && auth.currentUser?.uid===S.user?.uid && S.profile ? teacherRailSlot(vis,esc) : '';
    if(scoped){
      // Do not delay paint on this separate account check, or let a later render overwrite a newer copy.
      void profile.then(check=>{
        if(sequence!==renderTicket||!homeRoot()||S.user?.uid!==uid||auth.currentUser?.uid!==uid)return;
        if(check?.exists?.()&&check.data()?.role==='student')saveHomeCopy(uid,visibleCourses(all,check.data().schoolType||null));
        else if(check?.exists?.()===false||check?.exists?.()&&check.data()?.role!=='student'||['permission-denied','unauthenticated'].includes(check?.code))clearHomeCopy();
      });
    }else if(!S.cached&&uid&&auth.currentUser?.uid===uid&&(S.admin||S.profile?.role==='teacher'))clearHomeCopy();
    return redesignedHome(n,next,top,rail,rec);
  }
  const gm = GR[S.section] || {};
  const inSec = vis.filter(c => S.section === 'none' ? !SEC[c.section] : c.section === S.section);
  const subs = [...new Set(['english'].concat(inSec.map(c => c.subject || 'english')))];
  const teachers = [...new Set(inSec.map(c => c.teacherName).filter(Boolean))];
  const ch = (act, cur, v, l) => `<button class="${cur === v ? 'on' : ''}" data-act="${act}" data-v="${esc(v)}">${esc(l)}</button>`;
  const box = (k, title, cur, label, chips) => `<div class="fbox"><button type="button" class="fhead" data-act="fbox" data-v="${k}"><span>${title}</span><span class="mut">${esc(label)} ${S.fo[k] ? '▲' : '▼'}</span></button>${S.fo[k] ? `<div class="chips">${chips}</div>` : ''}</div>`;
  const lbl = (cur, m) => cur === 'all' ? 'الكل' : (m[cur] || cur);
  const filters = box('grade', 'الصفوف', S.grade, lbl(S.grade, gm), ch('grade', S.grade, 'all', 'كل الصفوف') + Object.keys(gm).map(k => ch('grade', S.grade, k, gm[k])).join('')) +
    box('level', 'الصعوبة', S.filter, lbl(S.filter, LV), ch('filter', S.filter, 'all', 'الكل') + Object.keys(LV).map(k => ch('filter', S.filter, k, LV[k])).join('')) +
    box('subject', 'المواد', S.subject, lbl(S.subject, SUBJ), ch('subject', S.subject, 'all', 'كل المواد') + subs.map(k => ch('subject', S.subject, k, SUBJ[k] || k)).join('')) +
    box('teacher', 'المدرسين', S.teacher, lbl(S.teacher, {}), ch('teacher', S.teacher, 'all', 'كل المدرسين') + teachers.map(t => ch('teacher', S.teacher, t, t)).join(''));
  const secName = S.section === 'none' ? 'كورسات تانية' : SEC[S.section];
  return top + `<div class="row"><button class="sec back-nav sm" data-act="section" data-v="all">رجوع للأقسام</button></div><h2>${secName}</h2><input id="q" type="search" placeholder="دور على كورس" value="${esc(S.q || '')}">` + filters +
    (list.length ? '<div id="clist">' + list.map(card).join('') + '</div>' : '<div class="card mut">' + (q ? 'مفيش كورس بالاسم ده.' : 'مفيش كورسات بالفلاتر دي.') + '</div>');
}

async function vCourse(shared = false) {
  const cid = S.p.id;
  if (shared && (S.cached || auth.currentUser?.uid !== S.user?.uid)) return sharing.unavail();
  let cs;
  try { cs = await (shared ? F.getDocFromServer : F.getDoc)(F.doc(db,'courses',cid)); }
  catch (e) { if (shared && e.code === 'permission-denied') return sharing.unavail(); throw e; }
  if (!cs.exists()) return shared ? sharing.unavail() : '<div class="card">الكورس مش موجود.</div>';
  const c = { ...cs.data(), id: cid };
  if (shared && (c.published !== true || !sharing.schoolAllowed(c))) return sharing.unavail();
  { const stx = (!S.admin && S.profile && S.profile.role !== 'teacher') ? S.profile.schoolType : null;
    if (stx && c.schoolTypes && c.schoolTypes.length && !c.schoolTypes.includes(stx) && c.teacherUid !== S.user.uid) return `<div class="card">الكورس ده مخصص لمدارس ${c.schoolTypes.map(k => ST[k] || k).join(' / ')}، ومش متاح لنوع مدرستك.</div><button class="sec back-nav" data-act="nav" data-v="home">رجوع</button>`; }
  const [lessons,enrollment,pr] = await Promise.all([lessonsOf(cid),F.getDoc(F.doc(db,'enrollments',eid(cid))),F.getDoc(F.doc(db,'progress',eid(cid)))]);
  const en=enrollment.exists();
  const done = pr.exists() ? (pr.data().done || []) : [];
  const owner = c.teacherUid === S.user.uid;
  const pct = lessons.length ? Math.round(100 * done.filter(d => lessons.some(l => l.id === d)).length / lessons.length) : 0;
  const episodePosters = new Map(SERIES.flatMap(series => series.episodes.filter(e => e.openCourse && e.cid === cid && e.poster).map(e => [e.lid, e.poster])));
  if (en && enrollment.data()?.teacherUid !== c.teacherUid) await syncEnroll(cid, done);
  return `<div class="card"><h2 style="margin-top:0">${esc(c.title)}<span class="tag">${LV[c.level] || ''}</span></h2>
    <div class="body">${esc(c.description)}</div><div class="mut">المدرس: ${esc(c.teacherName)}${c.published ? '' : ' (مسودة، مش ظاهر للطلاب)'}</div>
    ${dashboard.followControl(c)} ${sharing.courseButton(c)}
    ${en ? `<div class="bar"><i style="width:${pct}%"></i></div><div class="mut">خلصت ${done.filter(d => lessons.some(l => l.id === d)).length} من ${lessons.length} (${pct}%)</div>${pct === 100 ? `<button class="ok" data-act="cert" data-id="${esc(cid)}" style="margin-top:8px">شهادة الإتمام</button>` : ''}` :
      `<button class="ok" data-act="enroll" data-id="${esc(cid)}" style="margin-top:8px">اشترك مجاناً</button>`}</div>
    ${resourceCard(c, mySt())}${readerRecap(c,lessons,en&&!S.cached&&auth.currentUser?.uid===S.user?.uid)}<h3>الدروس</h3>` +
    (lessons.length ? lessonRows(cid, lessons, done, (l, i) => `<div class="card click lesson" data-act="lesson" data-id="${esc(cid)}" data-lid="${esc(l.id)}">${episodePosters.has(l.id) ? `<img src="${esc(episodePosters.get(l.id))}" alt="" width="92" height="52" style="object-fit:cover;border-radius:7px;flex:none;margin-inline-end:9px" decoding="async" loading="lazy">` : ''}<span dir="auto" style="flex:1;text-align:start">${i + 1}. ${esc(l.title)}</span><span>${done.includes(l.id) ? '✔' : ''}</span></div>`)
      : '<div class="card mut">لسه مفيش دروس.</div>') +
    (owner ? `<button class="sec" data-act="editcourse" data-id="${esc(cid)}">تعديل الكورس</button>` : '') +
    `<button class="sec back-nav" data-act="nav" data-v="home" style="margin-top:8px">رجوع</button>`;
}

// Lesson comments (shared markup). Used by app.js; mock page uses the same function.
function cmTime(ms) { const d = new Date(ms); const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; }
function cmHtml(list, cid, lid, me, ownerUid, isAdmin, err) {
  const rows = err ? `<div class="mut">التعليقات مش متاحة دلوقتي، جرب تاني بعد شوية.</div>` : list.length ? list.map(x => {
    const own = x.uid === me, teacher = x.uid === ownerUid, canDel = own || me === ownerUid || isAdmin;
    return `<div style="border-top:1px solid var(--line);padding:10px 0"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b dir="auto">${esc(x.name || 'طالب')}</b>${teacher ? '<span class="tag" style="margin:0;background:#10301f;color:#8de0b0">مدرس</span>' : ''}<span class="mut" dir="ltr">${cmTime(x.ms)}</span>${canDel ? `<button class="sec" style="margin-inline-start:auto;padding:2px 10px;font-size:12px" data-act="delcomment" data-id="${esc(cid)}" data-lid="${esc(lid)}" data-cid="${esc(x.id)}">مسح</button>` : ''}</div><div dir="auto" style="margin-top:4px;white-space:pre-wrap;word-break:break-word">${esc(x.text)}</div></div>`;
  }).join('') : '<div class="mut">لسه مفيش تعليقات. اكتب أول سؤال أو تعليق.</div>';
  return `<div class="card"><h3 style="margin-top:0">💬 اسأل أو علّق على الدرس</h3><div class="mut" style="margin-bottom:6px">لو حاجة وقفت قدامك في الدرس اكتب سؤالك هنا والمدرس أو زميل يرد عليك.</div><form data-form="addcomment" data-id="${esc(cid)}" data-lid="${esc(lid)}"><textarea name="text" maxlength="500" dir="auto" style="min-height:70px" placeholder="اكتب سؤالك أو تعليقك (لحد 500 حرف)" required></textarea><button type="submit">إرسال</button></form><div style="margin-top:10px">${rows}</div></div>`;
}

async function vLesson(shared=false) {
  const params=S.p,{id:cid,lid}=params;
  if(offlineFor())return offline.page(cid,lid,dlgHtml);
  const share=shared?await sharing.validateLesson(cid,lid,()=>S.view==='sharedlesson'&&S.p===params):null;
  if(shared&&!share)return sharing.unavail();
  if(share?.enroll)return sharing.enrollmentNeeded(cid);
  const fresh=S.freshLesson?.cid===cid&&S.freshLesson?.lid===lid?S.freshLesson:null;
  const [cs,lessons,pr,enrollment] = await Promise.all([F.getDoc(F.doc(db,'courses',cid)),lessonsOf(cid),F.getDoc(F.doc(db,'progress',eid(cid))),F.getDoc(F.doc(db,'enrollments',eid(cid)))]);
  if(!cs.exists())return '<div class="card">الكورس مش موجود.</div>';
  const c = {id:cid,...(share?.c||fresh?.c||cs.data())};
  let i = lessons.findIndex(l => l.id === lid);
  if(share?.l&&i>=0)lessons[i]=share.l;
  if(fresh){if(i<0){i=lessons.length;lessons.push({id:lid,...fresh.l});}else lessons[i]={id:lid,...fresh.l}; S.freshLesson=null;}
  const l = lessons[i];
  if (!l) return '<div class="card">الدرس مش موجود.</div>';
  const done = pr.exists() ? (pr.data().done || []) : [];
  const isDone = done.includes(lid);
  const yid = ytId(l.videoUrl || ''); const mp4 = /^https:\/\/github\.com\/mohamed-mansour106\/bit-by-bit\/releases\/download\/[\w.\-]+\/[\w.\-]+\.mp4$/.test(l.videoUrl || '') ? l.videoUrl : null; const link = !yid && !mp4 && l.videoUrl ? safeUrl(l.videoUrl) : null;
  const vid = mp4 ? `<div class="vid"><video controls playsinline preload="none" src="${esc(mp4)}" style="position:absolute;inset:0;width:100%;height:100%;background:#000"></video></div>` : yid ? `<div class="vid"><iframe src="https://www.youtube-nocookie.com/embed/${yid}" allowfullscreen loading="lazy"></iframe></div>` : (link ? `<p><a href="${esc(link)}" target="_blank" rel="noopener noreferrer">رابط الفيديو</a></p>` : '');
  const enrolled = enrollment.exists();
  const quiz = parseQuiz(l.quizText);
  const eligible=c.published&&enrolled&&!S.admin&&sharing.schoolAllowed(c)&&auth.currentUser?.uid===S.user?.uid&&cs.metadata?.fromCache!==true&&enrollment.metadata?.fromCache!==true;
  const reopened=S.offlineReconnected===true;S.offlineReconnected=false;
  if(eligible)await offline.snapshot({cid,lid,courseTitle:c.title,lessonTitle:l.title,body:l.body,dialogue:l.dialogue,questions:quiz,source:l.videoUrl}).catch(()=>{});
  const stored=eligible?await offline.lookup(cid,lid).catch(()=>null):null;
  const snapshotBadge=stored?`<div class="card mut"><div role="status" data-offline-note>${reopened?'الدرس اتحدّث من النت. ':''}${stored.blob?'الفيديو والشرح محفوظين للجهاز ده.':offline.mirror(l.videoUrl)?'الشرح محفوظ. تقدر تحفظ الفيديو ده لو محتاجه أوفلاين.':'الشرح محفوظ. الفيديو ده متاح مع النت بس.'}</div>${!stored.blob&&offline.mirror(l.videoUrl)?`<button class="sec" type="button" data-act="offlineDownload" data-id="${esc(cid)}" data-lid="${esc(lid)}">احفظ الفيديو أوفلاين (حوالي ٦ ميجا)</button>`:''}</div>`:'';
  const last = pr.exists() && pr.data().quizzes ? pr.data().quizzes[lid] : null;
  const R = S.quizRes && S.quizRes.lid === lid ? S.quizRes : null;
  let quizHtml = '';
  if (quiz.length) {
    quizHtml = `<div class="card"><h3 style="margin-top:0">اختبار قصير</h3>` + (R ? `<div class="msg ${R.score * 2 >= quiz.length ? "good" : ""}">نتيجتك ${R.score} من ${quiz.length}</div>` : (last ? `<div class="mut">آخر نتيجة: ${last.score} من ${last.total}</div>` : '')) +
      quiz.map((x, qi) => `<div class="qq" dir="auto"><b>${qi + 1}. ${esc(x.q)}</b>` + x.opts.map((o, oi) => {
        const mark = R ? (oi === x.a ? ' right' : (R.picks[qi] === oi ? ' wrong' : '')) : '';
        return `<label dir="auto" class="opt${mark}"><input type="radio" name="q${qi}" value="${oi}" ${R && R.picks[qi] === oi ? 'checked' : ''} ${R ? 'disabled' : ''}> ${esc(o.t)}</label>`;
      }).join('') + `</div>`).join('') +
      (enrolled ? (R ? `<button style="display:block;margin:14px auto 0" class="sec" data-act="retryquiz" data-id="${esc(cid)}" data-lid="${esc(lid)}">جرب تاني</button>` : `<button style="display:block;margin:14px auto 0" data-act="submitquiz" data-id="${esc(cid)}" data-lid="${esc(lid)}">شوف النتيجة</button>`) : '<div class="mut">اشترك في الكورس علشان تحل الاختبار.</div>') + `</div>`;
  }
  const cmBox=`<div data-lesson-comments data-course="${esc(cid)}" data-lesson="${esc(lid)}" data-owner="${esc(c.teacherUid)}" aria-live="polite"></div>`;
  return `<div class="mut">${esc(c.title)} - ${l.unit ? (() => { const us = lessons.filter(x => x.unit === l.unit); return 'وحدة ' + l.unit + (l.unitTitle ? ': ' + esc(l.unitTitle) : '') + ' - درس ' + (us.indexOf(l) + 1) + ' من ' + us.length; })() : 'درس ' + (i + 1) + ' من ' + lessons.length}</div><h2 style="margin-top:4px" dir="auto">${esc(l.title)}</h2>${vid}${snapshotBadge}${dlgHtml(l.dialogue)}<div class="card body">${esc(l.body)}</div>${quizHtml}
    <div class="row" data-lesson-actions style="justify-content:space-between;align-items:center;margin-bottom:8px">${enrolled ? `<button class="${isDone ? 'sec' : 'ok'}" data-act="toggledone" data-id="${esc(cid)}" data-lid="${esc(lid)}">${isDone ? 'لغي علامة الخلص' : 'خلصت الدرس'}</button>` : '<div class="mut">اشترك في الكورس علشان تتابع تقدمك.</div>'}${sharing.lessonButton(c,l,enrolled)}</div><div class="msg good" role="status" data-lesson-share-status hidden></div>
    ${cmBox}
    <div class="row" style="margin-top:10px">${i > 0 ? `<button class="sec back-nav" data-act="lesson" data-id="${esc(cid)}" data-lid="${esc(lessons[i - 1].id)}">السابق</button>` : ''}${i < lessons.length - 1 ? `<button class="sec" data-act="lesson" data-id="${esc(cid)}" data-lid="${esc(lessons[i + 1].id)}">التالي</button>` : ''}<button class="sec back-nav" data-act="course" data-id="${esc(cid)}">الكورس</button></div>`;
}

async function vMine() {
  const ens = await colSnap(F.query(F.collection(db, 'enrollments'), F.where('uid', '==', S.user.uid)));
  if (!ens.length) return savedHtml() + dashboard.manageLink() + '<h2>كورساتي</h2><div class="card mut">لسه ما اشتركتش في كورس. من تاب "الكورسات" اختار كورس واشترك مجاناً.</div>';
  const rows = [];
  for (const e of ens) {
    const cs = await F.getDoc(F.doc(db, 'courses', e.courseId));
    if (!cs.exists()) continue;
    const c = cs.data();
    const ls = await lessonsOf(e.courseId);
    const pr = await F.getDoc(F.doc(db, 'progress', eid(e.courseId)));
    const done = (pr.exists() ? (pr.data().done || []) : []).filter(d => ls.some(l => l.id === d)).length;
    const pct = ls.length ? Math.round(100 * done / ls.length) : 0;
    rows.push(`<div class="card click" data-act="course" data-id="${esc(e.courseId)}"><b>${esc(c.title)}</b><div class="bar"><i style="width:${pct}%"></i></div><div class="mut">${done} من ${ls.length} (${pct}%)</div></div>`);
  }
  return savedHtml() + dashboard.manageLink() + '<h2>كورساتي</h2>' + (rows.join('') || '<div class="card mut">الكورسات اللي اشتركت فيها مش متاحة دلوقتي.</div>');
}

async function vTeach() {
  const mine = await colSnap(F.query(F.collection(db, 'courses'), F.where('teacherUid', '==', S.user.uid)));
  return dashboard.dashboardTop() + `<div class="card row shared-kt"><span class="mut">صفحتك اللي الطلبة بيشوفوها</span>${sharing.profileButton(S.user.uid,mine.some(c=>c.published===true))}</div><h3>كورساتي كمدرس</h3>` + mine.map(c => `<div class="card click" data-act="editcourse" data-id="${esc(c.id)}"><b>${esc(c.title)}</b><span class="tag">${LV[c.level] || ''}</span><span class="tag">${c.published ? 'منشور' : 'مسودة'}</span> ${sharing.courseButton(c)}</div>`).join('') +
    `<div class="card"><h3>كورس جديد</h3><form data-form="newcourse"><label>العنوان</label><input name="title" required maxlength="80"><label>الوصف</label><textarea name="description" required maxlength="1000"></textarea><label>القسم</label><select name="section" required>${secOpts('')}</select><label>الصف</label><select name="grade" required>${grOpts('', '')}</select><label>المستوى</label><select name="level"><option value="beginner">مبتدئ</option><option value="intermediate">متوسط</option><option value="advanced">متقدم</option></select><label>يظهر لطلاب مدارس (من غير اختيار = الكل)</label>${stChecks([])}<button type="submit">إنشاء (مسودة)</button></form></div>`;
}

async function vEdit() {
  const cid = S.p.id;
  const cs = await F.getDoc(F.doc(db, 'courses', cid));
  if (!cs.exists()) return '<div class="card">الكورس مش موجود.</div>';
  const c = cs.data();
  const ls = await lessonsOf(cid);
  const sel = v => c.level === v ? 'selected' : '';
  return `<h2>تعديل الكورس</h2>${sharing.courseButton({...c,id:cid})}<div class="card"><form data-form="savecourse" data-id="${esc(cid)}"><label>العنوان</label><input name="title" required maxlength="80" value="${esc(c.title)}"><label>الوصف</label><textarea name="description" required maxlength="1000">${esc(c.description)}</textarea>
    <input type="hidden" name="subject" value="${esc(c.subject || 'english')}"><label>القسم</label><select name="section" required>${secOpts(c.section)}</select><label>الصف</label><select name="grade" required>${grOpts(c.section, c.grade)}</select><label>المستوى</label><select name="level"><option value="beginner" ${sel('beginner')}>مبتدئ</option><option value="intermediate" ${sel('intermediate')}>متوسط</option><option value="advanced" ${sel('advanced')}>متقدم</option></select>
    <label>يظهر لطلاب مدارس (من غير اختيار = الكل)</label>${stChecks(c.schoolTypes)}
    <label class="chk"><input type="checkbox" name="published" ${c.published ? 'checked' : ''}> منشور للطلاب</label><div class="row" style="margin-top:8px"><button type="submit">حفظ</button><button type="button" class="del" data-act="delcourse" data-id="${esc(cid)}">مسح الكورس</button></div></form></div>
    <h3>الدروس</h3>` + ls.map(l => `<div class="card lesson"><span>${l.order}. ${esc(l.title)}</span><span class="row"><button class="sec sm" data-act="editlesson" data-id="${esc(cid)}" data-lid="${esc(l.id)}">تعديل</button><button class="del sm" data-act="dellesson" data-id="${esc(cid)}" data-lid="${esc(l.id)}">مسح</button></span></div>`).join('') +
    lessonForm(cid, null, ls.length + 1) + `<button class="sec" data-act="course" data-id="${esc(cid)}" style="margin-top:8px">شوف الكورس</button>`;
}
function lessonForm(cid, l, nextOrder) {
  return `<div class="card"><h3>${l ? 'تعديل الدرس' : 'درس جديد'}</h3><form data-form="savelesson" data-id="${esc(cid)}" data-lid="${l ? esc(l.id) : ''}"><label>العنوان</label><input name="title" required maxlength="100" value="${l ? esc(l.title) : ''}"><label>الشرح (نص)</label><textarea name="body" maxlength="8000">${l ? esc(l.body) : ''}</textarea><label>لينك الفيديو (يوتيوب Unlisted، اختياري)</label><input name="videoUrl" dir="ltr" value="${l ? esc(l.videoUrl || '') : ''}" placeholder="https://youtu.be/..."><label>اختبار قصير (اختياري): سطر للسؤال وتحته الاختيارات، والإجابة الصح تبدأ بنجمة *، وسطر فاضي بين كل سؤال</label><textarea name="quizText" maxlength="4000" placeholder="What is 'hello' in Arabic?&#10;*مرحبا&#10;وداعا&#10;شكرا">${l ? esc(l.quizText || '') : ''}</textarea><label>رقم الوحدة (اختياري، للكورسات المقسمة لوحدات)</label><input name="unit" type="number" min="0" value="${l && l.unit ? l.unit : ''}"><label>اسم الوحدة</label><input name="unitTitle" dir="ltr" maxlength="100" value="${l ? esc(l.unitTitle || '') : ''}"><label>حوار (اختياري): سطر لكل متكلم بالشكل Name: line</label><textarea name="dialogue" dir="ltr" maxlength="3000">${l ? esc(l.dialogue || '') : ''}</textarea><label>الترتيب</label><input name="order" type="number" min="1" required value="${l ? l.order : nextOrder}"><button type="submit">${l ? 'حفظ الدرس' : 'إضافة الدرس'}</button></form></div>`;
}
async function vEditLesson() {
  const { id: cid, lid } = S.p;
  const ls = await lessonsOf(cid);
  const l = ls.find(x => x.id === lid);
  return '<h2>تعديل الدرس</h2>' + (l ? lessonForm(cid, l) : '<div class="card">الدرس مش موجود.</div>') + `<button class="sec back-nav" data-act="editcourse" data-id="${esc(cid)}">رجوع للكورس</button>`;
}

async function vAdmin() {
  const noAccess = '<div class="card">القسم ده للإدارة بس.</div>';
  const uid = auth.currentUser?.uid;
  const stillAdminSession = () => !!uid && uid === auth.currentUser?.uid && uid === S.user?.uid && S.admin && !S.cached && S.view === 'admin';
  if (!stillAdminSession()) return noAccess;
  const { getDocFromServer, getDocsFromServer } = await import('https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js');
  if (!stillAdminSession()) return noAccess;
  const conf = await getDocFromServer(F.doc(db, 'settings', 'app'));
  if (!stillAdminSession() || !conf.exists() || conf.data().adminUid !== uid) return noAccess;
  const users = (await getDocsFromServer(F.collection(db, 'users'))).docs.map(d => ({ ...d.data(), id: d.id }));
  if (!stillAdminSession()) return noAccess;
  const req = users.filter(u => u.wantsTeacher && u.role !== 'teacher');
  const teachers = users.filter(u => u.role === 'teacher');
  return `<h2>الإدارة</h2>${dashboard.adminLink()}<h3>طلبات مدرسين</h3>` + (req.length ? req.map(u => `<div class="card lesson"><span>${esc(u.name)}<div class="mut" dir="ltr">${esc(u.email)}</div></span><button class="ok sm" data-act="approve" data-id="${esc(u.id)}">فعّل كمدرس</button></div>`).join('') : '<div class="card mut">مفيش طلبات.</div>') +
    `<h3>المدرسين</h3>` + (teachers.length ? teachers.map(u => `<div class="card lesson"><span>${esc(u.name)}<div class="mut" dir="ltr">${esc(u.email)}</div></span><button class="del sm" data-act="revoke" data-id="${esc(u.id)}">شيل</button></div>`).join('') : '<div class="card mut">لسه مفيش مدرسين.</div>') +
    `<details class="card"><summary style="cursor:pointer;font-weight:700">المستخدمون المسجلون (${users.length})</summary><p class="mut">الاسم والإيميل المسجّلين · للأدمن فقط</p>` +
    (users.length ? users.map(u => {
      const email = typeof u.email === 'string' ? u.email.trim() : '';
      const storedName = typeof u.name === 'string' ? u.name.trim() : '';
      const name = storedName && !/\S+@\S+/.test(storedName) && storedName.toLowerCase() !== email.toLowerCase() ? storedName : 'الاسم مش متاح';
      return `<div style="border-top:1px solid var(--line);padding:10px 0;overflow-wrap:anywhere"><bdi dir="auto"><b>${esc(name)}</b></bdi><div class="mut">${email ? `<bdi dir="ltr">${esc(email)}</bdi>` : 'الإيميل مش متاح'}</div></div>`;
    }).join('') : '<p class="mut">مفيش ملفات مستخدمين.</p>') + '</details>';
}

async function vStats() {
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
async function vCert() {
  const cid = S.p.id;
  const cs = await F.getDoc(F.doc(db, 'courses', cid));
  if (!cs.exists()) return '<div class="card">الكورس مش موجود.</div>';
  const c = cs.data();
  const ls = await lessonsOf(cid);
  const pr = await F.getDoc(F.doc(db, 'progress', eid(cid)));
  const done = pr.exists() ? (pr.data().done || []) : [];
  if (!ls.length || !ls.every(l => done.includes(l.id))) return '<div class="card">الشهادة بتظهر لما تخلص كل دروس الكورس.</div><button class="sec back-nav" data-act="course" data-id="' + esc(cid) + '">رجوع</button>';
  return `<article class="cert" aria-labelledby="cert-heading" lang="ar" dir="rtl">
    <div class="cert-rail"><img src="${LOGO}" alt=""><div><b class="cert-brand" lang="en" dir="ltr">Bit by Bit</b><span class="cert-edition" lang="en" dir="ltr">Course completion</span></div></div>
    <div class="cert-card"><p class="cert-eyebrow" lang="en" dir="ltr">CERTIFICATE OF COMPLETION</p><h2 class="cert-heading" id="cert-heading">شهادة إتمام</h2><span class="cert-rule" aria-hidden="true">◆</span>
    <p class="cert-lead">تشهد منصة Bit by Bit بأن</p><p class="cert-name"><bdi>${esc(S.profile.name)}</bdi></p><p class="cert-completed">قد أتم بنجاح دورة</p><strong class="cert-course"><bdi>${esc(c.title)}</bdi></strong>
    <dl class="cert-details"><div><dt>المدرّس</dt><dd><bdi>${esc(c.teacherName)}</bdi></dd></div><div><dt>تاريخ الإصدار</dt><dd>${new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</dd></div></dl></div></article>
    <div class="row noprint" style="margin-top:12px"><button class="ok" data-act="print">حمّل الشهادة PDF</button><button class="sec back-nav" data-act="course" data-id="${esc(cid)}">رجوع</button></div><p class="mut noprint">هتفتح شاشة الطباعة: اختار "حفظ كـ PDF".</p>`;
}


const savedList = () => (S.profile && Array.isArray(S.profile.saved)) ? S.profile.saved : [];
const isSaved = k => savedList().some(x => x.k === k);
const starBtn = (k, t, title, url) => `<button type="button" class="star ${isSaved(k) ? 'on' : ''}" data-act="save" data-k="${esc(k)}" data-t="${t}" data-ti="${esc(String(title).slice(0, 80))}" data-u="${esc(url || '')}" aria-label="حفظ">${isSaved(k) ? '★ محفوظ' : '☆ حفظ'}</button>`;
const linkRow = (href, label, k, t, title) => `<div class="brow"><a class="booklink" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>${starBtn(k, t, title, href)}</div>`;
function savedHtml() {
  const l = savedList();
  const items = l.map(x => x.t === 'c'
    ? `<div class="card click" data-act="course" data-id="${esc(x.k.slice(2))}"><b>${esc(x.title)}</b><span class="tag">كورس</span>${starBtn(x.k, 'c', x.title, '')}</div>`
    : (safeUrl(x.url) ? `<div class="card"><b>${esc(x.title)}</b><span class="tag">${x.t === 'b' ? 'كتاب' : 'ملخص'}</span><div class="brow"><a class="booklink" href="${esc(safeUrl(x.url))}" target="_blank" rel="noopener noreferrer">افتح من المصدر</a>${starBtn(x.k, x.t, x.title, x.url)}</div></div>` : '')).join('');
  return '<h2>المحفوظات</h2>' + (items || '<div class="card mut">لسه ما حفظتش حاجة. دوس "☆ حفظ" على أي كورس أو كتاب أو ملخص.</div>');
}
const READER_S2_LINK = 'https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Secondry/Secondry2/Term1/StudentBook/English_language_2sec_t1.pdf';
const READER_S2_COURSE = 'https://mohamed-mansour106.github.io/bit-by-bit/?course=1cNskMzXLBwsMBQh844k';
function readerS2Html() {
  return `<section class="reader-links" aria-label="قصة الترم الأول" style="border-top:1px solid var(--line);margin-top:12px;padding-top:12px">
    <b>قصة الترم الأول</b><div class="mut" dir="ltr" style="text-align:right">Around the World in Eighty Days</div>
    <div class="brow"><a class="booklink" style="min-height:44px;display:inline-flex;align-items:center;gap:.35em" href="${READER_S2_LINK}#page=93" target="_blank" rel="noopener noreferrer">افتح القصة في كتاب الوزارة <span class="mut">(PDF ص ٩٣)</span></a></div>
    <div class="brow"><a class="booklink" style="min-height:44px;display:inline-flex;align-items:center;gap:.35em" href="${READER_S2_LINK}#page=130" target="_blank" rel="noopener noreferrer">افتح أسئلة القصة <span class="mut">(PDF ص ١٣٠)</span></a></div>
    <div class="brow"><a class="booklink" style="min-height:44px;display:inline-flex;align-items:center;gap:.35em" href="${READER_S2_COURSE}">شوف شرح الفصول الستة في الكورس</a></div>
    <div class="mut" style="font-size:12px">لو الـPDF فتح من البداية، اكتب رقم الصفحة في عارض الـPDF.</div>
  </section>`;
}
async function vBooks() {
  if (mySt() === 'international' && !S.sumAll) return soon('الكتب المدرسية', 'الكتب');
  const st = Object.keys(SEC).filter(k => BOOKS[k]);
  const chips = st.map(k => `<button class="${S.bk === k ? 'on' : ''}" data-act="bookstage" data-v="${k}">${SEC[k]}</button>`).join('');
  const gm = GR[S.bk] || {};
  const rows = Object.keys(gm).map(g => {
    const bs = (BOOKS[S.bk] || {})[g] || [];
    return `<div class="card"><b>${gm[g]}</b><div class="mut">إنجليزي</div>` + (bs.length ? bs.map(b => linkRow(b[1], b[0], 'b:' + b[1], 'b', gm[g] + ' - ' + b[0])).join('') : '<div class="mut" style="margin-top:6px">لسه مفيش لينك رسمي متأكد منه للصف ده.</div>') + (S.bk === 'secondary' && g === 'g2' ? readerS2Html() : '') + '</div>';
  }).join('');
  return `<h2>الكتب المدرسية</h2>${stBar()}<div class="mut">اللينكات من موقع وزارة التربية والتعليم الرسمي، والكتاب بيتفتح من مصدره.</div><div class="chips">${chips}</div>` + rows;
}

const SUMS_SRC = 'https://zatoona-ai.com/summaries/';
const SUMS_SLUG = { foundation: ['foundation', 2], primary: ['prim', 6], prep: ['prep', 3], secondary: ['sec', 3] };
const FOUNDATION_SUMMARIES = [
  {
    "tr": [
      "gov",
      "private"
    ],
    "sec": "foundation",
    "g": 1,
    "t": "فونكس: الحروف والأرقام والأصوات",
    "a": "مستر محمود أبو العزم",
    "s": "https://www.mlzamty.com/english-foundation-memorandum-teaching-letters-numbers-sounds/",
    "p": 29,
    "m": "1.1",
    "u": "https://mohamed-mansour106.github.io/bit-by-bit/summaries/phonics-mahmoud-aboulazm.pdf"
  },
  {
    "tr": [
      "gov",
      "private"
    ],
    "sec": "foundation",
    "g": 2,
    "t": "How to Master English Letters | الحروف الإنجليزية",
    "a": "مستر محمود ممدوح",
    "s": "https://www.droos4online.com/2023/06/Alphabet-Handwriting-2023.html",
    "p": 31,
    "m": "3.3",
    "u": "https://mohamed-mansour106.github.io/bit-by-bit/summaries/english-letters-mahmoud-mamdouh.pdf"
  },
  {
    "tr": [
      "gov",
      "private"
    ],
    "sec": "foundation",
    "g": 2,
    "t": "كراسة تأسيس إنجليزي: الحروف والأصوات",
    "a": "",
    "s": "https://www.facebook.com/100063694466377/posts/1822448956554902/",
    "p": 30,
    "m": "5.1",
    "u": "https://mohamed-mansour106.github.io/bit-by-bit/summaries/alphabet-and-phonics-foundation-booklet.pdf",
    "sourceNote": "كراسة متداولة على فيسبوك · شاركتها صفحة أسماء هيكل"
  }
];
let HOSTED;
const SHARED = [{"tr":["gov","private"],"sec":"primary","g":5,"t":"تقييمات نوفمبر إنجليزي: الصف الخامس الابتدائي، الترم الأول 2027","a":"دار غزة للطبع والنشر والتوزيع","s":"https://www.mediafire.com/file/423y7czpzsq7ntl/November%2BTests%2BPrimary%2B5%2B%2BT1%2B%2B2027%2B%2BBit%2BBy%2BBit.pdf/file","src":"MediaFire"},{"tr":["gov","private"],"sec":"primary","g":6,"t":"تقييمات نوفمبر إنجليزي: الصف السادس الابتدائي، الترم الأول 2027","a":"دار غزة للطبع والنشر والتوزيع","s":"https://www.mediafire.com/file/6fcsxtv49nlwu1n/November+Tests+Primary+6++T1-2027++Bit+By+Bit.pdf/file","src":"MediaFire"},{"tr":["gov","private"],"sec":"primary","g":6,"t":"ملحق المراجعة النهائية والاختبارات إنجليزي","a":"جيم (الأضواء)","s":"https://aloostaz.com/eg/manahej/ibtidai/saf-6/term-1/%D8%A7%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-%D9%84%D8%BA%D8%A9-%D8%A3%D8%AC%D9%86%D8%A8%D9%8A%D8%A9-%D8%A3%D9%88%D9%84%D9%89/%D9%85%D9%84%D8%AD%D9%82-%D8%A7%D9%84%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-%D8%A7%D9%84%D9%86%D9%87%D8%A7%D8%A6%D9%8A%D8%A9-%D9%88%D8%A7%D9%84%D8%A7%D8%AE%D8%AA%D8%A8%D8%A7%D8%B1%D8%A7%D8%AA-%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A-%D8%A7%D9%84%D8%B5%D9%81-%D8%A7%D9%84%D8%B3%D8%A7%D8%AF%D8%B3-%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%AC%D9%8A%D9%85-%D8%A7%D9%84%D8%A3%D8%B6%D9%88%D8%A7%D8%A1","src":"ألو أستاذ"},{"tr":["gov","private"],"sec":"primary","g":2,"t":"مذكرة Mr. Hafez in English للصف الثاني الابتدائي 2027 – شرح وأصوات وتدريبات في 146 صفحة","a":"شرح وأصوات وتدريبات في 146 صفحة","s":"https://malazemy.com/file/%D9%85%D8%B0%D9%83%D8%B1%D8%A9-mr-hafez-%D8%A7%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A-%D8%A7%D9%84%D8%B5%D9%81-%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A-%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%AA%D8%B1%D9%85-%D8%A7%D9%88%D9%84-2027","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":2,"t":"Step Ahead إنجليزي تانية ابتدائي: مراجعة نوفمبر 2027 بالدرجات واختبارين وصفحة إجابات نموذجية","a":"فريق منصة ملازمي","s":"https://malazemy.com/file/%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-step-ahead-%D9%84%D8%B4%D9%87%D8%B1-%D9%86%D9%88%D9%81%D9%85%D8%A8%D8%B1-%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A-prim-2-2027-%D9%85%D8%B9-%D8%A3%D8%B3%D8%A6%D9%84%D8%A9-%D8%A7%D8%B3%D8%AA%D9%85%D8%A7%D8%B9-%D8%A8%D8%A7%D9%84%D9%80-qr","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":5,"t":"8 اختبارات إنجليزي خامسة ابتدائي على منهج نوفمبر 2027: الماضي البسيط والمصريون القدماء وكتابة فقرة من 40 كلمة","a":"فريق منصة ملازمي","s":"https://malazemy.com/file/8-%D8%A7%D8%AE%D8%AA%D8%A8%D8%A7%D8%B1%D8%A7%D8%AA-%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A-%D9%84%D9%84%D8%B5%D9%81-%D8%A7%D9%84%D8%AE%D8%A7%D9%85%D8%B3-%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%B9%D9%84%D9%89-%D9%85%D9%86%D9%87%D8%AC-%D9%86%D9%88%D9%81%D9%85%D8%A8%D8%B1-2027-%D9%85%D8%B3%D8%AA%D8%B1-%D8%A3%D8%AD%D9%85%D8%AF-%D8%AD%D8%A7%D9%81%D8%B8","src":"ملازمي"},{"tr":["gov","private"],"sec":"secondary","g":2,"t":"حل Assessment Book إنجليزي تانية ثانوي بكالوريا 2027: الإجابة والترجمة وسبب الاختيار بالعربي – مستر أحمد عبد الفتاح","a":"مستر أحمد عبد الفتاح","s":"https://malazemy.com/file/%D8%A5%D8%AC%D8%A7%D8%A8%D8%A7%D8%AA-assessment-book-%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A-%D8%AA%D8%A7%D9%86%D9%8A%D8%A9-%D8%AB%D8%A7%D9%86%D9%88%D9%8A-%D8%A8%D9%83%D8%A7%D9%84%D9%88%D8%B1%D9%8A%D8%A7-2027-%D9%85%D8%B9-%D8%B3%D8%A8%D8%A8-%D9%83%D9%84-%D8%A5%D8%AC%D8%A7%D8%A8%D8%A9-%D8%A8%D8%A7%D9%84%D8%B9%D8%B1%D8%A8%D9%8A","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":1,"t":"Grammar أولى ابتدائي 2027: a وan وبناء الجملة الأولى بالصور مع اختبارات الوحدات – مستر أحمد حافظ","a":"مستر أحمد حافظ","s":"https://malazemy.com/file/grammar-%D8%A3%D9%88%D9%84%D9%89-%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%AA%D8%B1%D9%85-%D8%A3%D9%88%D9%84-2027-%D8%A7%D9%84%D8%B6%D9%85%D8%A7%D8%A6%D8%B1-%D9%88a-%D9%88an-%D8%A8%D8%A7%D9%84%D8%B5%D9%88%D8%B1-%D9%85%D8%B3%D8%AA%D8%B1-%D8%A3%D8%AD%D9%85%D8%AF-%D8%AD%D8%A7%D9%81%D8%B8","src":"ملازمي"},{"tr":["gov","private"],"sec":"prep","g":2,"t":"امتحانات نوفمبر إنجليزي تانية إعدادي: 9 نماذج على الفن والمسرح والسفر – مستر أحمد حافظ","a":"مستر أحمد حافظ","s":"https://malazemy.com/file/9-%D9%86%D9%85%D8%A7%D8%B0%D8%AC-%D8%A7%D9%85%D8%AA%D8%AD%D8%A7%D9%86%D8%A7%D8%AA-%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A-%D9%84%D9%84%D8%B5%D9%81-%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A-%D8%A7%D9%84%D8%A5%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A-%D8%B9%D9%84%D9%89-%D9%85%D9%86%D9%87%D8%AC-%D9%86%D9%88%D9%81%D9%85%D8%A8%D8%B1-%D9%85%D8%B3%D8%AA%D8%B1-%D8%A3%D8%AD%D9%85%D8%AF-%D8%AD%D8%A7%D9%81%D8%B8","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":5,"t":"مراجعة Connect 5 لخامسة ابتدائي على اختبار نوفمبر 2027: الوحدتان 3 و4 بقطع قراءة وترتيب جمل وعلامات ترقيم بالحل","a":"فريق منصة ملازمي","s":"https://malazemy.com/file/%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-%D9%84%D8%BA%D8%A9-%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-connect-5-%D8%A7%D8%AE%D8%AA%D8%A8%D8%A7%D8%B1-%D8%B4%D9%87%D8%B1-%D9%86%D9%88%D9%81%D9%85%D8%A8%D8%B1-%D8%A8%D8%A7%D9%84%D8%AD%D9%84%D9%88%D9%84-%D8%A7%D9%84%D9%86%D9%85%D9%88%D8%B0%D8%AC%D9%8A%D8%A9-%D8%AE%D8%A7%D9%85%D8%B3%D8%A9-%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%AA%D8%B1%D9%85-%D8%A3%D9%88%D9%84-2027-pdf","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":3,"t":"Connect 3 لتالتة ابتدائي: مراجعة نوفمبر للوحدتين الثالثة والرابعة من مستر أحمد حافظ","a":"مستر أحمد حافظ","s":"https://malazemy.com/file/%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-connect-3-%D9%84%D8%BA%D8%A9-%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-%D9%85%D9%82%D8%B1%D8%B1-%D9%86%D9%88%D9%81%D9%85%D8%A8%D8%B1-%D8%AA%D8%A7%D9%84%D8%AA%D8%A9-%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%AA%D8%B1%D9%85-%D8%A3%D9%88%D9%84-2027-pdf-%D9%85%D8%B3%D8%AA%D8%B1-%D8%A3%D8%AD%D9%85%D8%AF-%D8%AD%D8%A7%D9%81%D8%B8","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":2,"t":"November Revision إنجليزي تانية ابتدائي 2027: أفعال الفصل وصوت th وأعمال البيت في 40 صفحة – مستر أحمد حافظ","a":"مستر أحمد حافظ","s":"https://malazemy.com/file/%D9%83%D8%B1%D8%A7%D8%B3%D8%A9-%D8%A7%D9%84%D8%A3%D9%86%D8%B4%D8%B7%D8%A9-%D9%88%D8%A7%D9%84%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-%D8%A7%D9%84%D9%86%D9%87%D8%A7%D8%A6%D9%8A%D8%A9-%D9%81%D9%8A-%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A-connect-2-%D9%84%D9%84%D8%B5%D9%81-%D8%A7%D9%84%D8%AB%D8%A7%D9%86%D9%8A-%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%A7%D9%84%D8%AA%D8%B1%D9%85-%D8%A7%D9%84%D8%A3%D9%88%D9%84-2027-pdf","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":1,"t":"11 اختبار إنجليزي مصور لأولى ابتدائي على منهج نوفمبر 2027: الحواس والحيوانات وترتيب الكلمات – مستر أحمد حافظ","a":"مستر أحمد حافظ","s":"https://malazemy.com/file/%D8%B3%D9%84%D8%B3%D9%84%D8%A9-%D9%85%D8%B3%D8%AA%D8%B1-%D8%A3%D8%AD%D9%85%D8%AF-%D8%AD%D8%A7%D9%81%D8%B8-12-%D8%AA%D9%82%D9%8A%D9%8A%D9%85%D8%A7-%D9%85%D8%B5%D9%88%D8%B1%D8%A7-%D9%81%D9%8A-%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A-%D9%84%D8%AA%D8%A3%D8%B3%D9%8A%D8%B3-%D8%A7%D9%84%D8%B5%D9%81-%D8%A7%D9%84%D8%A3%D9%88%D9%84-%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%AA%D8%B1%D9%85-%D8%A3%D9%88%D9%84-2027-pdf","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":3,"t":"مراجعة شهر نوفمبر إنجليزي تالتة ابتدائي Connect 3: الوحدات 3 و4 و5","a":"فريق منصة ملازمي","s":"https://malazemy.com/file/%D8%A3%D9%88%D8%B1%D8%A7%D9%82-%D8%B9%D9%85%D9%84-%D9%88%D8%AA%D8%A3%D8%B3%D9%8A%D8%B3-%D8%A7%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-%D9%85%D9%86%D9%87%D8%AC-connect-3-%D9%84%D9%84%D8%B5%D9%81-%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB-%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%A7%D9%84%D8%AA%D8%B1%D9%85-%D8%A7%D9%84%D8%A3%D9%88%D9%84-2027-pdf","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":4,"t":"English November Revision للصف الرابع الابتدائي (Connect 4): الوحدات 3 و4 و5","a":"فريق منصة ملازمي","s":"https://malazemy.com/file/%D9%85%D8%B0%D9%83%D8%B1%D8%A9-%D8%A7%D9%84%D8%AA%D8%AF%D8%B1%D9%8A%D8%A8%D8%A7%D8%AA-%D8%A7%D9%84%D9%85%D9%83%D8%AB%D9%81%D8%A9-%D9%81%D9%8A-%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A-connect-4-%D9%84%D8%AA%D9%84%D8%A7%D9%85%D9%8A%D8%B0-%D8%A7%D9%84%D8%B5%D9%81-%D8%A7%D9%84%D8%B1%D8%A7%D8%A8%D8%B9-%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%A7%D9%84%D8%AA%D8%B1%D9%85-%D8%A7%D9%84%D8%A3%D9%88%D9%84-2027-pdf","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":5,"t":"مراجعة نوفمبر إنجليزي خامسة ابتدائي Connect 5 (الوحدات 3-5) – Mr. Muharram","a":"Mr. Muharram","s":"https://malazemy.com/file/%D8%AE%D9%84%D8%A7%D8%B5%D8%A9-%D8%A7%D9%84%D9%82%D9%88%D8%A7%D8%B9%D8%AF-%D9%88%D8%A7%D9%84%D9%83%D9%84%D9%85%D8%A7%D8%AA-%D9%81%D9%8A-%D8%A7%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-%D9%83%D9%88%D9%86%D9%83%D8%AA-5-%D9%84%D8%AE%D8%A7%D9%85%D8%B3%D8%A9-%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%A7%D9%84%D9%81%D8%B5%D9%84-%D8%A7%D9%84%D8%AF%D8%B1%D8%A7%D8%B3%D9%8A-%D8%A7%D9%84%D8%A3%D9%88%D9%84-2027-pdf","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":6,"t":"مراجعة نوفمبر إنجليزي سادسة ابتدائي Connect 6: مفردات وقواعد وقطع – Mr. Muharram","a":"Mr. Muharram","s":"https://malazemy.com/file/%D8%AF%D9%84%D9%8A%D9%84-%D8%A7%D9%84%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-%D8%A7%D9%84%D8%B4%D8%A7%D9%85%D9%84%D8%A9-%D9%84%D9%85%D9%86%D9%87%D8%AC-connect-6-%D9%81%D9%8A-%D8%A7%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-%D9%84%D9%84%D8%B5%D9%81-%D8%A7%D9%84%D8%B3%D8%A7%D8%AF%D8%B3-%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%AA%D8%B1%D9%85-%D8%A3%D9%88%D9%84-2027-pdf","src":"ملازمي"},{"tr":["gov","private"],"sec":"prep","g":3,"t":"مراجعة نوفمبر إنجليزي تالتة إعدادي (Units 3-5) مع أسئلة القصة – Mr. Muharram","a":"Mr. Muharram","s":"https://malazemy.com/file/%D9%85%D9%84%D8%B2%D9%85%D8%A9-%D8%A7%D9%84%D8%AA%D9%81%D9%88%D9%82-%D9%84%D9%85%D8%B3%D8%AA%D8%B1-%D9%85%D8%AD%D8%B1%D9%85-%D8%B9%D9%84%D9%8A-%D9%81%D9%8A-%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A-%D8%A7%D9%84%D8%B4%D9%87%D8%A7%D8%AF%D8%A9-%D8%A7%D9%84%D8%A5%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A%D8%A9-units-3-4-%D8%A7%D9%84%D8%AA%D8%B1%D9%85-%D8%A7%D9%84%D8%A3%D9%88%D9%84-2027-pdf","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":6,"t":"Step Ahead English 6: تقييمات كتاب الوزارة سادسة ابتدائي ترم أول بالإجابات","a":"فريق منصة ملازمي","s":"https://malazemy.com/file/%D8%AD%D9%84-%D8%AA%D8%AF%D8%B1%D9%8A%D8%A8%D8%A7%D8%AA-%D9%88%D8%AA%D9%82%D9%8A%D9%8A%D9%85%D8%A7%D8%AA-%D9%83%D8%AA%D8%A7%D8%A8-step-ahead-%D9%84%D8%BA%D8%A9-%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-%D9%84%D9%84%D8%B5%D9%81-%D8%A7%D9%84%D8%B3%D8%A7%D8%AF%D8%B3-256","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":3,"t":"مراجعة أكتوبر إنجليزي تالتة ابتدائي Connect 3 – Mr. Muharram","a":"Mr. Muharram","s":"https://malazemy.com/file/%D8%A7%D9%84%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-%D8%A7%D9%84%D8%AA%D8%A3%D8%B3%D9%8A%D8%B3%D9%8A%D8%A9-%D8%A7%D9%84%D8%B4%D8%A7%D9%85%D9%84%D8%A9-%D9%81%D9%8A-%D8%A7%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-connect-%D9%84%D9%84%D9%85%D8%B1%D8%AD%D9%84%D8%A9-%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A%D8%A9-%D8%AA%D8%B1%D9%85-255","src":"ملازمي"},{"tr":["gov","private"],"sec":"prep","g":1,"t":"مراجعة أكتوبر إنجليزي أولى إعدادي (Prep 1) – Mr. Muharram","a":"Mr. Muharram","s":"https://malazemy.com/file/%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-%D9%84%D9%8A%D9%84%D8%A9-%D8%A7%D9%85%D8%AA%D8%AD%D8%A7%D9%86-%D8%A7%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-connect-%D9%84%D8%B4%D9%87%D8%B1-%D8%A3%D9%83%D8%AA%D9%88%D8%A8%D8%B1-%D9%84%D9%84%D8%B5%D9%81-%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB-254","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":2,"t":"Step Ahead English Prim 2: تقييمات تانية ابتدائي ترم أول بمفتاح الإجابات","a":"فريق منصة ملازمي","s":"https://malazemy.com/file/%D8%AD%D9%84-%D9%83%D8%AA%D8%A7%D8%A8-%D8%A7%D9%84%D8%AA%D9%82%D9%8A%D9%8A%D9%85%D8%A7%D8%AA-%D9%88%D8%A7%D9%84%D8%A3%D8%AF%D8%A7%D8%A1%D8%A7%D8%AA-%D9%81%D9%8A-%D8%A7%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-%D8%AA%D8%A7%D9%86%D9%8A%D8%A9-%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%AA%D8%B1%D9%85-230","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":6,"t":"مراجعة أكتوبر إنجليزي سادسة ابتدائي بالإجابات النموذجية – Mr Brain Academy","a":"Mr Brain Academy","s":"https://malazemy.com/file/%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-%D9%84%D9%8A%D9%84%D8%A9-%D8%A7%D9%84%D8%A7%D8%AE%D8%AA%D8%A8%D8%A7%D8%B1-%D9%85%D8%B3%D8%AA%D8%B1-%D8%A8%D8%B1%D9%8A%D9%86-%D9%84%D8%BA%D8%A9-%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-%D8%B3%D8%A7%D8%AF%D8%B3%D8%A9-%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%B4%D9%87%D8%B1-211","src":"ملازمي"},{"tr":["gov","private"],"sec":"prep","g":1,"t":"مراجعة أكتوبر إنجليزي أولى إعدادي بالإجابات والفقرات – Mr Brain Academy","a":"Mr Brain Academy","s":"https://malazemy.com/file/%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-%D9%85%D8%B3%D8%AA%D8%B1-%D8%A8%D8%B1%D9%8A%D9%86-%D9%81%D9%8A-%D8%A7%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-connect-%D8%A3%D9%88%D9%84%D9%89-%D8%A5%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A-%D8%AA%D8%B1%D9%85-210","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":4,"t":"Prim 4 October Revision إنجليزي رابعة ابتدائي في ورقتين – Mr. Saad Balam","a":"Mr. Saad Balam","s":"https://malazemy.com/file/%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-%D8%A7%D9%84%D9%82%D9%85%D8%A9-%D9%84%D8%B4%D9%87%D8%B1-%D8%A3%D9%83%D8%AA%D9%88%D8%A8%D8%B1-%D9%84%D8%BA%D8%A9-%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-%D8%B1%D8%A7%D8%A8%D8%B9%D8%A9-%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A-%D8%AA%D8%B1%D9%85-%D8%A3%D9%88%D9%84-179","src":"ملازمي"},{"tr":["gov","private"],"sec":"prep","g":3,"t":"Prep 3 Revision on Units 1-3 إنجليزي تالتة إعدادي مقرر أكتوبر","a":"فريق منصة ملازمي","s":"https://malazemy.com/file/%D8%A7%D9%84%D9%85%D8%B1%D8%A7%D8%AC%D8%B9%D8%A9-%D8%A7%D9%84%D9%85%D8%B1%D9%83%D8%B2%D8%A9-%D9%88%D8%A7%D9%84%D9%86%D9%87%D8%A7%D8%A6%D9%8A%D8%A9-%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A-%D8%AA%D8%A7%D9%84%D8%AA%D8%A9-%D8%A5%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A-%D9%85%D9%82%D8%B1%D8%B1-%D8%A3%D9%83%D8%AA%D9%88%D8%A8%D8%B1-2027-%D8%A8%D8%A7%D9%84%D8%A5%D8%AC%D8%A7%D8%A8%D8%A7%D8%AA-177","src":"ملازمي"},{"tr":["gov","private"],"sec":"primary","g":3,"t":"مذكرة Skills إنجليزي تالتة ابتدائي 2027: جرامر وبراجراف في 72 صفحة – Mr Ahmed Hafez","a":"Mr Ahmed Hafez","s":"https://malazemy.com/file/%D8%A3%D9%82%D9%88%D9%89-%D9%85%D8%B0%D9%83%D8%B1%D8%A9-%D8%AA%D8%A3%D8%B3%D9%8A%D8%B3-%D9%88%D9%82%D9%88%D8%A7%D8%B9%D8%AF-%D8%A7%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-%D9%88%D8%AA%D9%83%D9%88%D9%8A%D9%86-%D8%A7%D9%84%D8%AC%D9%85%D9%84-%D9%84%D8%AA%D9%84%D8%A7%D9%85%D9%8A%D8%B0-%D8%AA%D8%A7%D9%84%D8%AA%D8%A9-110","src":"ملازمي"},{"tr":["gov","private"],"sec":"prep","g":3,"t":"كتاب التقييمات إنجليزي تالتة إعدادي : Class Performance وWeekly Assessment (62 صفحة)","a":"فريق منصة ملازمي","s":"https://malazemy.com/file/%D9%83%D8%AA%D8%A7%D8%A8-%D8%A7%D9%84%D8%AA%D9%82%D9%8A%D9%8A%D9%85%D8%A7%D8%AA-%D9%88%D8%A7%D9%84%D9%85%D9%87%D8%A7%D9%85-%D8%A7%D9%84%D9%85%D8%AF%D8%B1%D8%B3%D9%8A%D8%A9-%D8%A7%D9%84%D8%B1%D8%B3%D9%85%D9%8A%D8%A9-%D9%84%D8%BA%D8%A9-%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-%D9%84%D9%84%D8%B5%D9%81-%D8%A7%D9%84%D8%AB%D8%A7%D9%84%D8%AB-%D8%A7%D9%84%D8%A5%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A-84","src":"ملازمي"},{"tr":["gov","private"],"sec":"prep","g":3,"t":"حل كتاب تقييمات الإنجليزي تالتة إعدادي بالبراجرافات الكاملة – Mr Ahmed Taha (66 صفحة)","a":"Mr Ahmed Taha (66 صفحة)","s":"https://malazemy.com/file/%D8%AD%D9%84-%D8%A3%D8%B3%D8%A6%D9%84%D8%A9-%D9%88%D8%AA%D9%82%D9%8A%D9%8A%D9%85%D8%A7%D8%AA-%D9%83%D8%AA%D8%A7%D8%A8-%D8%A7%D9%84%D9%84%D8%BA%D8%A9-%D8%A7%D9%84%D8%A5%D9%86%D8%AC%D9%84%D9%8A%D8%B2%D9%8A%D8%A9-connect-%D8%AA%D8%A7%D9%84%D8%AA%D8%A9-%D8%A5%D8%B9%D8%AF%D8%A7%D8%AF%D9%8A-%D8%AA%D8%B1%D9%85-83","src":"ملازمي"}];
const mySt = () => (!S.admin && S.profile && S.profile.role !== 'teacher' && ST[S.profile.schoolType]) ? S.profile.schoolType : null;
const stBar = () => { const m = mySt(); return m ? `<div class="card"><div class="mut">مدرستك</div><div class="chips">${Object.keys(ST).map(k => `<button class="${m === k ? 'on' : ''}" data-act="schooltype" data-v="${k}">${ST[k]}</button>`).join('')}</div></div>` : ''; };
const soon = (title, what) => `<h2>${title}</h2>` + stBar() + `<div class="card"><b>${what} لمدارس الانترناشيونال: قريباً</b><div class="mut">لسه بنجهز المحتوى ده.</div><button class="sec" data-act="sumall" style="margin-top:8px">شوف محتوى المنهج المصري</button></div>`;
const tk = a => /^غير مكتوب/.test(a) ? 'بدون اسم على الملف' : a.replace(/\s*\(.*$/, "");
function hostedCards(n) {
  const l = HOSTED.filter(x => x.sec === S.sm && x.g === n && (!mySt() || S.sumAll || x.tr.includes(mySt())) && (S.stch === 'all' || tk(x.a) === S.stch));
  if (!l.length) return '';
  return l.map(x => `<div class="card"><b>${esc(x.t)}</b><div class="mut" dir="auto">${x.a ? esc(x.a) + ' · ' : ''}${x.p} صفحة · ${x.m} MB${x.sourceNote ? `<br>${esc(x.sourceNote)}` : ''}</div>${mobilePdfLabel(x.u) ? `<p class="growth-format" data-pdf-format>${esc(mobilePdfLabel(x.u))}</p>` : ''}<div class="brow"><button class="booklink" data-act="openpdf" data-u="${esc(x.u)}" data-t="${esc(x.t)}">فتح الـ PDF جوا التطبيق</button>${starBtn('s:' + x.u, 's', x.t + (x.a ? ' (' + x.a + ')' : ''), x.u)}</div><a class="booklink" href="${esc(safeUrl(x.s) || '#')}" target="_blank" rel="noopener noreferrer">صفحة المصدر</a></div>`).join('');
}
function sharedCards(n) {
  const l = SHARED.filter(x => x.sec === S.sm && x.g === n && (!mySt() || S.sumAll || x.tr.includes(mySt())) && (S.stch === 'all' || tk(x.a) === S.stch));
  if (!l.length) return '';
  return l.map(x => `<div class="card"><b>${esc(x.t)}</b><div class="mut" dir="auto">${esc(x.a)} · رابط خارجي: ${esc(x.src)}</div><div class="brow"><a class="booklink" href="${esc(safeUrl(x.s) || '#')}" target="_blank" rel="noopener noreferrer">افتح من ${esc(x.src)} ↗</a>${starBtn('s:' + x.s, 's', x.t + ' (' + x.a + ')', x.s)}</div></div>`).join('');
}
async function vSums() {
  if(!HOSTED) HOSTED=[...(await import('./hosted-data.js')).HOSTED,...FOUNDATION_SUMMARIES];
  if (mySt() === 'international' && !S.sumAll) return soon('ملخصات ومراجعات', 'الملخصات');
  const st = Object.keys(SUMS_SLUG);
  const chips = st.map(k => `<button class="${S.sm === k ? 'on' : ''}" data-act="sumstage" data-v="${k}">${SEC[k]}</button>`).join('');
  const foundation = S.sm === 'foundation';
  const gm = foundation ? { g1: GR.foundation.kg, g2: GR.foundation.fp } : (GR[S.sm] || {});
  const pre = SUMS_SLUG[S.sm][0];
  const sgv = Object.keys(gm).includes(S.sgr) ? S.sgr : 'all';
  const tl = [...new Set([...HOSTED, ...SHARED].filter(x => x.sec === S.sm && (sgv === 'all' || 'g' + x.g === sgv)).map(x => tk(x.a)).filter(Boolean))];
  const fb = (k, title, cur, label, chs) => `<div class="fbox"><button type="button" class="fhead" data-act="fbox" data-v="${k}"><span>${title}</span><span class="mut">${esc(label)} ${S.fo[k] ? '▲' : '▼'}</span></button>${S.fo[k] ? `<div class="chips">${chs}</div>` : ''}</div>`;
  const cb = (act, cur, v, l) => `<button class="${cur === v ? 'on' : ''}" data-act="${act}" data-v="${esc(v)}">${esc(l)}</button>`;
  const sfilters = fb('sgr', 'الصفوف', sgv, sgv === 'all' ? 'الكل' : gm[sgv], cb('sgrade', sgv, 'all', 'كل الصفوف') + Object.keys(gm).map(k => cb('sgrade', sgv, k, gm[k])).join('')) +
    (tl.length ? fb('stch', 'المدرسين', S.stch, S.stch === 'all' ? 'الكل' : S.stch, cb('steacher', S.stch, 'all', 'كل المدرسين') + tl.map(t => cb('steacher', S.stch, t, t)).join('')) : '');
  const rows = Object.keys(gm).map((g, i) => {
    if (sgv !== 'all' && sgv !== g) return '';
    if (foundation) {
      const files = hostedCards(i + 1) + sharedCards(i + 1);
      return files ? `<section aria-label="${esc(gm[g])}"><h3>${esc(gm[g])}</h3>${files}</section>` : '';
    }
    return `<div class="card"><b>${gm[g]}</b><div class="mut">إنجليزي</div>${linkRow(SUMS_SRC + pre + (i + 1) + '/english', 'ملخصات الزتونة (مجانية، من غير تسجيل)', 's:' + SUMS_SRC + pre + (i + 1) + '/english', 's', 'ملخصات إنجليزي ' + gm[g])}</div>` + hostedCards(i + 1) + sharedCards(i + 1);
  }).join('');
  return `<h2>ملخصات ومراجعات</h2>${stBar()}<div class="mut">ملفات PDF مجانية من غير تعديل، وجنبها صفحة المصدر. اسم صاحب الملخص ظاهر لو متاح.</div>
    <div class="card"><b>المصدر الرسمي</b><div class="mut">وزارة التربية والتعليم: منصة التعليم الإلكتروني</div>${linkRow('https://moe.gov.eg/ar/elearningenterypage/', 'منصة التعليم الإلكتروني (الوزارة)', 's:https://moe.gov.eg/ar/elearningenterypage/', 's', 'منصة التعليم الإلكتروني (الوزارة)')}</div>
    <div class="chips">${chips}</div>` + sfilters + (rows || '<div class="mut">مفيش ملخصات مطابقة للفلاتر دي.</div>');
}
/* ---------- in-app PDF viewer (pdf.js) ---------- */
const PDF_PROXY = 'https://bitbybit-tutor-proxy.ofu-mansour.workers.dev/pdf?u=';
let pdfjsReady = null;
function loadPdfJs() {
  if (!pdfjsReady) pdfjsReady = new Promise((res, rej) => {
    const sc = document.createElement('script');
    sc.src = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js';
    sc.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'; res(); };
    sc.onerror = () => rej(new Error('مش قادر يحمّل قارئ الـ PDF'));
    document.head.appendChild(sc);
  });
  return pdfjsReady;
}
const pdfSrc = u => /^https:\/\/github\.com\//.test(u) ? PDF_PROXY + encodeURIComponent(u) : u;
async function openPdf(url, title) {
  const old = document.getElementById('pdfv'); if (old) old.remove();
  const ov = document.createElement('div');
  ov.id = 'pdfv';
  ov.innerHTML = `<div class="pvbar"><button class="pvx" id="pvx">✕</button><span class="pvt">${esc(title || 'PDF')}</span><a class="pvd" href="${esc(url)}" target="_blank" rel="noopener">تحميل</a></div><div class="pvbody"><div class="mut" style="padding:24px;text-align:center">بيحمل...</div></div>`;
  document.body.appendChild(ov);
  document.body.style.overflow = 'hidden';
  const close = () => { ov.remove(); document.body.style.overflow = ''; };
  ov.querySelector('#pvx').onclick = close;
  const body = ov.querySelector('.pvbody');
  try {
    await loadPdfJs();
    const doc = await window.pdfjsLib.getDocument({ url: pdfSrc(url), disableFontFace: true }).promise;
    if (!document.body.contains(ov)) return;
    body.innerHTML = '';
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    for (let pn = 1; pn <= doc.numPages; pn++) {
      const page = await doc.getPage(pn);
      const w = Math.max(body.clientWidth - 8, 200);
      const vp0 = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: (w / vp0.width) * dpr });
      const cv = document.createElement('canvas');
      cv.width = vp.width; cv.height = vp.height;
      cv.style.width = (vp.width / dpr) + 'px';
      cv.className = 'pvpage';
      body.appendChild(cv);
      await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
      if (!document.body.contains(ov)) return;
    }
  } catch (e) {
    console.error(e);
    if (body && document.body.contains(ov)) body.innerHTML = `<div class="mut" style="padding:24px;text-align:center">مش قادر يفتح الملف هنا.<br><br><a class="booklink" href="${esc(url)}" target="_blank" rel="noopener">افتحه في تاب جديد</a></div>`;
  }
}
{ const pvc = document.createElement('style'); pvc.textContent = '#pdfv{position:fixed;inset:0;z-index:99;background:#0b0f14;display:flex;flex-direction:column}#pdfv .pvbar{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#1a2129}#pdfv .pvt{flex:1;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-align:start}#pdfv .pvx,#pdfv .pvd{background:#2b3646;color:#eee;border:1px solid #3a4654;border-radius:8px;padding:6px 12px;text-decoration:none;cursor:pointer;font-size:14px}#pdfv .pvbody{flex:1;overflow:auto;padding:4px}#pdfv .pvpage{display:block;margin:6px auto;background:#fff;max-width:100%}button.booklink{font:inherit;cursor:pointer;text-align:start}'; document.head.appendChild(pvc); }

async function vSeries() {
  const sr = SERIES.find(x => x.id === (S.p && S.p.id));
  if (!sr) return `<h2>🎬 مسلسلات</h2>` + SERIES.map(x => `<div class="card click" data-act="series" data-id="${esc(x.id)}"><b>${esc(x.title)}</b><span class="tag">${x.episodes.filter(e => e.yt || e.mp4).length} حلقة</span><div class="mut">${esc(x.desc)}</div></div>`).join('') + `<button class="sec back-nav" data-act="nav" data-v="home" data-reset="1" style="margin-top:8px">رجوع للأقسام</button>`;
  return `<div class="card"><h2 style="margin-top:0">${esc(sr.title)}</h2><div class="body">${esc(sr.desc)}</div></div><h3>الحلقات</h3>` +
    sr.episodes.map(e => (e.mp4 || e.yt) ? `<div class="card"><b>الحلقة ${e.n}: ${esc(e.title)}</b><div class="vid">${e.mp4 ? `<video controls playsinline preload="metadata"${e.poster ? ` poster="${esc(e.poster)}"` : ''} src="${esc(e.mp4)}" style="position:absolute;inset:0;width:100%;height:100%;background:#000"></video>` : `<iframe src="https://www.youtube-nocookie.com/embed/${esc(e.yt)}" allowfullscreen loading="lazy"></iframe>`}</div>${e.cid ? `<button data-act="${e.openCourse ? 'course' : 'lesson'}" data-id="${esc(e.cid)}" data-lid="${esc(e.lid)}" style="margin:8px 0">${e.openCourse ? 'كورس الحلقة: شرح وكلمات واختبار' : 'صفحة الحلقة: كلمات وملاحظات واختبار'}</button><br>` : ''}${e.yt ? `<a href="https://youtu.be/${esc(e.yt)}" target="_blank" rel="noopener noreferrer" class="mut">افتح على يوتيوب</a>` : ''}</div>` : `<div class="card mut"><b>الحلقة ${e.n}: ${esc(e.title)}</b><div>قريباً${e.soon ? ' · ' + esc(e.soon) : ''}</div></div>`).join('') +
    `<button class="sec back-nav" data-act="nav" data-v="series" style="margin-top:8px">كل المسلسلات</button>`;
}

const dashboard = buildTeacherDashboard({ F, S, esc, go, say, render });
const sharing = makeSharing({ F, S, esc, go });
const VIEWS = { ...dashboard.views, offline: () => offline.shelf(), offlineLesson: () => offlineFor()?offline.page(S.p.id,S.p.lid,dlgHtml):'<div class="card mut">بنتأكد إن الدرس متاح لحسابك…</div>', shareteacher: sharing.profile, sharedcourse: () => vCourse(true), sharedlesson: () => vLesson(true), exam: async () => (await examModule()).examView(S,esc), games: async () => (await gamesModule()).vGames(S), game: async () => (await gamesModule()).vGame(S), series: vSeries, sums: vSums, books: vBooks, stats: vStats, cert: vCert, home: vHome, grades: vGrades, course: vCourse, lesson: vLesson, mine: vMine, teach: vTeach, editcourse: vEdit, editlesson: vEditLesson, admin: vAdmin };

let renderTicket = 0;
async function render() {
  const ticket = ++renderTicket;
  offline.release();
  const guardedUid = S.user?.uid;
  const renderingAdmin = S.view === 'admin' || S.view === 'teacherrequestreview';
  const adminUid = renderingAdmin ? auth.currentUser?.uid : null;
  let body;
  try {
    if (!S.user || S.view === 'auth') body = offlineFor()?'<section class="card" data-offline-guest><h2>إنت أوفلاين</h2><p>التطبيق فتح من غير نت. محتاج اتصال عشان تسجّل الدخول لأول مرة أو تفتح كورسات جديدة.</p><button type="button" data-act="retryOnline">جرّب تاني</button></section>':vAuth();
    else if (offlineFor() && homeRoot() && readHomeCopy(guardedUid)) body=offlineHome(readHomeCopy(guardedUid));
    else if (offlineFor() && S.view!=='offlineLesson' && S.view!=='lesson') body = await offline.shelf();
    else if (dashboard.teacherOnly(S.view) && !isTeacher()) body = '<div class="card">القسم ده للمدرسين بس.</div>';
    else if (renderingAdmin && !S.admin) body = '<div class="card">القسم ده للإدارة بس.</div>';
    else body = await VIEWS[S.view]();
  } catch (e) { if (ticket !== renderTicket || S.user?.uid !== guardedUid) return; console.error(e); S.msg = errText(e); S.good = false; body = ''; }
  if (!offlineFor() && S.admin && (!S.pendAt || Date.now() - S.pendAt > 60000)) { try { const pu = await colSnap(F.query(F.collection(db, 'users'), F.where('wantsTeacher', '==', true))); S.pend = pu.filter(u => u.role !== 'teacher').length; S.pendAt = Date.now(); } catch (e) { /* count unavailable */ } }
  if (ticket !== renderTicket || S.user?.uid !== guardedUid) return;
  if (renderingAdmin && auth.currentUser?.uid !== adminUid) return;
  const bk = (S.user && S.view !== 'auth' && S.view !== 'grades' && S.hist && S.hist.length) ? '<button class="sec back-nav" data-act="goback" style="width:100%;margin-bottom:8px">→ رجوع</button>' : '';
  $app.innerHTML = header() + bk + msgBox() + (offlineFor()?'':pendBanner()) + (S.user&&!S.cached&&!offlineFor()&&S.view==='home'&&!body.startsWith('<main class="bbb-home">')?offlineCard():'') + body + (offlineFor()&&S.user?'<nav><button data-act="nav" data-v="offline">دروسي أوفلاين</button><button data-act="logout">خروج</button></nav>':nav());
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
    const current=()=>!S.cached && S.view==='home' && S.section==='all' && !!S.profile && guardedUid===auth.currentUser?.uid && guardedUid===S.user?.uid && ticket===renderTicket;
    if(!current())return null;
    const snap=await F.getDocsFromServer(F.collection(db,'studentTeacherFollows',guardedUid,'teachers'));
    return current()?new Set(snap.docs.map(row=>row.id)):null;
  });
  window.scrollTo(0, 0);
  dashboard.onRendered();
}

/* ---------- actions ---------- */
const ACT = {
  ...dashboard.actions,
  ...sharing.actions,
  teacherRailOpen:d=>{if(/^[A-Za-z0-9_-]{1,128}$/.test(d.id)) go('shareteacher',{id:d.id});},
  goback: () => {if(S.view==='grades'&&history.state?.bbbGrade&&readGradeAddress()){history.back();return;}if(S.view==='grades'){S.section='all';S.hist=[];go('home',{},true);return;}goBack();},
  homeRetry: () => {if(navigator.onLine){linkStatus='restoring';void refreshCurrentLesson();}},
  offlineHomeShelf: () => {if(offlineFor()&&homeRoot())go('offline');},
  openGrades: d => {if(!offlineFor()&&stageKeys.includes(d.v))go('grades',{stage:d.v});},
  pickStageGrade: d => {
    if(offlineFor()||S.view!=='grades'||S.p.stage!==d.stage||!stageKeys.includes(d.stage)||!Object.hasOwn(GR[d.stage],d.v))return;
    S.section=d.stage;S.grade=d.v;S.filter='all';S.subject='all';S.teacher='all';S.fo={};S.q='';S.hist=[];
    go('home',{},true);
  },
  gact: async d => (await gamesModule()).gAct(d, { S, go, render, markStudyDay }),
  examstart: async () => { S.ex = (await examModule()).examNew(); render(); },
  exampick: async d => { (await examModule()).examPick(S.ex, Number(d.i)); render(); },
  examback: async () => { (await examModule()).examBack(S.ex); render(); },
  bookstage: d => { S.bk = d.v; render(); },
  sumstage: d => { S.sm = d.v; S.sgr = 'all'; S.stch = 'all'; render(); },
  sgrade: d => { S.sgr = d.v; S.stch = 'all'; render(); },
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
  openpdf: d => openPdf(d.u, d.t),
  series: d => go('series', { id: d.id }),
  retryOnline: () => { if(navigator.onLine) location.reload();else {say('لسه الاتصال مش متاح. جرّب تاني لما النت يرجع.');render();} },
  offlineOpen: d => {go('offlineLesson',{id:d.id,lid:d.lid});if(!offlineFor())return refreshCurrentLesson();},
  offlineDownload: async (d,el) => {if(offlineFor())return;el.disabled=true;const badge=el.parentElement?.querySelector('[data-offline-note]');if(badge)badge.textContent='جاري حفظ الفيديو على الجهاز…';const status=await offline.download(d.id,d.lid);if(!el.isConnected)return;if(badge)badge.textContent=status==='saved'?'الفيديو والشرح محفوظين للجهاز ده.':status==='full'?'مساحة الجهاز مش كفاية للفيديو. الشرح محفوظ.':'الفيديو ما اتحفظش. الشرح محفوظ.';if(status==='saved')el.remove();else el.disabled=false;},
  offlineDelete: async d => {await offline.erase(d.id,d.lid).catch(()=>{});await render();},
  nav: d => { if (d.reset) { S.section = 'all'; S.filter = 'all'; S.grade = 'all'; S.subject = 'all'; S.teacher = 'all'; S.fo = {}; S.q = ''; } S.hist = []; go(d.v, undefined, true); },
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
        await F.setDoc(ref, { name: cred.user.displayName || cred.user.email, email: cred.user.email, role: 'student', wantsTeacher });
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
    const ls = await lessonsOf(d.id); const l = ls.find(x => x.id === d.lid);
    const quiz = parseQuiz(l && l.quizText);
    const picks = quiz.map((_, qi) => { const r = document.querySelector(`input[name=q${qi}]:checked`); return r ? Number(r.value) : -1; });
    if (picks.includes(-1)) { say('جاوب على كل الأسئلة الأول'); return render(); }
    const score = quiz.filter((x, qi) => picks[qi] === x.a).length;
    const ref = F.doc(db, 'progress', eid(d.id));
    const pr = await F.getDoc(ref); const old = pr.exists() ? pr.data() : {};
    await F.setDoc(ref, { uid: S.user.uid, courseId: d.id, done: old.done || [], quizzes: { ...(old.quizzes || {}), [d.lid]: { score, total: quiz.length } } });
    await markStudyDay();
    S.quizRes = { lid: d.lid, picks, score }; render();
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
    if (!S.user || !S.profile || isTeacher() || S.profile.wantsTeacher) return;
    try {
      await F.updateDoc(F.doc(db, 'users', S.user.uid), { wantsTeacher: true });
      S.profile.wantsTeacher = true;
      say('طلبك اتبعت للإدارة. هيتفعل حسابك كمدرس بعد الموافقة.', true);
    } catch (e) { say(errText(e), false); }
    render();
  },
  tab: d => { S.authTab = d.v; S.msg = ''; render(); },
  teachersignup: () => { S.authTab = 'signup'; S.preT = true; S.msg = ''; render(); },
  schooltype: async d => {
    if (!ST[d.v] || !S.user) return;
    try {
      await F.updateDoc(F.doc(db, 'users', S.user.uid), { schoolType: d.v });
      S.profile.schoolType = d.v; S.stEdit = false; S.sumAll = false;
      say('اتحفظ: مدرسة ' + ST[d.v], true);
    } catch (e) { say(errText(e), false); }
    render();
  },
  sumall: () => { S.sumAll = true; render(); },
  stedit: () => { S.stEdit = !S.stEdit; render(); },
  grade: d => { S.grade = d.v; render(); },
  subject: d => { S.subject = d.v; render(); },
  teacher: d => { S.teacher = d.v; render(); },
  fbox: d => { S.fo[d.v] = !S.fo[d.v]; render(); },
  filter: d => { S.filter = d.v; render(); },
  section: d => { S.section = d.v; S.filter = 'all'; S.grade = 'all'; S.subject = 'all'; S.teacher = 'all'; S.fo = {}; S.q = ''; render(); },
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
  async approve(d) { await F.updateDoc(F.doc(db, 'users', d.id), { role: 'teacher' }); say('اتفعل كمدرس', true); render(); },
  async revoke(d) { await F.updateDoc(F.doc(db, 'users', d.id), { role: 'student' }); say('اتشال من المدرسين', true); render(); },
  async logout() { const uid=auth.currentUser?.uid; refreshSerial++; try { localStorage.removeItem('bbb_last_user'); } catch (e) {} clearHomeCopy(); await offline.clear(uid).catch(()=>{}); await F.signOut(auth); }
};

document.addEventListener('click', async e => {
  const el = e.target.closest('[data-act]');
  if (!el || !ACT[el.dataset.act]) return;
  try { await ACT[el.dataset.act](el.dataset, el); } catch (er) { console.error(er); say(errText(er)); render(); }
});

const FORMS = {
  ...dashboard.forms,
  async login(f) {
    await F.signInWithEmailAndPassword(auth, f.elements.email.value.trim(), f.elements.password.value);
  },
  async signup(f) {
    const name = f.elements.name.value.trim(), email = f.elements.email.value.trim();
    S.signingUp = true;
    try {
      const cred = await F.createUserWithEmailAndPassword(auth, email, f.elements.password.value);
      await F.updateProfile(cred.user, { displayName: name });
      S.user = cred.user;
      try { await F.setDoc(F.doc(db, 'settings', 'app'), { adminUid: cred.user.uid }); } catch (e) { /* admin already exists */ }
      await F.setDoc(F.doc(db, 'users', cred.user.uid), { name, email, role: 'student', wantsTeacher: f.elements.teacher.checked });
      { const stEl = f.querySelector('[name=stype]:checked'); if (stEl && ST[stEl.value]) await F.updateDoc(F.doc(db, 'users', cred.user.uid), { schoolType: stEl.value }); }
      await loadProfile();
      S.signingUp = false;
      say(f.elements.teacher.checked ? 'الحساب اتعمل. طلب المدرس مستني موافقة الإدارة.' : 'الحساب اتعمل', true);
      afterSignIn(); S.msg = 'الحساب اتعمل'; S.good = true; render();
    } finally { S.signingUp = false; }
  },
  async newcourse(f) {
    const stypes = [...f.querySelectorAll('[name=stypes]:checked')].map(x => x.value);
    const ref = await F.addDoc(F.collection(db, 'courses'), { title: f.elements.title.value.trim(), description: f.elements.description.value.trim(), level: f.elements.level.value, section: f.elements.section.value, grade: f.elements.grade.value, subject: 'english', teacherUid: S.user.uid, teacherName: S.profile.name, published: false, schoolTypes: stypes, createdAt: F.serverTimestamp() });
    go('editcourse', { id: ref.id });
  },
  async savecourse(f) {
    const stypes = [...f.querySelectorAll('[name=stypes]:checked')].map(x => x.value);
    await F.updateDoc(F.doc(db, 'courses', f.dataset.id), { title: f.elements.title.value.trim(), description: f.elements.description.value.trim(), level: f.elements.level.value, section: f.elements.section.value, grade: f.elements.grade.value, subject: f.elements.subject.value || 'english', published: f.elements.published.checked, schoolTypes: stypes });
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
    const data = { title: f.elements.title.value.trim(), body: f.elements.body.value, videoUrl: f.elements.videoUrl.value.trim(), order: Number(f.elements.order.value) || 1, quizText: f.elements.quizText.value.trim(), unit: Number(f.elements.unit.value) || 0, unitTitle: f.elements.unitTitle.value.trim(), dialogue: f.elements.dialogue.value.trim() };
    if (data.videoUrl && !safeUrl(data.videoUrl)) { say('لينك الفيديو لازم يبدأ بـ https'); return render(); }
    if (lid) await F.updateDoc(F.doc(db, 'courses', cid, 'lessons', lid), data);
    else await F.addDoc(F.collection(db, 'courses', cid, 'lessons'), data);
    say('اتحفظ', true); go('editcourse', { id: cid }); S.msg = 'اتحفظ'; S.good = true; render();
  }
};
document.addEventListener('submit', async e => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  const btn = f.querySelector('button[type=submit]'); if (btn) btn.disabled = true;
  try { await FORMS[f.dataset.form](f); } catch (er) { console.error(er); say(errText(er)); await render(); }
  if (btn) btn.disabled = false;
});

const CK = 'bbb_last_user';
S.sharePending = readShareAddress(location.href);
try { const c = JSON.parse(localStorage.getItem(CK) || 'null'); if (!offlineFor() && c && c.uid) { S.user = { uid: c.uid, email: c.email, displayName: c.name }; S.profile = c.profile || null; S.admin = !!c.admin; S.view = 'home'; S.cached = true; } } catch (e) {}
let splashDone = false, booted = false;
const hideSplash = () => { if (splashDone) return; splashDone = true; const sp = document.getElementById('splash'); if (!sp) return; sp.classList.add('hide'); setTimeout(() => sp.remove(), 220); };
setTimeout(() => { if (!booted && !S.cached) { S.view = 'auth'; render(); } hideSplash(); }, 12000);
F.onAuthStateChanged(auth, async u => {
  if (S.signingUp) { hideSplash(); return; }
  if (u) {
    if(S.user?.uid&&S.user.uid!==u.uid){clearHomeCopy();await offline.clear(S.user.uid).catch(()=>{});}
    const hadCache = S.cached, previousUid=S.user?.uid; S.user = u; S.cached = false;
    if(previousUid!==u.uid){S.profile=null;S.admin=false;}
    try {
      if(offlineFor()) { S.admin=false; S.profile=null; S.section='all'; S.view=!S.sharePending&&!readGradeAddress()&&readHomeCopy(u.uid)?'home':'offline'; S.p={}; await render(); booted=true;hideSplash();if(navigator.onLine)void refreshCurrentLesson();return; }
      await loadProfile();
      const target=useShareTarget(),stage=readGradeAddress();
      if (target) { S.view=target.view;S.p={id:target.id,lid:target.lid}; } else if(stage&&(S.view==='auth'||hadCache&&!booted)){S.view='grades';S.p={stage};} else if (S.view==='auth') S.view='home';
      try { localStorage.setItem(CK, JSON.stringify({ uid: u.uid, email: u.email, name: u.displayName, profile: S.profile, admin: S.admin })); } catch (e) {}
    } catch (e) { console.error(e); if (!hadCache) { S.msg = errText(e); S.good = false; } }
    const busy = !['shareteacher','sharedcourse','sharedlesson'].includes(S.view) && hadCache && booted && (window.scrollY > 5 || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || ''));
    if (!busy) await render();
  } else {
    try { localStorage.removeItem(CK); } catch (e) {}
    clearHomeCopy();
    if(S.user?.uid)await offline.clear(S.user.uid).catch(()=>{});
    S.user = null; S.cached = false; S.profile = null; S.admin = false; S.view = 'auth'; S.hist = []; S.p = {};
    if (!S.sharePending) S.sharePending = readShareAddress(location.href);
    await render();
  }
  booted = true;
  hideSplash();
});
if (S.cached) { $app.innerHTML = (S.sharePending ? '' : header()+nav()) + '<div class="mut" style="padding:20px;text-align:center">جاري التحميل...</div>'; hideSplash(); if (!S.sharePending&&!readGradeAddress()) render(); }

document.addEventListener('input', e => {
  if (e.target.id !== 'q') return;
  S.q = e.target.value;
  const t = S.q.trim().toLowerCase();
  document.querySelectorAll('#clist .card').forEach(c => { c.style.display = !t || c.dataset.text.includes(t) ? '' : 'none'; });
});
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); S.installPrompt = e; if (S.user) render(); });
window.addEventListener('appinstalled', () => { S.installPrompt = null; if (S.user) render(); });
document.addEventListener('change', e => {
  dashboard.onChange(e);
  if (e.target.name !== 'section') return;
  const g = e.target.form && e.target.form.elements.grade; if (g) g.innerHTML = grOpts(e.target.value, '');
});
{ const st = document.createElement('style'); st.textContent = '.grp{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:4px 12px;margin:10px 0}.grp>summary{cursor:pointer;font-weight:700;padding:10px 0}.grp .card{margin:8px 0}'; document.head.appendChild(st); }



{ const st2 = document.createElement('style'); st2.textContent = '.fbox{background:var(--card);border:1px solid var(--line);border-radius:12px;margin:8px 0;padding:2px 10px}.fhead{display:flex;justify-content:space-between;align-items:center;width:100%;background:none;border:0;color:inherit;font:inherit;font-weight:700;padding:10px 0;cursor:pointer}.fbox .chips{padding-bottom:8px}'; document.head.appendChild(st2); }

{ const st3 = document.createElement('style'); st3.textContent = '.booklink{display:block;margin-top:8px;padding:10px 12px;border:1px solid var(--line);border-radius:10px;color:inherit;text-decoration:none;background:rgba(255,255,255,.04)}nav{overflow-x:auto}.brow{display:flex;gap:8px;align-items:stretch}.brow .booklink{flex:1;margin-top:8px}.star{margin-top:8px;padding:6px 10px;font-size:13px;background:transparent;border:1px solid var(--line);border-radius:10px;color:inherit;white-space:nowrap}.star.on{color:#fbbf24;border-color:#fbbf24}nav button{padding-left:5px;padding-right:5px;font-size:13px;white-space:nowrap;flex:0 0 auto}'; document.head.appendChild(st3); }
