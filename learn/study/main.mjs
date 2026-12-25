import {plan,ics,nowAt,add,weekday,hhmm} from './engine.mjs?v=1';
import {studyStore,KEY} from './store.mjs?v=1';
import {F,auth,GR,SUBJECTS,verifiedStudent,publishedCourses,choices,loadGroup,pathname} from './source.mjs?v=2';
const $=id=>document.getElementById(id), tz0='Africa/Cairo', date=d=>new Date(`${d}T12:00:00Z`);
const Fmt=(d,op)=>new Intl.DateTimeFormat('ar-EG',{timeZone:'UTC',...op}).format(date(d));
const n=x=>new Intl.NumberFormat('ar-EG').format(x), time=x=>hhmm(x).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SEC={foundation:'تأسيس',primary:'ابتدائي',prep:'إعدادي',secondary:'ثانوي'};
const order=[6,0,1,2,3,4,5], short=['أحد','إثنين','ثلاثا','أربعاء','خميس','جمعة','سبت'];
const kinds={lesson:'درس',book:'كتاب',summary:'ملخص',review:'مراجعة',practice:'حل امتحان'};
const safeID=x=>typeof x==='string'&&/^[-_A-Za-z0-9]{1,72}$/.test(x);
const safeScope=c=>Object.hasOwn(SEC,c.section)&&Object.hasOwn(GR[c.section]||{},c.grade)&&['1','2'].includes(c.term);
let storage;try{storage=localStorage;}catch{}storage||={getItem:()=>null,removeItem:()=>{},setItem:()=>{throw Error('storage unavailable');}};
const store=studyStore({storage,who:()=>auth.currentUser?.uid});let user,mark,student,offline=false,stored=false,saved=null,catalogRows=null,selected=null,weekStart=null,working=0,refreshing=false,editor;
const onOffline=()=>!navigator.onLine||document.querySelector('meta[name=bbb-offline-launch]')?.content==='1';
const valid=()=>store.current(user?.uid,mark);
const init=()=>({section:'',grade:'',term:'1',start:add(nowAt(tz0).day,1),exam:'',days:[6,0,1,2,3,4],time:'17:00',daily:75,tz:tz0,ids:[],exams:{},individual:false});
const bounded=(promise,ms=12000)=>new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('الاتصال أخد وقت طويل. جرّب تاني.')),ms);promise.then(x=>{clearTimeout(timer);resolve(x);},x=>{clearTimeout(timer);reject(x);});});
function g(status){$('gate').hidden=false;$('gateStatus').textContent=status;$('study').hidden=true;$('linkState').textContent='تقويم الطالب';}
function badge(){$('linkState').textContent=offline?'أوفلاين':stored?'الخطة على الجهاز':'تقويم الطالب';document.querySelector('.heroFoot .badge').textContent=stored?'حفظ على الجهاز':'حفظ الخطة على الجهاز';}
function notice(text,info=false){$('notice').hidden=!text;$('notice').classList.toggle('info',info);$('notice').textContent=text;}
function refreshStatus(text){$('refreshStatus').textContent=text;$('refreshStatus').hidden=!text;}
function formDisabled(v){$('refreshContent').disabled=v||offline;for(const el of $('settings').elements)if(el!==$('exam')||!editor.individual)el.disabled=v;$('exam').disabled=v||editor.individual;}
function fillGrades(){const rows=GR[editor.section]||{};$('grade').innerHTML='<option value="">اختار الصف</option>'+Object.entries(rows).map(([id,l])=>`<option value="${id}">${e(l)}</option>`).join('');$('grade').value=editor.grade;}
function fillForm(){ $('section').innerHTML='<option value="">اختار المرحلة</option>'+Object.entries(SEC).map(([id,l])=>`<option value="${id}">${e(l)}</option>`).join('');$('section').value=editor.section;fillGrades();for(const k of ['term','start','exam','time','daily','tz'])$(k).value=editor[k];$('individual').checked=editor.individual;$('days').innerHTML=order.map(x=>`<label><input type="checkbox" name="day" value="${x}" ${editor.days.includes(x)?'checked':''}>${short[x]}</label>`).join('');showChoices();}
function eligible(){return catalogRows&&student&&safeScope(editor)?choices(catalogRows,editor,student):[];}
function showChoices(){
 const rows=eligible();const by=[...new Set(rows.map(x=>x.subject))];
 if(by.length)$('subjects').innerHTML=by.map(id=>`<div class="choice"><label>${e(SUBJECTS[id])}<select name="course" data-subject="${e(id)}"><option value="">مش في الخطة</option>${rows.filter(r=>r.subject===id).map(r=>`<option value="${e(r.id)}" ${editor.ids.includes(r.id)?'selected':''}>${e(r.teacher)} · ${e(r.title)}</option>`).join('')}</select></label></div>`).join('');
 else $('subjects').innerHTML=`<p class="muted">${catalogRows&&safeScope(editor)?'مفيش كورسات مطابقة للاختيار ده.':'اختار المرحلة والصف والترم، واضغط «اعرض الكورسات».'}</p>`;
 showExams();
}
function showExams(){const rows=eligible().filter(x=>editor.ids.includes(x.id));$('examDates').hidden=!editor.individual;$('exam').required=!editor.individual;$('exam').disabled=editor.individual;$('exam').parentElement.hidden=editor.individual;$('examDates').innerHTML=editor.individual?rows.map(r=>`<label>امتحان ${e(SUBJECTS[r.subject])}<input type="date" required data-exam="${e(r.subject)}" value="${e(editor.exams[r.subject]||editor.exam)}"></label>`).join(''):'';}
function capture(){editor={section:$('section').value,grade:$('grade').value,term:$('term').value,start:$('start').value,exam:$('exam').value,days:[...document.querySelectorAll('input[name=day]:checked')].map(x=>+x.value),time:$('time').value,daily:+$('daily').value,tz:$('tz').value,ids:[...document.querySelectorAll('select[name=course]')].map(s=>s.value).filter(Boolean),individual:$('individual').checked,exams:{...editor.exams,...Object.fromEntries([...document.querySelectorAll('[data-exam]')].map(x=>[x.dataset.exam,x.value]))}};}
function sane(x){return x&&x.v===1&&Array.isArray(x.groups)&&x.groups.length<=12&&Array.isArray(x.done)&&Array.isArray(x.history)&&Array.isArray(x.result?.entries)&&x.result.entries.length<=2000&&Array.isArray(x.result?.exams)&&Array.isArray(x.result?.missing)&&x.inp&&safeScope(x.inp)?x:null;}
function mount(x){
 if(!valid()||!store.mayShow())return;
 saved=sane(x.value);stored=x.stored;editor=saved?structuredClone(saved.inp):init();$('gate').hidden=true;$('study').hidden=false;$('setup').hidden=offline;$('setup').open=!saved;badge();fillForm();refreshStatus('');formDisabled(false);
 if(saved){render();return;}
 for(const id of ['agenda','exports','sources'])$(id).hidden=true;$('progress').replaceChildren();notice(offline?'مفيش خطة محفوظة على الجهاز للحساب ده. افتح التقويم بالنت عشان تعمل أول خطة.':'ابدأ بتحديد الصف والترم والوقت اللي يناسبك.',true);
}
function persist(next){if(!valid()||!store.mayShow())return false;try{stored=store.save(next);saved=next;badge();return true;}catch(err){notice(err.message);return false;}}
const taskOpts={unavailable:'الكورس ما بقاش متاح للاختيار ده.',enroll:'اشترك في الكورس من صفحته الأول لو مناسب ليك، وبعدين ارجع كوّن الخطة.',termUnknown:'الترم مش محدد لدروس الكورس، فمش هحطها في ترم بالحدس.',empty:'مفيش دروس مطابقة للصف والترم.'};
function failures(rows){$('notice').hidden=false;$('notice').classList.remove('info');$('notice').innerHTML='<b>راجع اختيار الكورسات قبل الحفظ</b><ul>'+rows.map(x=>`<li>${e(x.choice.title)}: ${e(taskOpts[x.code]||'الكورس ما اتأكدش.')} ${x.code==='enroll'&&safeID(x.choice.id)?`<a class="back" href="${e(pathname('course',{c:x.choice.id}))}">افتح الكورس</a>`:''}</li>`).join('')+'</ul><p>الخطة القديمة، لو عندك واحدة، زي ما هي.</p>';}
function timeline(groups,inp,done){return plan({groups,start:inp.start,time:inp.time,days:inp.days,daily:inp.daily,tz:inp.tz,done});}
function make({groups,inp,notes,old,keepDone=false}){
 const active=new Set(groups.flatMap(g=>[...g.items.map(i=>i.id),'review','practice',...g.earlier.map(id=>`l_${id}`)].map(id=>`${g.id}:${id}`)));
 const done=(old?.done||[]).filter(id=>keepDone||active.has(id));const history=(old?.history||[]).filter(x=>done.includes(x.id));const result=timeline(groups,inp,done);
 const next={v:1,inp,groups,notes,done,history,result,exportKey:old?.exportKey||globalThis.crypto?.randomUUID?.()||'study'};return next;
}
async function refreshContent(){
 if(!saved||refreshing||!valid()||!store.mayShow())return;
 if(offline||onOffline()){refreshStatus('اتصل بالنت علشان تحدّث المحتوى.');return;}
 const before=saved,inp=structuredClone(before.inp),boundUser=user;
 if(!safeScope(inp)||!inp.ids?.length||inp.ids.length>12)return;
 const req=++working,go=()=>valid()&&req===working&&!onOffline();refreshing=true;formDisabled(true);refreshStatus('بنراجع الدروس والكورسات المنشورة…');
 try{
  const self=await bounded(verifiedStudent(boundUser,go));if(!go())return;
  if(self.role!=='student'||self.admin!==false){store.leave(boundUser.uid);g('التقويم متاح لحساب الطالب بس.');return;}
  const fresh=await bounded(publishedCourses(boundUser,go));if(!go())return;
  const available=choices(fresh,inp,self),picked=inp.ids.map(id=>available.find(c=>c.id===id));
  student=self;catalogRows=fresh;
  if(picked.some(c=>!c)){refreshStatus('في كورس من الخطة مبقاش متاح. الخطة القديمة زي ما هي. راجع الاختيارات في الإعدادات.');return;}
  const rows=[];for(let i=0;i<picked.length;i+=3){rows.push(...await bounded(Promise.all(picked.slice(i,i+3).map(choice=>loadGroup({user:boundUser,valid:go,student:self,scope:inp,choice,exam:inp.individual?inp.exams[choice.subject]||inp.exam:inp.exam})))));if(!go())return;}
  if(rows.some(r=>r.code!=='ok')){failures(rows.filter(r=>r.code!=='ok'));refreshStatus('التحديث ما اكتملش. الخطة القديمة زي ما هي.');return;}
  const groups=rows.map(r=>r.group),notes=rows.filter(r=>r.gaps.length||r.missingTerm).map(r=>({subject:r.group.title,gaps:r.gaps,missingTerm:r.missingTerm}));
  const newItems=groups.flatMap(g=>g.items.filter(i=>!before.groups.find(old=>old.id===g.id)?.items.some(old=>old.id===i.id)&&!before.done.includes(`${g.id}:${i.id}`))).length;
  const edited=JSON.stringify(groups)!==JSON.stringify(before.groups)||JSON.stringify(notes)!==JSON.stringify(before.notes);
  if(!edited){refreshStatus('مفيش محتوى جديد في كورسات الخطة. لو عايز تضيف كورس تاني، افتح الإعدادات.');return;}
  const now=nowAt(inp.tz),start=inp.time<=hhmm(now.at)?add(now.day,1):now.day;if(inp.start<start)inp.start=start;
  const next=make({groups,inp,notes,old:saved,keepDone:true});
  if(saved!==before){refreshStatus('الخطة اتعدّلت أثناء التحديث. اضغط تحديث المحتوى تاني.');return;}
  if(!persist(next)){refreshStatus('التحديث ما اتحفظش. الخطة القديمة زي ما هي.');return;}
  editor=structuredClone(saved.inp);fillForm();render();refreshStatus(newItems?`اتحدّثت الخطة بـ${n(newItems)} مهمة جديدة. اللي خلصته زي ما هو.`:'اتحدّثت الخطة من الكورسات. اللي خلصته زي ما هو.');
 }catch(err){if(go())refreshStatus((err.message||'التحديث ما اكتملش.')+' الخطة القديمة زي ما هي.');}
 finally{if(valid()&&working===req){refreshing=false;formDisabled(false);}}
}
$('refreshContent').addEventListener('click',()=>void refreshContent());
async function newPlan(){
 if(offline||onOffline()||!valid()||!store.mayShow())return;capture();const inp=structuredClone(editor);const selected=eligible().filter(x=>inp.ids.includes(x.id));
 if(!safeScope(inp)||!selected.length||selected.length>12){notice('اختار كورس واحد على الأقل من مدرس للمادة، بحد أقصى ١٢ مادة.');return;}
 try{timeline(selected.map(x=>({id:x.id,exam:inp.individual?inp.exams[x.subject]||inp.exam:inp.exam,items:[],title:SUBJECTS[x.subject],allowEmpty:true})),inp,[]);}catch(err){notice(err.message);return;}
 const req=++working,go=()=>valid()&&req===working&&!onOffline();formDisabled(true);notice('بنراجع الدروس المتاحة للخطة…',true);
 try{
  const self=await bounded(verifiedStudent(user,go));if(self.role!=='student'||self.admin!==false){store.leave(user.uid);g('التقويم متاح لحساب الطالب بس.');return;}if(!go())return;student=self;
  const rows=[];for(let i=0;i<selected.length;i+=3){const batch=await bounded(Promise.all(selected.slice(i,i+3).map(choice=>loadGroup({user,valid:go,student,self,scope:inp,choice,exam:inp.individual?inp.exams[choice.subject]||inp.exam:inp.exam}))));if(!go())return;rows.push(...batch);}
  if(rows.some(x=>x.code!=='ok')){failures(rows.filter(x=>x.code!=='ok'));return;}
  const groups=rows.map(x=>x.group), notes=rows.filter(x=>x.gaps.length||x.missingTerm).map(x=>({subject:x.group.title,gaps:x.gaps,missingTerm:x.missingTerm}));
  if(persist(make({groups,inp,notes,old:saved}))){$('setup').open=false;render();}
 }catch(err){if(go())notice(err.message||'ما قدرناش نحمّل بيانات الكورس. جرّب تاني.');}
 finally{if(valid()&&working===req)formDisabled(false);}
}
function rowRef(x){const group=saved.groups.find(g=>x.id.startsWith(g.id+':')),item=group?.items.find(i=>x.id===`${group.id}:${i.id}`);if(item?.lesson?.length===2&&item.lesson.every(safeID))return {url:pathname('lesson',{c:item.lesson[0],l:item.lesson[1]}),label:offline?'افتح الدرس لو محمّله':'افتح الدرس'};if(item?.lib?.length===3&&['books','sums'].includes(item.lib[0])&&safeScope({section:item.lib[1],grade:item.lib[2],term:'1'}))return offline?null:{url:pathname(item.lib[0],{level:item.lib[1],grade:item.lib[2],subject:'english'}),label:'افتح المكتبة'};return null;}
function render(keep=false){
 if(!saved||!valid()||!store.mayShow())return;
 const {result,done,history,notes}=saved;const pending=result.entries.filter(x=>!done.includes(x.id));const first=pending[0]?.day||result.exams[0]?.day||saved.inp.start;
 if(!keep||!selected){selected=first;weekStart=add(selected,-((weekday(selected)+1)%7));}
 $('agenda').hidden=false;$('exports').hidden=false;$('sources').hidden=false;
 $('sources').innerHTML='<b>مصادر الخطة وتجهيز الامتحان</b><p>أوقات الدروس تقديرية. الحجز «حل امتحان» وقت تدريب، مش إعلان عن نموذج موجود لكل مادة.</p>'+(notes.length?'<ul>'+notes.map(x=>`<li>${e(x.subject)}: ${x.gaps.length?`مفيش ${e(x.gaps.join(' أو '))} مطابق في المكتبة. `:''}${x.missingTerm?`${n(x.missingTerm)} درس من غير ترم واضح واتساب برّه الخطة.`:''}</li>`).join('')+'</ul>':'');
 const prep=pending.filter(x=>x.kind==='review'||x.kind==='practice').length;
 $('progress').innerHTML=`<div class="stat"><b>${n(pending.length)}</b><small>ميعاد باقي</small></div><div class="stat"><b>${n(prep)}</b><small>مراجعة وامتحانات</small></div><div class="stat"><b>${n(done.length)}</b><small>اتعملت</small></div>`;
 if(result.missing.length){const needed=result.missing.reduce((a,b)=>a+b.min,0);$('notice').classList.remove('info');$('notice').hidden=false;$('notice').innerHTML=`<b>الوقت مش كفاية لـ${n(result.missing.length)} مهمة</b><p>دي مهام برّه الجدول (${n(needed)} دقيقة قبل الفواصل). زوّد أيام أو وقت المذاكرة، أو قلّل المحتوى. الامتحان ما اتحرّكش.</p><details><summary>المهام اللي ما دخلتش الخطة</summary><ul>${result.missing.map(i=>`<li>${e(i.subject)}: ${e(i.title)} (${n(i.min)} دقيقة)</li>`).join('')}</ul></details>`;}
 else if(!stored)notice('الخطة ظاهرة، لكن المتصفح مانع حفظها على الجهاز.');else notice('');
 const end=add(weekStart,6);$('range').textContent=`${Fmt(weekStart,{day:'numeric',month:'short'})} – ${Fmt(end,{day:'numeric',month:'short'})}`;
 $('week').innerHTML=Array.from({length:7},(_,i)=>{const d=add(weekStart,i), exam=result.exams.some(x=>x.day===d), count=pending.filter(x=>x.day===d).length;return `<button class="day" type="button" aria-pressed="${d===selected}" data-day="${d}" aria-label="${e(Fmt(d,{weekday:'long',day:'numeric',month:'long'}))}${exam?'، امتحان':''}${count?'، '+n(count)+' مواعيد':''}"><span>${short[weekday(d)]}</span><strong>${Fmt(d,{day:'numeric'})}</strong>${exam||count?`<span class="dot ${exam?'examdot':''}"></span>`:'<span style="height:5px"></span>'}</button>`;}).join('');
 const exams=result.exams.filter(x=>x.day===selected),sessions=pending.filter(x=>x.day===selected);
 $('sessions').innerHTML=`<b>${e(Fmt(selected,{weekday:'long',day:'numeric',month:'long'}))}</b>${exams.map(x=>`<div class="exam">امتحان ${e(x.title)} · مفيش موعد مذاكرة للمادة في اليوم ده</div>`).join('')}${sessions.map(x=>{const dest=rowRef(x);return `<article class="session"><div><div class="time"><span class="kind ${e(x.kind)}">${e(kinds[x.kind]||'')}</span><bdi>${time(x.at)}</bdi><span>· ${n(x.min)} دقيقة</span></div><h3>${e(x.title)}</h3><p>${e(x.subject)} · ${e(x.teacher)}</p>${dest?`<a class="sessionLink" href="${e(dest.url)}">${e(dest.label)}</a>`:''}</div><label><input type="checkbox" data-done="${e(x.id)}" aria-label="اتعملت: ${e(x.title)}"></label></article>`;}).join('')}${!exams.length&&!sessions.length?'<p class="empty">مفيش مواعيد في اليوم ده.</p>':''}`;
 $('completed').hidden=!history.length;$('completedItems').innerHTML=history.map(x=>`<article class="session done"><div><div class="time">تمت المذاكرة · ${e(x.subject)}</div><h3>${e(x.title)}</h3></div><label><input type="checkbox" data-done="${e(x.id)}" aria-label="اتعملت: ${e(x.title)}" checked></label></article>`).join('');
}
$('settings').addEventListener('change',ev=>{const el=ev.target,old=editor.section;capture();if(el.id==='section'){if(editor.section!==old)editor.grade='';fillGrades();}if(['section','grade','term'].includes(el.id)){editor.ids=[];showChoices();}else if(el.name==='course'||el.id==='individual'||el.id==='exam')showExams();});
$('loadCourses').addEventListener('click',async()=>{if(offline||onOffline()||!valid()||!store.mayShow())return;capture();if(!safeScope(editor)){notice('اختار المرحلة والصف والترم الأول.');return;}if(catalogRows){showChoices();notice('');return;}const id=++working,go=()=>valid()&&working===id&&!onOffline();formDisabled(true);notice('بنحمّل الكورسات المنشورة…',true);try{catalogRows=await bounded(publishedCourses(user,go));if(go()){showChoices();notice('');}}catch(err){if(go())notice(err.message);}finally{if(valid()&&working===id)formDisabled(false);}});
$('settings').addEventListener('submit',ev=>{ev.preventDefault();void newPlan();});
$('prev').addEventListener('click',()=>{if(!saved)return;weekStart=add(weekStart,-7);selected=weekStart;render(true);});$('next').addEventListener('click',()=>{if(!saved)return;weekStart=add(weekStart,7);selected=weekStart;render(true);});$('week').addEventListener('click',ev=>{const d=ev.target.closest('[data-day]')?.dataset.day;if(d){selected=d;render(true);}});
$('agenda').addEventListener('change',ev=>{const id=ev.target.dataset.done;if(!id||!saved||!valid()||!store.mayShow())return;const next=structuredClone(saved);try{if(ev.target.checked){const item=next.result.entries.find(x=>x.id===id);if(!item)return;if(!next.done.includes(id))next.done.push(id);next.history.push(item);$('completed').open=true;}else{next.done=next.done.filter(x=>x!==id);next.history=next.history.filter(x=>x.id!==id);if(!next.result.entries.some(x=>x.id===id))next.result=timeline(next.groups,next.inp,next.done);}if(persist(next)){render(true);const el=[...document.querySelectorAll('[data-done]')].find(x=>x.dataset.done===id);el?.focus({preventScroll:true});if(ev.target.checked&&el){const row=el.closest('.session');row?.classList.add('just-done');row?.addEventListener('animationend',()=>row.classList.remove('just-done'),{once:true});}}}catch(err){notice(err.message);}});
$('replan').addEventListener('click',()=>{if(!saved||!valid()||!store.mayShow())return;const next=structuredClone(saved);try{next.result=timeline(next.groups,next.inp,next.done);if(persist(next)){render();if(!$('notice').textContent)notice('رتّبت المواعيد اللي ما اتعملتش. اللي خلصته زي ما هو.',true);}}catch(err){notice(err.message);}});
$('export').addEventListener('click',()=>{if(!saved||!valid()||!store.mayShow())return;try{const upcoming=saved.result.entries.filter(x=>!saved.done.includes(x.id)),txt=ics(upcoming,saved.result.tz,$('alarm').checked,saved.exportKey);if(!txt.includes('BEGIN:VEVENT')){$('exportStatus').textContent='مفيش مواعيد جاية للتنزيل.';return;}const u=URL.createObjectURL(new Blob([txt],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download='bit-by-bit-study.ics';a.click();setTimeout(()=>URL.revokeObjectURL(u),3000);$('exportStatus').textContent='التنزيل ما بيضفش مواعيد لوحده. افتح الملف في تطبيق التقويم لو عايز تضيفها.';}catch(err){$('exportStatus').textContent=err.message;}});
async function session(u){
 const prior=user?.uid;user=u||null;working++;refreshing=false;student=null;saved=null;catalogRows=null;offline=onOffline();editor=init();selected=null;weekStart=null;
 if(!user){store.leave(prior);g(offline?'سجّل الدخول بالنت الأول.':'التقويم متاح من حساب الطالب. سجّل الدخول الأول.');return;}
 const uid=u.uid;mark=store.begin(uid);const s=mark,keep=()=>store.current(uid,s);g('بنفتح تقويم الطالب…');
 if(offline){const restored=store.offline(uid);if(restored)mount(restored);else g('النسخة المحفوظة مش متاحة للحساب ده. افتح التقويم بالنت عشان يتحقق من حسابك.');return;}
 try{const self=await bounded(verifiedStudent(u,keep));if(!keep())return;student=self;const verified=store.verified(uid,self.role,self.admin,s);if(!verified){g('التقويم متاح لحساب الطالب بس.');return;}mount(verified);}
 catch(err){if(!keep())return;if(['permission-denied','unauthenticated'].includes(err?.code))store.leave(uid);g('ما قدرناش نتحقق من حساب الطالب. راجع الاتصال وافتح الصفحة تاني.');}
}
F.onAuthStateChanged(auth,u=>void session(u));
window.addEventListener('offline',()=>void session(auth.currentUser));
window.addEventListener('online',()=>{if(offline&&navigator.onLine){if(document.querySelector('meta[name=bbb-offline-launch]')?.content==='1'){notice('الاتصال رجع. حدّث الصفحة لو عايز تختار كورسات جديدة.',true);}else void session(auth.currentUser);}});
window.addEventListener('storage',ev=>{if((ev.key===KEY||ev.key===null)&&!store.mayShow()&&!$('study').hidden){store.retire();saved=null;g('الخطة اتقفلت عشان الحساب اتغيّر أو تم تسجيل الخروج.');}});
window.addEventListener('pageshow',ev=>{if(ev.persisted)void session(auth.currentUser);});
if('serviceWorker' in navigator&&!onOffline())navigator.serviceWorker.register('./sw.js').catch(()=>{});
