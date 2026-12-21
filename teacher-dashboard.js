// Teacher dashboard. Production data is handled by the app's existing Firebase connection.
const TEACHER = new Set(['teach','stats','editcourse','editlesson','teacherlesson','teacherquiz','teacherfollowers','teacherlive']);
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
  if (rows.length > 10 || rows.some(x => x.length < 3 || x.slice(1).filter(o => o.startsWith('*')).length !== 1 || x.slice(1).some(o => !trim(o.replace(/^\*\s*/, '')) || (o.startsWith('*') && /^\*/.test(o.replace(/^\*\s*/,'')))))) return null;
  return rows.map(([q,...options]) => ({q, a:options.findIndex(x => x.startsWith('*')), opts:options.map(o => o.replace(/^\*\s*/,''))}));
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

  function quizQuestion({q='',a=-1,opts=['','','','']}={}) {
    const key = crypto.randomUUID();
    return `<fieldset class="dash-question"><legend>سؤال</legend><textarea name="prompt" aria-label="نص السؤال" dir="auto" rows="2" maxlength="400" required placeholder="اكتب السؤال">${esc(q)}</textarea><p class="mut dash-quiz-tip">علّم على الإجابة الصح.</p>${opts.map((o,i) => `<label class="dash-answer"><input type="radio" name="correct-${key}" value="${i}" aria-label="اختيار ${i+1} هو الإجابة الصح" required ${a===i?'checked':''}><input name="answer" dir="auto" aria-label="نص الاختيار ${i+1}" maxlength="250" required value="${esc(o)}"></label>`).join('')}<button type="button" class="sec sm" data-act="quizAddChoice">+ اختيار</button> <button type="button" class="sec sm" data-act="quizRemoveChoice">حذف آخر اختيار</button> <button type="button" class="del sm" data-act="quizRemoveQuestion">حذف السؤال</button></fieldset>`;
  }
  let openQuiz;
  let activeDialog;
  let shownFollow;
  const error = msg => { throw new Error(msg); };
  const views = {
    async teacherlesson() {
      const uid=await getTeacherPage('teacherlesson'); if (!uid) return authorized;
      const cs=await mine(uid);
      return heading('إضافة درس') + (cs.length ? `<div class="card"><form data-form="teacherLessonPick">${coursePicker(cs,'')}<button type="submit">افتح فورم الدرس الجديد</button></form></div>` : `<div class="card mut">اعمل كورس الأول عشان تضيف درس.</div>${nav('teach','رجوع للتدريس','sec back-nav')}`);
    },
    async teacherquiz() {
      const uid = await getTeacherPage('teacherquiz'); if (!uid) return authorized;
      const p = S.p, cs = await mine(uid), cid=cs.some(c=>c.id===p.course) ? p.course : cs[0]?.id;
      const ls = cid ? (await list(col('courses',cid,'lessons'))).sort((a,b)=>(a.order||0)-(b.order||0)) : [];
      const l = ls.find(x=>x.id===p.lesson) || ls[0];
      if (!liveSession(uid) || S.p!==p) return '';
      const original=String(l?.quizText || ''), rows = legacyRows(original);
      openQuiz = l ? {uid,cid,lid:l.id,original} : undefined;
      const pick = cs.length ? `<div class="card"><form class="dash-pickers">${coursePicker(cs,cid,'quizCourse')}${ls.length ? `<label>الدرس<select name="quizLesson" dir="auto">${ls.map(x=>option(x.id,x.title,l.id)).join('')}</select></label>` : '<p class="mut">الكورس ده لسه مفيهوش دروس.</p>'}</form></div>` : '<div class="card mut">اعمل كورس وفيه درس الأول.</div>';
      const editor = l ? (rows ? `<div class="card">${original ? '<p class="dash-note">الدرس ده فيه اختبار بالفعل. الحفظ هيعدّل نفس الاختبار، مش هيعمل نسخة تانية.</p>' : ''}<form data-form="teacherQuizSave"><div class="dash-questions">${(rows.length ? rows : [undefined]).map(quizQuestion).join('')}</div>${formNote}<div class="row"><button type="submit">حفظ الاختبار</button><button type="button" class="sec" data-act="quizAddQuestion">+ سؤال</button></div><p class="mut">الطالب لازم يكون مشترك في الكورس عشان يحل.</p></form></div>` : `<div class="card">صيغة الاختبار القديم مش مناسبة للمحرر ده. افتح محرر الدرس عشان تعدّله من غير ما يفقد حاجة.<button class="sec" data-act="editlesson" data-id="${esc(cid)}" data-lid="${esc(l.id)}">افتح محرر الدرس</button></div>`) : '';
      return heading('إضافة اختبار') + pick + editor;
    },
    async teacherfollowers() {
      const uid=await getTeacherPage('teacherfollowers'); if (!uid) return authorized;
      const rs=await list(col('teacherFollowers',uid,'entries'));
      const names=rs.map(x=>noContact(x.displayName)).filter(Boolean).sort((a,b)=>a.localeCompare(b,'ar'));
      const anon=rs.length-names.length;
      return `${heading('الطلبة المتابعون')}<div class="card"><strong>${rs.length} متابع</strong><span class="tag">خاص بالمدرس</span><p class="mut">الاسم الظاهر للطلبة اللي اختاروا يشاركوه معاك بس. مفيش إيميلات أو أرقام.</p>${names.map(n=>`<div class="dash-line"><bdi dir="auto">${esc(n)}</bdi> <span class="tag">مشاركة الاسم</span></div>`).join('')}${anon ? `<div class="dash-line">${anon} بدون اسم</div>` : ''}${rs.length ? '' : '<p class="mut">لسه مفيش متابعين.</p>'}</div>`;
    },
    async studentfollows() {
      const uid=getSelf(); if (!uid) return authorized;
      const settings=await list(col('studentTeacherFollows',uid,'teachers'));
      const rows=await Promise.all(settings.map(async s => {
        let label='مدرس (الكورس مش متاح)';
        try { const cs=await get(doc('courses',s.courseId)); if(cs.data()?.teacherUid===s.id) label=cs.data().teacherName || label; } catch(e) { if(e.code!=='permission-denied') throw e; }
        return `<div class="card"><bdi dir="auto"><b>${esc(label)}</b></bdi><div class="row" style="margin-top:8px"><button class="sec" data-act="followManage" data-id="${esc(s.id)}">اخفي اسمي</button><button class="del" data-act="followRemove" data-id="${esc(s.id)}">إلغاء المتابعة</button></div></div>`;
      }));
      return '<h2>المدرسون اللي بتتابعهم</h2>' + (rows.join('') || '<div class="card mut">لسه مش بتتابع مدرسين. تقدر تتابع المدرس من صفحة الكورس.</div>');
    },
    async teacherlive() {
      const uid=await getTeacherPage('teacherlive'); if (!uid) return authorized;
      const [cs,rs]=await Promise.all([mine(uid),requestRows('teacherLiveRequests',uid)]);
      const published=cs.filter(c=>c.published===true);
      return `${heading('طلب كورس لايف')}${published.length ? `<div class="card"><form data-form="teacherLiveSave">${coursePicker(published,'')}<div class="dash-two"><label>اليوم والتاريخ<input type="date" name="date" required></label><label>وقت البداية<input type="time" name="time" required></label></div><div class="dash-two"><label>التوقيت<select name="zone">${Object.entries(ZONES).map(([k,v])=>option(k,v,'')).join('')}</select></label><label>مدة اللقاء<select name="duration">${[30,45,60,90].map(v=>option(v,`${v} دقيقة`,45)).join('')}</select></label></div><label>أهداف اللقاء<textarea name="goals" maxlength="600" required></textarea></label><p class="dash-note">الإدارة بتراجع الطلب الأول. الطلب مش حجز ومش بيبعت دعوة للطلبة.</p>${formNote}<button type="submit">ابعت طلب للإدارة</button></form></div>` : '<div class="card mut">طلبات اللايف متاحة للكورسات المنشورة بس.</div>'}<h3>طلباتي</h3>${rs.map(r=>`<div class="card">${formatLive(r)}</div>`).join('') || '<div class="card mut">لسه مفيش طلبات.</div>'}`;
    },
    async teacherrequestreview() {
      const uid=await getAdmin(); if (!uid) return authorized;
      const [live,services]=await Promise.all([requestRows('teacherLiveRequests'),requestRows('teacherServiceRequests')]);
      if (!liveSession(uid)) return '';
      const names=new Map(await Promise.all([...new Set([...live,...services].map(r=>r.teacherUid))].map(async uid=>[uid,noContact((await get(doc('users',uid))).data()?.name) || 'مدرس'])));
      const who=r=>`<p class="mut">المدرس: <bdi dir="auto">${esc(names.get(r.teacherUid))}</bdi></p>`;
      const action=(r,type,label,cls='sec')=>`<button class="${cls}" data-act="teacherReview" data-id="${esc(r.id)}" data-status="${type}">${label}</button>`;
      return `${heading('طلبات المدرسين','admin','رجوع للإدارة')}<p class="mut">مراجعة داخلية فقط. مفيش حجز أو إعلان أو دفع من الصفحة دي.</p><h3>طلبات اللايف</h3>${live.map(r=>`<div class="card">${who(r)}${formatLive(r)}${r.status==='pending'?`<div class="row">${action(r,'approved','موافقة مبدئية')}${action(r,'declined','رفض','del')}</div>`:''}</div>`).join('') || '<div class="card mut">مفيش طلبات لايف.</div>'}<h3>خدمات المدرسين</h3>${services.map(r=>`<div class="card">${who(r)}<b>${esc(SERVICES[r.category])}</b> ${statusChip(r.status)}<p class="body dash-wrap">${esc(r.details)}</p>${r.status==='pending'?action(r,'reviewed','تمت المراجعة'):''}</div>`).join('') || '<div class="card mut">مفيش طلبات خدمات.</div>'}`;
    }
  };
  function followControl(course) {
    const uid=S.user?.uid;
    if (!liveSession(uid) || S.profile?.role!=='student' || course.published!==true || !course.teacherUid || course.teacherUid===uid) return '';
    return `<button type="button" class="sec" data-act="followOpen" data-id="${esc(course.id)}" data-follow-teacher="${esc(course.teacherUid)}" data-follow-state="unknown">إدارة المتابعة</button>`;
  }
  async function hydrateFollow(el) {
    if (!el) return;
    const uid=S.user?.uid, cid=el.dataset.id, tid=el.dataset.followTeacher;
    const current=()=>el.isConnected && liveSession(uid) && ['course','sharedcourse'].includes(S.view) && S.p.id===cid;
    const put=following=>{if(current()){el.dataset.followState=following?'following':'not-following';el.textContent=following?'✓ بتتابع المدرس':'متابعة المدرس';}};
    if (!current()) return;
    if (confirmedFollow?.uid===uid && confirmedFollow.tid===tid) put(confirmedFollow.following);
    try { put((await get(setting(uid,tid))).exists()); } catch (_) { /* Keep the neutral label unless a write just confirmed the state. */ }
  }
  const manageLink = () => S.profile ? `<div class="card">${nav('studentfollows','المدرسون اللي بتتابعهم')}</div>` : '';
  const adminLink = () => nav('teacherrequestreview','طلبات اللايف وخدمات المدرسين','ok');
  const dashboardTop = () => `<h2>لوحة المدرس</h2><div class="dash-shortcuts"><button type="button" data-act="teacherNewCourse">إضافة كورس</button>${nav('teacherlesson','إضافة درس')}${nav('teacherquiz','إضافة اختبار')}${nav('teacherfollowers','الطلبة المتابعون')}${nav('teacherlive','طلب كورس لايف')}${nav('stats','متابعة الطلبة المسجلين')}<button type="button" class="sec" data-act="teacherServices">خدمات المدرسين</button></div>`;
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
  const actions = {
    teacherNewCourse() { document.querySelector('[data-form=newcourse] input[name=title]')?.focus(); },
    teacherCloseDialog() { activeDialog?.close(); },
    async followOpen(d) {
      const uid=await getStudent(); if(!uid) return;
      const course=(await get(doc('courses',d.id))).data();
      if(!course?.published || !course.teacherUid || course.teacherUid===uid) return;
      const [cfg,profile]=await Promise.all([get(setting(uid,course.teacherUid)),get(doc('users',uid))]);
      if(!liveSession(uid) || !['course','sharedcourse'].includes(S.view) || S.p.id!==d.id) return;
      const saved=cfg.data(), p=profile.data();
      const nm=noContact(p?.name), canShare=nm && nm.length<=60 && nm===p?.name && nm!==p?.email;
      shownFollow={uid,cid:d.id,tid:course.teacherUid};
      dialog('متابعة المدرس',`<p>ممكن تتابع المدرس من غير ما تشارك اسمك. المتابعة مش اشتراك في الكورس.</p><form data-form="followSave"><label class="chk"><input type="checkbox" name="share" ${saved?.shareName && canShare?'checked':''} ${canShare?'':'disabled'}> شارك اسمي الظاهر مع المدرس ده</label>${canShare ? `<p class="mut">لو اخترت المشاركة، المدرس هيشوف: <bdi dir="auto">${esc(nm)}</bdi></p>` : '<p class="mut">الاسم الظاهر لحسابك مش متاح للمشاركة. تقدر تتابع من غير اسم.</p>'}${formNote}<div class="row"><button type="submit">${saved?'حفظ الاختيار':'متابعة'}</button>${saved?`<button type="button" class="del" data-act="followRemove" data-id="${esc(course.teacherUid)}">إلغاء المتابعة</button>`:''}</div></form>`);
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
        const prompt=trim(fs.querySelector('[name=prompt]').value), inputs=[...fs.querySelectorAll('[name=answer]')].map(x=>trim(x.value)), correct=fs.querySelector('[type=radio]:checked');
        if(!prompt || /[\r\n]/.test(prompt) || inputs.length<2 || inputs.some(x=>!x || x.startsWith('*')) || !correct) error('اكتب السؤال وكل الاختيارات، واختار إجابة واحدة. ما تبدأش الاختيار بنجمة.');
        return [prompt,...inputs.map((v,i)=>i===Number(correct.value)?'*'+v:v)].join('\n');
      }).join('\n\n');
      if(!result || result.length>4000) error('الاختبار لازم يبقى أقل من أو يساوي ٤٠٠٠ حرف.');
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
      if(!cfg || cfg.uid!==personSession()) return;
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
    if(S.view==='editcourse' && S.p.newLesson) document.querySelector('[data-form=savelesson][data-lid=""] input[name=title]')?.focus();
  }
  return {views,actions,forms,adminLink,manageLink,followControl,dashboardTop,onChange,onRendered,teacherOnly:v=>TEACHER.has(v),formNote};
}
