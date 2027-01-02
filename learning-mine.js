import {accountProfileCard} from './teacher-account-profile.js?v=2';
import {portfolioCard} from './learning-portfolio.js?v=portfolio-4';
export async function myCoursesView({S,F,db,auth,colSnap,lessonsOf,eid,savedHtml,dashboard,esc,sharing,saveMineCopy,maySnapshot,onlyMine=false,schoolFeatures,renderToday}) {
  const uid=S.user.uid,params=S.p;
  const scoped=maySnapshot&&!S.cached&&!S.admin&&auth.currentUser?.uid===uid&&S.profile?.role==='student';
  const current=()=>S.view==='mine'&&S.p===params&&S.user?.uid===uid&&auth.currentUser?.uid===uid;
  const get=scoped?F.getDocFromServer:F.getDoc;
  const docs=async q=>scoped?(await F.getDocsFromServer(q)).docs.map(d=>({id:d.id,...d.data()})):await colSnap(q);
  const readProfile=scoped?get(F.doc(db,'users',uid)).catch(()=>null):Promise.resolve(null);
  const ens=await docs(F.query(F.collection(db,'enrollments'),F.where('uid','==',uid)));
  const rows=[],courses=[],recommendations=[];
  async function enrolledCourse(e){
    if(!current())return null;
    const cs=await get(F.doc(db,'courses',e.courseId));
    if(!current()||!cs.exists())return null;
    const c=cs.data();
    const [ls,pr]=await Promise.all([scoped?docs(F.collection(db,'courses',e.courseId,'lessons')):lessonsOf(e.courseId),get(F.doc(db,'progress',eid(e.courseId)))]);
    const doneIds=pr.exists()&&Array.isArray(pr.data().done)?pr.data().done:[];
    const done=doneIds.filter(d=>ls.some(l=>l.id===d)).length;
    if(renderToday&&scoped&&current()&&c.published===true&&sharing.schoolAllowed(c)){
      const valid=l=>typeof l.id==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(l.id)&&typeof l.title==='string'&&l.title.trim();
      const lessons=ls.filter(valid).sort((a,b)=>(Number(a.order)||0)-(Number(b.order)||0)||a.id.localeCompare(b.id));
      const completed=new Set(doneIds.filter(d=>lessons.some(l=>l.id===d)));
      const next=lessons.find(l=>!completed.has(l.id));
      if(/^[-_A-Za-z0-9]{1,128}$/.test(e.courseId||'')&&lessons.length)recommendations.push({c,cid:e.courseId,next,done:completed.size,total:lessons.length});
    }
    const pct=ls.length?Math.round(100*done/ls.length):0;
    return {copy:scoped&&c.published&&sharing.schoolAllowed(c)?{name:String(c.title||'').slice(0,120),done,total:ls.length}:null,row:`<div class="card click" data-act="course" data-id="${esc(e.courseId)}"><b>${esc(c.title)}</b><div class="bar"><i style="width:${pct}%"></i></div><div class="mut">${done} من ${ls.length} (${pct}%)</div></div>`};
  }
  // Limit concurrent fan-out without making each enrolled course wait on the previous one.
  for(let i=0;i<ens.length;i+=4){
    if(!current())return '';
    const group=await Promise.all(ens.slice(i,i+4).map(enrolledCourse));
    if(!current())return '';
    for(const item of group){if(!item)continue;rows.push(item.row);if(item.copy)courses.push(item.copy);}
  }
  const self=(await readProfile)?.data();
  if(scoped&&current()&&self?.role==='student'&&self.schoolType===S.profile?.schoolType){
    const saved=Array.isArray(self.saved)?self.saved.slice(0,100).map(x=>({name:String(x.title||'').slice(0,160),type:x.t})):[];
    S.profile=self;
    saveMineCopy(uid,{courses:courses.slice(0,60),saved,partial:courses.length>60});
  }
  const empty=!ens.length?'<div class="card mut">لسه ما اشتركتش في كورس. من تاب "الكورسات" اختار كورس واشترك مجاناً.</div>':'<div class="card mut">الكورسات اللي اشتركت فيها مش متاحة دلوقتي.</div>';
  const today=renderToday&&scoped&&current()&&self?.role==='student'&&S.profile===self&&!S.admin?renderToday(recommendations,self):'';
  return today+(scoped&&current()&&self?.role==='student'?portfolioCard({S,esc})+accountProfileCard({S,esc}):'')+(onlyMine?"":(schoolFeatures?.()||'')+savedHtml()+dashboard.manageLink())+'<button type="button" class="card click" data-act="mistakes" style="display:block;width:100%;text-align:start;font:inherit;color:inherit"><b>أخطائي المتكررة</b><div class="mut">الأخطاء اللي بتتكرر في إجاباتك المكتوبة، متجمعة من كل الكورسات</div></button>'+'<h2>كورساتي</h2>'+(rows.join('')||empty);
}
