// Device-only virtual follows. No virtual identity maps to a real teacher account.
const KEY='bbb_virtual_follow_local_v1';
export function discardVirtualFollow(){try{localStorage.removeItem(KEY);}catch{}}
const readLocal=(u)=>{try{const s=JSON.parse(localStorage.getItem(KEY)||'null');return s?.uid===u&&Array.isArray(s.ids)?s.ids:[];}catch{return [];}};
export function makeVirtualFollow({auth,S,offline,known,facultyRows,esc,say,render}) {
 const session=()=>!S.cached&&auth.currentUser?.uid===S.user?.uid?S.user?.uid:null;
 const actor=()=>!offline()&&navigator.onLine&&S.profile?.role==='student'?session():null;
 const btn=(id,on,inList=false)=>`<button type="button" class="sec" data-act="virtualFacultyFollow" data-staff="${esc(id)}" data-next="${on?'0':'1'}" aria-pressed="${on}">${on?(inList?'إلغاء المتابعة':'✓ بتتابع المدرس'):'متابعة المدرس'}</button>`;
 function view(id){
   if(!known(id)||id==='salma'||S.view!=='faculty'||S.p.staff!==id)return '';
   if(offline())return session()&&readLocal(session()).includes(id)?'<section class="content bbb-salma-follow-wrap" data-virtual-follow><p role="status">✓ بتتابع المدرس على المتصفح ده. تغيير المتابعة يحتاج إنترنت.</p></section>':'';
   const u=actor();if(!u)return '';
   return `<section class="content bbb-salma-follow-wrap" data-virtual-follow aria-label="متابعة المدرس">${btn(id,readLocal(u).includes(id))}<p>المتابعة على المتصفح ده بس، وما بتظهرش للمدرس. تسجيل الخروج بيمسحها.</p></section>`;
 }
 function manage(){
   const u=actor();if(!u||S.view!=='studentfollows')return '';
   const ids=readLocal(u),rows=facultyRows().filter(([id])=>id!=='salma'&&ids.includes(id));
   return rows.length?`<section class="card bbb-salma-follow-wrap" data-virtual-follows><h3>متابعات على المتصفح ده</h3>${rows.map(([id,name,subject])=>`<div class="card"><p><a href="?open=faculty&amp;staff=${esc(id)}">${esc(name)} · ${esc(subject)}</a></p>${btn(id,true,true)}</div>`).join('')}</section>`:'';
 }
 async function toggle({staff:id,next},button){
   const u=actor(),p=S.p,view=S.view;
   const valid=()=>u&&actor()===u&&S.view===view&&S.p===p&&(view==='faculty'?p.staff===id:view==='studentfollows');
   if(id==='salma'||!known(id)||!['0','1'].includes(next)||!valid()||!button?.isConnected||button.disabled)return;
   const on=next==='1';button.disabled=true;
   try{
     const ids=new Set(readLocal(u).filter(x=>x!=='salma'&&known(x)));
     if(on)ids.add(id);else ids.delete(id);
     if(ids.size)localStorage.setItem(KEY,JSON.stringify({uid:u,ids:[...ids]}));else discardVirtualFollow();
     if(readLocal(u).includes(id)!==on)throw Error('not saved');
     say(on?'تمت المتابعة على المتصفح ده.':'اتلغت المتابعة.',true);await render();
   }catch(e){if(valid()){say('المتابعة ما اتحفظتش على المتصفح ده.',false);await render();}}
   finally{if(button.isConnected)button.disabled=false;}
 }
 return {view,manage,toggle};
}
