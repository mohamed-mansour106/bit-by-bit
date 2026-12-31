// Teacher dashboard. Production data is handled by the app's existing Firebase connection.
import {shortcuts} from './teacher-popups.js?v=essay-1';
const TEACHER = new Set(['teach','stats','teachernewcourse','teachersaved','editcourse','editlesson','teacherlesson','teacherquiz','teacherfollowers','teacherlive']);
const ZONES = { 'Africa/Cairo': 'مصر (القاهرة)', 'Asia/Dubai': 'الإمارات (دبي)' };
const SERVICES = { ad: 'طلب إعلان', design: 'تصميم', books: 'تظبيط كتب وملخصات' };
const STATUS = { pending: 'بانتظار مراجعة الإدارة', approved: 'اتوافق على الطلب مبدئيًا', declined: 'الطلب ما اتوافقش عليه', reviewed: 'الإدارة راجعت الطلب' };
const own = (obj, key) => Object.hasOwn(obj, key);
const trim = v => String(v ?? '').trim();
const noContact = value => { const s = trim(value); return s && !/[@0-9٠-٩۰-۹]/u.test(s) ? s : ''; };
export const safeStudentName = value => noContact(value) || 'طالب';
function zoneParts(ms, zone) {
  const dtf = new Intl.DateTimeFormat('en-GB', { timeZone: zone, year: 'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', hourCycle:'h23' });
  const p = Object.fromEntries(dtf.formatToParts(ms).map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
// Find the unique instant for a wall time; an overnight DST jump can make a time invalid or ambiguous.
export function wallTime(date, time, zone) {
  if (!own(ZONES, zone) || !/^\d{4}-\d\d-\d\d$/.test(date) || !/^\d\d:\d\d$/.test(time)) return null;
  const stamp = `${date}T${time}`, raw = Date.parse(stamp + ':00Z');
  if (!Number.isFinite(raw)) return null;
  const offsets = new Set([-864e5,0,864e5].map(d => Date.parse(zoneParts(raw + d, zone) + ':00Z') - (raw + d)));
  const matches = [...offsets].map(o => raw-o).filter(ms => zoneParts(ms, zone) === stamp);
  return matches.length === 1 ? matches[0] : null;
}
function legacyRows(text) {
  if (!trim(text)) return [];
  const rows = trim(text).split(/\n\s*\n/).map(x => x.split('\n').map(trim).filter(Boolean));
  const isEssay = x => /^\[essay\]/i.test(x[0] || '');
  if (rows.length > 10 || rows.some(x => isEssay(x)
    ? !trim(x[0].replace(/^\[essay\]\s*/i, ''))
    : (x.length < 3 || x.slice(1).filter(o => o.startsWith('*')).length !== 1 || x.slice(1).some(o => !trim(o.replace(/^\*\s*/, '')) || (o.startsWith('*') && /^\*/.test(o.replace(/^\*\s*/,''))))))) return null;
  const isWhy = y => /^(why\s*:|الشرح\s*:|>)/i.test(y);
  const expl = x => x.filter(isWhy).map(y => y.replace(/^(why\s*:|الشرح\s*:|>)\s?/i, '')).join(' ').trim();
  const body = x => x.filter(y => !isWhy(y));
  return rows.map(x => isEssay(x)
    ? {essay: true, q: body(x)[0].replace(/^\[essay\]\s*/i, ''), model: body(x).slice(1).join(' ').replace(/^model:\s*/i, ''), explain: expl(x)}
    : (([q,...options]) => ({q, a:options.findIndex(y => y.startsWith('*')), opts:options.map(o => o.replace(/^\*\s*/,'')), explain: expl(x)}))(body(x)));
}
export function buildTeacherDashboard({F,S,esc,go,say,render}) {
  const { auth,db } = F;
  const liveSession = uid => !!uid && !S.cached && uid === S.user?.uid && uid === auth.currentUser?.uid;
  const doc = (...p) => F.doc(db,...p), col = (...p) => F.collection(db,...p);
  const get = ref => F.getDocFromServer(ref);
  const list = async q => (await F.getDocsFromServer(q)).docs.map(d => ({ ...d.data(), id:d.id }));
  const mine = uid => list(F.query(col('courses'), F.where('teacherUid','==',uid)));
  const setting = (sid,tid) => doc('studentTeacherFollows',sid,'teachers',tid);
  const row = (tid,rid) => doc('teacherFollowers',tid,'entries',rid);
  const nav = (v,label,cls='sec') => `<button type="button" class="${cls}" data-act="nav" data-v="${v}">${label}</button>`;
  const authorized = '<div class="card mut">سجّل دخولك وأنت متصل بالنت لفتح الصفحة دي.</div>';
  const option = (id,label,current) => `<option value="${esc(id)}" ${id === current ? 'selected' : ''}>${esc(label)}</option>`;
  const coursePicker = (cs,id,name='course') => `<label>الكورس<select name="${name}" required><option value="">اختار الكورس</option>${cs.map(c => option(c.id,c.title,id)).join('')}</select></label>`;
  const byNewest = (a,b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0);
  const personSession = () => S.user?.uid;
  const requestRows = (bucket,uid) => list(uid ? F.query(col(bucket), F.where('teacherUid','==',uid)) : col(bucket)).then(rows => rows.sort(byNewest));
  const text = (f,n) => trim(f.elements[n]?.value);
  const getTeacherPage = async view => { const uid=personSession(); if (!liveSession(uid) || S.profile?.role !== 'teacher') return false; const prof=await get(doc('users',uid)); return liveSession(uid) && S.view===view && prof.data()?.role==='teacher' && uid; };
  const getStudent = async () => { const uid=personSession(); if (!liveSession(uid) || S.profile?.role !== 'student') return false; const p=await get(doc('users',uid)); return liveSession(uid) && p.data()?.role === 'student' && uid; };
  const getSelf = () => { const uid = personSession(); return liveSession(uid) && uid; };
  const getAdmin = async () => { const uid=personSession(); if (!liveSession(uid) || !S.admin) return false; const con=await get(doc('settings','app')); return liveSession(uid) && con.data()?.adminUid === uid && uid; };
  const heading = (title, back='teach', label='رجوع للوحة المدرس') => `<div class="dash-heading dash-page-heading"><h2>${title}</h2>${nav(back,label,'sec sm back-nav')}</div>`;
  const statusChip = status => `<span class="tag">${esc(STATUS[status] || '')}</span>`;
  function dateLabel(t,z) { return t?.toDate && own(ZONES,z) ? new Intl.DateTimeFormat('ar-EG',{timeZone:z,weekday:'long',day:'numeric',month:'long',year:'numeric',hour:'numeric',minute:'2-digit'}).format(t.toDate()) : ''; }
  function formatLive(r) { return `<bdi dir="auto"><b>${esc(r.courseTitle)}</b></bdi> ${statusChip(r.status)}<div class="mut">${esc(dateLabel(r.startAt,r.zone))} · ${esc(ZONES[r.zone])} · ${esc(r.duration)} دقيقة</div><div class="body dash-wrap">${esc(r.goals)}</div>`; }

  function quizQuestion({q='',a=-1,opts=['','','',''],essay=false,model='',explain=''}={}) {
    const key = crypto.randomUUID();
    if (essay) return `<fieldset class="dash-question" data-type="essay"><legend>سؤال مقالي</legend><textarea name="prompt" aria-label="نص السؤال" dir="auto" rows="2" maxlength="400" required placeholder="اكتب السؤال">${esc(q)}</textarea><p class="mut dash-quiz-tip">الطالب يكتب إجابته والتصحيح آلي. الإجابة النموذجية اختيارية وبتساعد التصحيح.</p><textarea name="model" aria-label="الإجابة النموذجية" dir="auto" rows="3" maxlength="800" placeholder="الإجابة النموذجية (اختياري)">${esc(model)}</textarea><label class="dash-answer" style="display:block"><span class="mut">شرح الإجابة (اختياري)</span><input name="explain" dir="auto" maxlength="300" value="${esc(explain)}" placeholder="اشرح للطالب إزاي يحسّن إجابته"></label><button type="button" class="del sm" data-act="quizRemoveQuestion">حذف السؤال</button></fieldset>`;
    return `<fieldset class="dash-question"><legend>سؤال</legend><textarea name="prompt" aria-label="نص السؤال" dir="auto" rows="2" maxlength="400" required placeholder="اكتب السؤال">${esc(q)}</textarea><p class="mut dash-quiz-tip">علّم على الإجابة الصح.</p>${opts.map((o,i) => `<label class="dash-answer"><input type="radio" name="correct-${key}" value="${i}" aria-label="اختيار ${i+1} هو الإجابة الصح" required ${a===i?'checked':''}><input name="answer" dir="auto" aria-label="نص الاختيار ${i+1}" maxlength="250" required value="${esc(o)}"></label>`).join('')}<label class="dash-answer" style="display:block"><span class="mut">شرح الإجابة (اختياري) — بيظهر للطالب بعد ما يجاوب</span><input name="explain" dir="auto" maxlength="300" value="${esc(explain)}" placeholder="اشرح ليه الإجابة دي صح"></label><button type="button" class="sec sm" data-act="quizAddChoice">+ اختيار</button> <button type="button" class="sec sm" data-act="quizRemoveChoice">حذف آخر اختيار</button> <button type="button" class="del sm" data-act="quizRemoveQuestion">حذف السؤال</button></fieldset>`;
  }
  let openQuiz;
  let activeDialog;
  let shownFollow;
  const error = msg => { throw new Error(msg); };
  const rememberQuiz = v=>{openQuiz=v;};
  const views={
    teacherlesson:()=>import('./learning-teacherlesson.js?v=1').then(m=>m.view({getTeacherPage,authorized,mine,heading,coursePicker,nav})),
    teacherquiz:()=>import('./learning-teacherquiz.js?v=essay-1').then(m=>m.view({S,getTeacherPage,authorized,mine,list,col,liveSession,legacyRows,rememberQuiz,heading,coursePicker,option,quizQuestion,formNote,esc})),
    teacherfollowers:()=>import('./learning-teacherfollowers.js?v=1').then(m=>m.view({getTeacherPage,authorized,list,col,noContact,heading,esc})),
    studentfollows:()=>import('./learning-studentfollows.js?v=2').then(m=>m.view({getSelf,authorized,list,col,get,doc,esc})),
    teacherlive:()=>import('./learning-teacherlive.js?v=1').then(m=>m.view({getTeacherPage,authorized,mine,requestRows,heading,coursePicker,ZONES,option,formNote,formatLive})),
    teacherrequestreview:()=>import('./learning-teacherrequestreview.js?v=1').then(m=>m.view({getAdmin,authorized,requestRows,liveSession,get,doc,noContact,esc,heading,formatLive,SERVICES,statusChip}))
  };
  function followControl(course) {
    const uid=S.user?.uid;
    if (!liveSession(uid) || S.profile?.role!=='student' || course.published!==true || !course.teacherUid || course.teacherUid===uid) return '';
    return `<button type="button" class="sec" data-act="followOpen" data-id="${esc(course.id)}" data-follow-teacher="${esc(course.teacherUid)}" data-follow-state="unknown">إدارة المتابعة</button>`;
  }
  const directoryFollowControl=tid=>{
    const uid=personSession();if(!liveSession(uid)||S.profile?.role!=='student'||uid===tid)return '';
    return `<div class="card"><button type="button" class="sec" data-act="followDirectoryOpen" data-id="${esc(tid)}" data-follow-teacher="${esc(tid)}">إدارة المتابعة</button></div>`;
  };
  async function hydrateFollow(el) {
    if (!el) return;
    const uid=S.user?.uid, cid=el.dataset.id, tid=el.dataset.followTeacher;
    const current=()=>el.isConnected&&liveSession(uid)&&S.p.id===cid&&(['course','sharedcourse'].includes(S.view)||S.view==='shareteacher'&&cid===tid);
    const put=following=>{if(current()){el.dataset.followState=following?'following':'not-following';el.textContent=following?'✓ بتتابع المدرس':'متابعة المدرس';}};
    if (!current()) return;
    if (confirmedFollow?.uid===uid && confirmedFollow.tid===tid) put(confirmedFollow.following);
    try { put((await get(setting(uid,tid))).exists()); } catch (_) { /* Keep the neutral label unless a write just confirmed the state. */ }
  }
  const manageLink = () => S.profile ? `<div class="card">${nav('studentfollows','المدرسون اللي بتتابعهم')}</div>` : '';
  const adminLink = () => nav('teacherrequestreview','طلبات اللايف وخدمات المدرسين','ok');
  const dashboardTop = () => `<h2>لوحة المدرس</h2><div class="dash-shortcuts">${Object.entries(shortcuts).map(([k,[label]])=>`<button type="button" class="${k==='teachernewcourse'?'':'sec'}" data-act="${k==='services'?'teacherServices':'teacherPopup'}" data-key="${k}" aria-haspopup="dialog">${label}</button>`).join('')}</div>`;
  function dialog(title,body) {
    activeDialog?.remove();
    const d=document.createElement('dialog'); d.className='dash-dialog'; d.setAttribute('aria-label',title);
    d.innerHTML=`<div class="dash-heading"><h2>${title}</h2><button type="button" class="sec sm" data-act="teacherCloseDialog">قفل</button></div>${body}`;
    document.getElementById('app').append(d); activeDialog=d;
    d.addEventListener('close',()=>d.remove(),{once:true}); d.showModal();
  }
  let confirmedFollow;
  async function changeFollow(tid,cid,wants,mode) {
    const uid=mode==='save' ? await getStudent() : getSelf(); if (!uid) error('سجّل دخولك الأول.');
    const mineRef=setting(uid,tid), existing=(await get(mineRef)).data();
    if (!liveSession(uid)) error('سجّل دخولك تاني.');
    if (mode==='remove') {
      if (!existing) return;
      const batch=F.writeBatch(db); batch.delete(mineRef); batch.delete(row(tid,existing.rowId)); await batch.commit(); confirmedFollow={uid,tid,following:false}; return;
    }
    if (!existing && mode==='hide') return;
    const profile=(await get(doc('users',uid))).data();
    const name=noContact(profile?.name);
    if (wants && (!name || name.length>60 || name!==profile?.name || name===profile?.email)) error('الاسم الظاهر مش متاح للمشاركة. تقدر تتابع من غير اسم.');
    if (!liveSession(uid)) error('سجّل دخولك تاني.');
    const r=existing ? row(tid,existing.rowId) : F.doc(col('teacherFollowers',tid,'entries'));
    const batch=F.writeBatch(db);
    if (existing) batch.update(mineRef,{shareName:wants});
    else batch.set(mineRef,{rowId:r.id,courseId:cid,shareName:wants});
    batch.set(r,{displayName:wants?name:''}); await batch.commit(); confirmedFollow={uid,tid,following:true};
  }
  const note = (f,msg) => { const el=f.querySelector('.dash-form-note'); if(el) { el.textContent=msg; el.hidden=false; } };
  const keepForm = fn => async f => { try { await fn(f); } catch(e) { note(f,e.code ? 'التغيير ما اتحفظش. اتأكد من الاتصال والصلاحية وجرب تاني.' : e.message); } };
  const formNote = '<p class="dash-note dash-form-note" role="alert" hidden></p>';
  async function openFollowDialog(uid,tid,cid,current){
      const [cfg,profile]=await Promise.all([get(setting(uid,tid)),get(doc('users',uid))]);
      if(!liveSession(uid)||!current())return;
      const saved=cfg.data(), p=profile.data();
      const nm=noContact(p?.name), canShare=nm && nm.length<=60 && nm===p?.name && nm!==p?.email;
      shownFollow={uid,cid,tid,current};
      dialog('متابعة المدرس',`<p>ممكن تتابع المدرس من غير ما تشارك اسمك. المتابعة مش اشتراك في الكورس.</p><form data-form="followSave"><label class="chk"><input type="checkbox" name="share" ${saved?.shareName && canShare?'checked':''} ${canShare?'':'disabled'}> شارك اسمي الظاهر مع المدرس ده</label>${canShare ? `<p class="mut">لو اخترت المشاركة، المدرس هيشوف: <bdi dir="auto">${esc(nm)}</bdi></p>` : '<p class="mut">الاسم الظاهر لحسابك مش متاح للمشاركة. تقدر تتابع من غير اسم.</p>'}${formNote}<div class="row"><button type="submit">${saved?'حفظ الاختيار':'متابعة'}</button>${saved?`<button type="button" class="del" data-act="followRemove" data-id="${esc(tid)}">إلغاء المتابعة</button>`:''}</div></form>`);
  }
  const actions = {
    teacherCloseDialog() { activeDialog?.close(); },
    async followOpen(d) {
      const uid=await getStudent();if(!uid)return;
      const p=S.p,current=()=>S.p===p&&['course','sharedcourse'].includes(S.view)&&p.id===d.id;
      if(!current())return;
      const course=(await get(doc('courses',d.id))).data();
      if(!course?.published||!course.teacherUid||course.teacherUid===uid||!current())return;
      await openFollowDialog(uid,course.teacherUid,d.id,current);
    },
    async followDirectoryOpen(d){
      const uid=await getStudent(),p=S.p;
      const current=()=>S.view==='shareteacher'&&S.p===p&&p.id===d.id;
      if(!uid||uid===d.id||!current())return;
      const confirmed=await get(doc('bbbTeacherDirectory',d.id));
      if(confirmed.exists()&&current())await openFollowDialog(uid,d.id,'',current);
    },
    async followManage(d) { await changeFollow(d.id,'',false,'hide'); say('اسمك بقى مخفي عن المدرس.',true); render(); },
    async followRemove(d,el) { el.disabled=true; try { await changeFollow(d.id,'',false,'remove'); activeDialog?.close(); say('ألغيت متابعة المدرس.',true); render(); } finally { el.disabled=false; } },
    async teacherServices() {
      const uid=await getTeacherPage('teach'); if(!uid) return;
      const rs=await requestRows('teacherServiceRequests',uid); if(!liveSession(uid) || S.view!=='teach') return;
      dialog('خدمات المدرسين',`<p class="mut">اختار الخدمة وابعت طلب للإدارة. مفيش إعلان أو دفع تلقائي.</p><form data-form="teacherServiceSave"><fieldset class="dash-question"><legend>الخدمة</legend>${Object.entries(SERVICES).map(([k,v])=>`<label class="chk dash-service"><input type="radio" name="service" value="${k}" required> ${v}</label>`).join('')}</fieldset><label>تفاصيل الطلب<textarea name="details" maxlength="600" required placeholder="اكتب المطلوب من غير بيانات شخصية"></textarea></label>${formNote}<button type="submit">ابعت طلب للإدارة</button></form><h3>طلبات الخدمات</h3>${rs.map(r=>`<div class="dash-line"><b>${esc(SERVICES[r.category])}</b> ${statusChip(r.status)}<div class="body dash-wrap">${esc(r.details)}</div></div>`).join('') || '<p class="mut">لسه مفيش طلبات خدمات.</p>'}`);
    },
    async teacherReview(d,el) {
      const uid=await getAdmin(); if(!uid || S.view!=='teacherrequestreview' || !['approved','declined','reviewed'].includes(d.status)) return;
      el.disabled=true;
      try { await F.updateDoc(doc(d.status==='reviewed'?'teacherServiceRequests':'teacherLiveRequests',d.id),{status:d.status,reviewedAt:F.serverTimestamp()}); say('اتحفظت المراجعة.',true); render(); } finally { el.disabled=false; }
    },
    quizAddQuestion(d,el) { const qs=el.form.querySelector('.dash-questions'); if(qs.children.length<10) qs.insertAdjacentHTML('beforeend',quizQuestion()); else note(el.form,'الحد الأقصى ١٠ أسئلة.'); },
    quizAddEssay(d,el) { const qs=el.form.querySelector('.dash-questions'); if(qs.children.length<10) qs.insertAdjacentHTML('beforeend',quizQuestion({essay:true})); else note(el.form,'الحد الأقصى ١٠ أسئلة.'); },
    quizRemoveQuestion(d,el) { if(el.form.querySelectorAll('fieldset').length>1) el.closest('fieldset').remove(); else note(el.form,'لازم يفضل فيه سؤال واحد على الأقل.'); },
    quizAddChoice(d,el) { const fs=el.closest('fieldset'), group=fs.querySelector('input[type=radio]').name, i=fs.querySelectorAll('.dash-answer').length; if(i<30) el.insertAdjacentHTML('beforebegin',`<label class="dash-answer"><input type="radio" name="${group}" value="${i}" aria-label="اختيار ${i+1} هو الإجابة الصح" required><input name="answer" dir="auto" aria-label="نص الاختيار ${i+1}" maxlength="250" required></label>`); },
    quizRemoveChoice(d,el) { const opts=el.closest('fieldset').querySelectorAll('.dash-answer'); if(opts.length>2) opts[opts.length-1].remove(); }
  };
  const forms = {
    async teacherLessonPick(f) { const uid=await getTeacherPage('teacherlesson'); if(!uid) return; if((await mine(uid)).some(c=>c.id===text(f,'course'))) go('editcourse',{id:text(f,'course'),newLesson:true}); },
    teacherQuizSave:keepForm(async f => {
      const q=openQuiz;
      const uid=await getTeacherPage('teacherquiz'); if(!q || !uid || uid!==q.uid || q!==openQuiz || !f.isConnected) return;
      const result=[...f.querySelectorAll('fieldset')].map(fs=>{
        const prompt=trim(fs.querySelector('[name=prompt]').value);
        const explain=trim((fs.querySelector('[name=explain]')||{}).value||'').replace(/\s*\n+\s*/g,' ');
        const exLine=explain?'\nwhy: '+explain:'';
        if(fs.dataset.type==='essay'){
          const model=trim((fs.querySelector('[name=model]')||{}).value||'').replace(/\s*\n+\s*/g,' ');
          if(!prompt || /[\r\n]/.test(prompt)) error('اكتب نص السؤال المقالي في سطر واحد.');
          return '[essay] '+prompt+(model?'\nmodel: '+model:'')+exLine;
        }
        const inputs=[...fs.querySelectorAll('[name=answer]')].map(x=>trim(x.value)), correct=fs.querySelector('[type=radio]:checked');
        if(!prompt || /[\r\n]/.test(prompt) || inputs.length<2 || inputs.some(x=>!x || x.startsWith('*')) || !correct) error('اكتب السؤال وكل الاختيارات، واختار إجابة واحدة. ما تبدأش الاختيار بنجمة.');
        return [prompt,...inputs.map((v,i)=>i===Number(correct.value)?'*'+v:v)].join('\n')+exLine;
      }).join('\n\n');
      if(!result || result.length>8000) error('الاختبار لازم يبقى أقل من أو يساوي ٨٠٠٠ حرف.');
      await F.runTransaction(db,async tx=>{
        if(!liveSession(uid)) error('سجّل دخولك تاني.');
        const l=doc('courses',q.cid,'lessons',q.lid), old=await tx.get(l);
        if(!old.exists() || String(old.data().quizText||'')!==q.original) error('الاختبار اتعدّل من مكان تاني. انسخ تعديلاتك وافتح الدرس من جديد.');
        tx.update(l,{quizText:result});
      });
      if(liveSession(uid) && f.isConnected) { say('الاختبار اتحفظ على الدرس.',true); render(); }
    }),
    followSave:keepForm(async f=>{
      const cfg=shownFollow;
      if(!cfg||cfg.uid!==personSession()||!cfg.current()||!f.isConnected)return;
      await changeFollow(cfg.tid,cfg.cid,f.elements.share.checked,'save');
      if(f.isConnected) { activeDialog?.close(); say('اتحفظت المتابعة واختيار مشاركة الاسم.',true); render(); }
    }),
    teacherLiveSave:keepForm(async f=>{
      const uid=await getTeacherPage('teacherlive'); if(!uid || !f.isConnected) return;
      const courseId=text(f,'course');
      if(!courseId) error('اختار الكورس.');
      const course=(await get(doc('courses',courseId))).data();
      const zone=text(f,'zone'), ms=wallTime(text(f,'date'),text(f,'time'),zone), duration=Number(text(f,'duration')), goals=text(f,'goals');
      if(ms===null || ms<=Date.now()) error('اختار تاريخ ووقت واضحين في المستقبل بالتوقيت اللي حددته.');
      if(!course?.published || course.teacherUid!==uid || !goals || goals.length>600 || ![30,45,60,90].includes(duration)) error('اختار كورس منشور واكتب أهداف اللقاء.');
      if(!liveSession(uid) || !f.isConnected) return;
      await F.addDoc(col('teacherLiveRequests'),{teacherUid:uid,courseId,courseTitle:course.title,startAt:new Date(ms),zone,duration,goals,status:'pending',createdAt:F.serverTimestamp()});
      if(f.isConnected) { say('الطلب اتبعت، وبانتظار مراجعة الإدارة. مفيش حجز لسه.',true); render(); }
    }),
    teacherServiceSave:keepForm(async f=>{
      const uid=await getTeacherPage('teach'); if(!uid || !f.isConnected) return;
      const service=text(f,'service'), details=text(f,'details');
      if(!own(SERVICES,service) || !details || details.length>600) error('اختار الخدمة واكتب تفاصيل الطلب.');
      await F.addDoc(col('teacherServiceRequests'),{teacherUid:uid,category:service,details,status:'pending',createdAt:F.serverTimestamp()});
      if(f.isConnected) { f.reset(); note(f,'الطلب اتبعت للإدارة. تقدر تقفل وتفتح الشاشة عشان تشوف حالة الطلب.'); }
    })
  };
  // Keep validation errors inside the editor so unsaved questions stay on screen.
  function onChange(e) {
    const name=e.target.name, value=e.target.value;
    if(name==='quizCourse') go('teacherquiz',{course:value},true);
    if(name==='quizLesson') go('teacherquiz',{course:e.target.form.elements.quizCourse.value,lesson:value},true);
    if(name==='statsCourse') go('stats',{course:value},true);
  }
  function onRendered() {
    void hydrateFollow(document.querySelector('[data-follow-teacher]'));
  }
  return {views,actions,forms,quizQuestion,adminLink,manageLink,followControl,directoryFollowControl,dashboardTop,onChange,onRendered,teacherOnly:v=>TEACHER.has(v),formNote};
}
