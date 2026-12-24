import {F,auth,db,legacy,isOffline,schoolAllowed} from '../shared.js?v=independent-1';
import {boardData,boardSeed,limits} from './model.mjs?v=1';
const $=id=>document.getElementById(id),params=new URL(location.href).searchParams,id=/^[-_A-Za-z0-9]{1,72}$/;
const exact=k=>params.getAll(k).length===1?params.get(k):null, cid=exact('c'),lid=exact('l'),editor=exact('view')==='edit';
const routeOK=id.test(cid||'')&&id.test(lid||'')&&(!params.has('view')||editor);
const ref=routeOK?F.doc(db,'courses',cid,'lessons',lid,'workedExamples','default'):null;
const canvas=$('ink'),ctx=canvas.getContext('2d'),blank=()=>({v:1,steps:[{expression:'',caption:''}],strokes:[]});
const colors={amber:'#ffd586',mint:'#63ecc0',sky:'#8fc6ff',white:'#f0f6ff'};
const prohibited='السبورة مش متاحة للحساب ده.';
let state=blank(),rev=0,step=1,token=0,viewer=null,saving=false,dirty=false,stroke=null;
const status=t=>$('status').textContent=t;
const live=(u,epoch)=>auth.currentUser?.uid===u?.uid&&u?.uid&&epoch===token&&!isOffline();
const editable=()=>editor&&viewer&&live(viewer,token)&&!saving;
if(routeOK)$('back').href=legacy(editor?'editlesson':'lesson',{c:cid,l:lid}).href;
$('back').textContent=editor?'‹ ارجع لتعديل الدرس':'‹ ارجع للدرس';
function gate(t){$('lesson').hidden=true;$('gate').hidden=false;$('gateStatus').textContent=t;}
function paint(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const d=Math.min(2,devicePixelRatio||1);canvas.width=w*d;canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=3.2;for(const line of state.strokes.filter(x=>x.step===step)){ctx.strokeStyle=colors[line.color];ctx.beginPath();line.points.forEach(({x,y},i)=>i?ctx.lineTo(w*x,h*y):ctx.moveTo(w*x,h*y));ctx.stroke();}}
function refreshText(){const st=state.steps[step-1]||{};$('currentExpression').textContent=st.expression||'الخطوة من غير عنوان';$('currentCaption').textContent=st.caption||'';}
function draw(){const st=state.steps[step-1]||{};$('counter').textContent=`خطوة ${step} من ${state.steps.length}`;$('prev').disabled=step<=1;$('next').disabled=step>=state.steps.length;refreshText();$('expression').value=st.expression||'';$('caption').value=st.caption||'';$('newStep').disabled=state.steps.length>=limits.steps;$('removeStep').disabled=state.steps.length<=1;$('undo').disabled=!state.strokes.some(x=>x.step===step);$('sketchLabel').hidden=state.strokes.some(x=>x.step===step);$('drawing').hidden=!editor&&!state.strokes.some(x=>x.step===step);paint();}
function reset(){viewer=null;state=blank();rev=0;step=1;stroke=null;dirty=false;saving=false;$('save').disabled=false;$('heading').textContent='سبورة الدرس';status('');draw();}
async function check(u){const epoch=++token;reset();gate('بنتأكد من إتاحة السبورة للحساب…');if(!routeOK)return gate('رابط السبورة ناقص. افتحها من داخل الدرس.');if(!u)return gate('سجّل دخولك علشان تفتح السبورة.');if(isOffline())return gate('افتح السبورة لما يرجع النت.');try{
 const [p,c,l]=await Promise.all([F.getDocFromServer(F.doc(db,'users',u.uid)),F.getDocFromServer(F.doc(db,'courses',cid)),F.getDocFromServer(F.doc(db,'courses',cid,'lessons',lid))]);if(!live(u,epoch))return;
 if(!p.exists()||!c.exists()||!l.exists())return gate(prohibited);
 const profile=p.data(),course=c.data(),teacher=profile.role==='teacher'&&course.teacherUid===u.uid;
 if(editor&&!teacher)return gate(prohibited);
 if(!teacher){if(profile.role!=='student'||course.published!==true||!schoolAllowed({profile},course))return gate(prohibited);const es=await F.getDocFromServer(F.doc(db,'enrollments',`${u.uid}_${cid}`));if(!live(u,epoch))return;const e=es.data();if(!e||e.uid!==u.uid||e.courseId!==cid||e.teacherUid!==course.teacherUid)return gate(prohibited);}
 const snapshot=await F.getDocFromServer(ref);if(!live(u,epoch))return;
 if(snapshot.exists()){const data=snapshot.data();let parsed;try{parsed=boardData(JSON.parse(data.body));}catch{}if(!parsed||!Number.isSafeInteger(data.rev)||data.rev<1)return gate('المثال المحفوظ مش جاهز للعرض.');state=parsed;rev=data.rev;}else if(!editor)return gate('المدرس لسه ما حفظش مثال للدرس ده.');
 viewer=u;$('gate').hidden=true;$('lesson').hidden=false;$('lesson').classList.toggle('edit',editor);$('editing').hidden=!editor;$('drawTools').hidden=!editor;$('heading').textContent=l.data().title||'سبورة الدرس';$('mode').textContent=editor?'محرر المدرس':'نسخة مراجعة · للقراءة فقط';$('description').textContent=editor?'ضيف خطوات وارسم على أي خطوة. تأكد من المثال قبل حفظه للطلاب المشتركين.':'شوف المثال اللي المدرس حفظه، خطوة بخطوة.';draw();
 }catch(e){if(live(u,epoch))gate(['permission-denied','unauthenticated'].includes(e?.code)?prohibited:'مقدرناش نفتح السبورة. راجع الاتصال وجرّب تاني.');}}
function modified(){dirty=true;status('');}
for(const k of ['expression','caption'])$(k).oninput=e=>{if(!editable())return;state.steps[step-1][k]=e.target.value;modified();refreshText();};
$('prev').onclick=()=>{if(step>1){step--;draw();}};$('next').onclick=()=>{if(step<state.steps.length){step++;draw();}};
$('newStep').onclick=()=>{if(!editable()||state.steps.length>=limits.steps)return;state.steps.push({expression:'',caption:''});step=state.steps.length;modified();draw();$('expression').focus();};
$('removeStep').onclick=()=>{if(!editable()||state.steps.length<=1||!confirm('تحذف آخر خطوة ورسمها من المسودة؟'))return;state.steps.pop();state.strokes=state.strokes.filter(x=>x.step<=state.steps.length);step=Math.min(step,state.steps.length);modified();draw();};
$('example').onclick=()=>{if(!editable()||((dirty||rev)&&!confirm('تستبدل اللي في المحرر بمثال رياضيات؟ مش هيتحفظ لحد ما تدوس حفظ.')))return;state=boardSeed();step=1;modified();draw();};
const point=e=>{const b=canvas.getBoundingClientRect();const clamp=x=>Math.max(0,Math.min(1,x));return {x:clamp((e.clientX-b.left)/b.width),y:clamp((e.clientY-b.top)/b.height)};};
canvas.onpointerdown=e=>{if(!editable()||stroke||state.strokes.length>=limits.strokes||state.strokes.reduce((sum,x)=>sum+x.points.length,0)>=limits.totalPoints)return;canvas.setPointerCapture(e.pointerId);stroke={step,color:'amber',points:[point(e)]};state.strokes.push(stroke);modified();};
canvas.onpointermove=e=>{if(!stroke||!editable()||!canvas.hasPointerCapture(e.pointerId)||stroke.points.length>=limits.pointsPerStroke||state.strokes.reduce((sum,x)=>sum+x.points.length,0)>=limits.totalPoints)return;stroke.points.push(point(e));paint();};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>{if(stroke?.points.length===1)state.strokes.pop();stroke=null;draw();};
$('undo').onclick=()=>{if(!editable())return;const i=state.strokes.findLastIndex(l=>l.step===step);if(i>=0){state.strokes.splice(i,1);modified();draw();}};
$('save').onclick=async()=>{if(!editable())return;const data=boardData(state);if(!data)return status('اكتب عنوان وشرح لكل خطوة. لو الرسم كبير قوي امسح جزء منه وجرّب تاني.');const u=viewer,epoch=token,want=rev;saving=true;$('save').disabled=true;status('بنحفظ المثال…');try{
 const next=want+1;await F.runTransaction(db,async tx=>{if(!live(u,epoch))throw Error('board-session-changed');const snapshot=await tx.get(ref);if(!live(u,epoch))throw Error('board-session-changed');const have=snapshot.exists()?snapshot.data().rev:0;if(have!==want)throw Error('board-revision-conflict');tx.set(ref,{body:JSON.stringify(data),rev:next,updatedBy:u.uid,updatedAt:F.serverTimestamp()});});if(!live(u,epoch))return;rev=next;dirty=false;status('اتحفظ المثال. الطالب المشترك يقدر يشوفه من الدرس.');
 }catch(e){if(live(u,epoch)){if(e?.code==='permission-denied'){reset();gate(prohibited);}else status(e.message==='board-revision-conflict'?'المثال اتعدّل من مكان تاني. ارجع افتح السبورة علشان ما تمسحش تعديلات أحدث.':'الحفظ ما اكتملش. راجع الاتصال وجرّب تاني.');}}
 finally{if(live(u,epoch)){saving=false;$('save').disabled=false;}}};
new ResizeObserver(paint).observe($('drawing'));
F.onAuthStateChanged(auth,u=>void check(u));
window.addEventListener('offline',()=>void check(auth.currentUser));window.addEventListener('online',()=>void check(auth.currentUser));
window.addEventListener('pagehide',()=>{++token;reset();gate('بنتأكد من إتاحة السبورة للحساب…');});window.addEventListener('pageshow',e=>{if(e.persisted)void check(auth.currentUser);});
