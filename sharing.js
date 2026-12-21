import {groupTeachers,teacherAvatar} from './teacher-strip.js?v=teacher-filter-1';
const validId = id => typeof id === 'string' && /^[A-Za-z0-9_-]{1,128}$/.test(id);
const kinds = { shareteacher:'teacher', sharedcourse:'course' };
export function readShareAddress(address) {
  const url=new URL(address);
  const t=url.searchParams.getAll('teacher'),c=url.searchParams.getAll('course');
  if(t.length===1 && c.length===0 && validId(t[0])) return {view:'shareteacher',id:t[0]};
  if(c.length===1 && t.length===0 && validId(c[0])) return {view:'sharedcourse',id:c[0]};
  return null;
}
export function shareAddress(view,id,address=location.href) {
  if(!Object.hasOwn(kinds,view) || !validId(id)) return null;
  const url=new URL(address);
  url.search='';url.hash='';
  url.searchParams.set(kinds[view],id);
  return url;
}
export function updateShareAddress(view,id) {
  const url=shareAddress(view,id);
  const current=new URL(location.href);
  if(url) { if(url.href!==current.href) history.replaceState(history.state,'',url); return; }
  if(!current.searchParams.has('teacher') && !current.searchParams.has('course')) return;
  current.searchParams.delete('teacher');current.searchParams.delete('course');
  history.replaceState(history.state,'',current);
}
const publicName = (value) => {
  const name=typeof value==='string'?value.trim():'';
  return name && name.length<=80 && !name.includes('@') && !/[0-9٠-٩۰-۹][0-9٠-٩۰-۹\s()+.-]{5,}/u.test(name)?name:'';
};
export function makeSharing({F,S,esc,go}) {
  const {db,auth}=F;
  const uid=()=>!S.cached && S.user?.uid && S.user.uid===auth.currentUser?.uid ? S.user.uid : null;
  const teacher=()=>S.profile?.role==='teacher' && uid();
  const protectedAccess='<div class="card mut">اللينك مش متاح لحسابك. ممكن يكون الكورس اتشال، مش منشور، أو مش مناسب لنوع مدرستك.</div>';
  const returnHome='<button type="button" class="sec" data-act="nav" data-v="home">رجوع للكورسات</button>';
  const unavail=()=>'<h2>اللينك مش متاح</h2>'+protectedAccess+returnHome;
  const allPublished=async()=> (await F.getDocsFromServer(F.query(F.collection(db,'courses'),F.where('published','==',true)))).docs.map(s=>({...s.data(),id:s.id}));
  const schoolAllowed=c=>{
    const st=(!S.admin && S.profile?.role!=='teacher')?S.profile?.schoolType:null;
    return !st || !c.schoolTypes?.length || c.schoolTypes.includes(st) || c.teacherUid===uid();
  };
  let dialogState=null;
  const button=(kind,id,label)=>`<button type="button" class="sec sm" data-act="shareOpen" data-kind="${kind}" data-id="${esc(id)}">${label}</button>`;
  const profileButton = (teacherId,published) => published ? button('shareteacher',teacherId,'شارك صفحتي') : '<span class="mut">مشاركة الصفحة متاحة بعد نشر أول كورس.</span>';
  const courseButton = c => c?.published===true && c.teacherUid===S.user?.uid && S.profile?.role==='teacher' ? button('sharedcourse',c.id,'شارك الكورس') : '';
  async function profile() {
    const userId=uid(),tid=S.p.id;
    if(!userId || !validId(tid)) return unavail();
    const courses=(await allPublished()).filter(c=>c.teacherUid===tid && c.published===true && schoolAllowed(c));
    if(uid()!==userId || S.p.id!==tid || S.view!=='shareteacher') return '';
    const label=courses.map(c=>publicName(c.teacherName)).find(Boolean);
    const t=groupTeachers(courses)[0];
    const header=`<div class="card shared-hero teacher-rail-profile">${t ? teacherAvatar(t) : ''}<div><div class="mut">صفحة المدرس · Bit by Bit</div><h2>${label?esc(label):'كورسات المدرس'}</h2>${courses.length?'<p class="mut">الكورسات المنشورة والمتاحة ليك.</p>':''}</div></div>`;
    const tiles=courses.map(c=>`<div class="card"><bdi dir="auto"><b>${esc(c.title)}</b></bdi><p class="mut shared-clamp">${esc(c.description || '')}</p><button type="button" class="sec sm" data-act="shareCourseView" data-id="${esc(c.id)}">افتح الكورس</button></div>`).join('');
    return header+(tiles||'<div class="card mut">مفيش كورسات منشورة ومتاحة لحسابك من المدرس ده.</div>')+returnHome;
  }
  function shareCourseView(d) { if(validId(d.id)) go('sharedcourse',{id:d.id}); }
  async function shareOpen(d) {
    const id=teacher(),initialView=S.view,initialParams=S.p;
    const url=shareAddress(d.kind,d.id);
    if(!id || !url) return;
    let title;
    if(d.kind==='shareteacher') {
      if(d.id!==id || initialView!=='teach') return;
      const own=(await F.getDocsFromServer(F.query(F.collection(db,'courses'),F.where('teacherUid','==',id)))).docs.map(x=>x.data()).filter(c=>c.published===true);
      if(!own.length) return;
      const name=own.map(c=>publicName(c.teacherName)).find(Boolean);
      title=name?'كورسات '+name:'صفحة المدرس على Bit by Bit';
    } else {
      const c=(await F.getDocFromServer(F.doc(db,'courses',d.id))).data();
      if(!c || c.published!==true || c.teacherUid!==id) return;
      title=c.title || 'كورس على Bit by Bit';
    }
    if(teacher()!==id || S.view!==initialView || S.p!==initialParams) return;
    dialogState?.el.remove();
    const dlg=document.createElement('dialog');dlg.className='dash-dialog shared-dialog';const label=d.kind==='shareteacher'?'مشاركة صفحة المدرس':'مشاركة الكورس';dlg.setAttribute('aria-label',label);
    dlg.innerHTML=`<div class="dash-heading"><h2>${label}</h2><button type="button" class="sec sm" data-act="shareClose">قفل</button></div><p class="shared-name"><bdi dir="auto">${esc(title)}</bdi></p><p class="mut">اللينك بيفتح صفحة الطالب بعد تسجيل الدخول، من غير ما يغيّر الصلاحيات.</p><label>الرابط<input readonly dir="ltr" name="shareUrl" aria-label="رابط المشاركة" value="${esc(url.href)}"></label><div class="row">${typeof navigator.share==='function'?'<button type="button" data-act="shareSend">مشاركة</button>':''}<button type="button" class="sec" data-act="shareCopy">انسخ الرابط</button></div><p role="status" class="mut" data-share-status></p>`;
    document.getElementById('app').append(dlg);
    dialogState={el:dlg,payload:{title:String(title),url:url.href},uid:id};
    dlg.addEventListener('close',()=>dlg.remove(),{once:true});dlg.showModal();
  }
  const ready=()=>dialogState?.el.open && dialogState.el.isConnected && teacher()===dialogState.uid ? dialogState : null;
  function report(d,msg) { d.el.querySelector('[data-share-status]').textContent=msg; }
  async function shareSend() {
    const d=ready();if(!d)return;
    try { await navigator.share(d.payload); }
    catch(e) { if(e.name!=='AbortError') report(d,'المشاركة مش متاحة هنا. تقدر تنسخ الرابط.'); }
  }
  async function shareCopy() {
    const d=ready();if(!d)return;
    try { await navigator.clipboard.writeText(d.payload.url);report(d,'الرابط اتنسخ.'); }
    catch(e) { const i=d.el.querySelector('[name=shareUrl]');i.focus();i.select();report(d,'حددنا الرابط. انسخه من قائمة الموبايل.'); }
  }
  function shareClose(){ready()?.el.close();}
  return {profile,unavail,schoolAllowed,profileButton,courseButton,actions:{shareOpen,shareClose,shareSend,shareCopy,shareCourseView}};
}
