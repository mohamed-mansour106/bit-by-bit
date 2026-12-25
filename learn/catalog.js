import {start} from './start.js?v=audit-fixes-1';
import {esc,F,db,SEC,GR,LV,colSnap,lessonsOf,schoolAllowed,isOffline,readCopy,saveHome,listScaffold,star} from './shared.js?v=independent-install-1';
import {SUBJECTS as SUBJ,courseStaff,byline,formatHint} from '../course-subjects.js?v=course-format-1';
import {facultyMatch} from '../home-faculty-row.js?v=4';
import {teacherAvatar} from '../teacher-strip.js?v=home-saved-avatar-1';
import {courseListView} from '../learning-list.js?v=staff-courses-1';
start('list',S=>{
 let pending;
 const requests=uid=>{
  if(pending?.uid===uid)return pending;
  const courses=F.getDocsFromServer(F.query(F.collection(db,'courses'),F.where('published','==',true))).then(s=>s.docs.map(d=>({id:d.id,...d.data()})));
  const enrollments=S.grade==='all'?colSnap(F.query(F.collection(db,'enrollments'),F.where('uid','==',uid))).catch(()=>[]):Promise.resolve([]);
  courses.catch(()=>{});
  return pending={uid,courses,enrollments,resume:null};
 };
 const nextLesson=async(uid,enrolled,vis)=>{
  const candidates=enrolled.slice(0,3).map(e=>vis.find(c=>c.id===e.courseId)).filter(Boolean);
  for(const c of candidates){
   try{
    const [ls,pr]=await Promise.all([lessonsOf(c.id),F.getDoc(F.doc(db,'progress',uid+'_'+c.id))]);
    const done=pr.data()?.done||[], l=ls.find(x=>!done.includes(x.id));
    if(l)return `<div class="card click next" data-act="lesson" data-id="${esc(c.id)}" data-lid="${esc(l.id)}"><div class="mut">الدرس الجاي</div><b>${esc(l.title)}</b><div class="mut">${esc(c.title)}</div></div>`;
   }catch{}
  }
  return '';
 };
 async function view(valid){
  if(isOffline())return (await import('../learning-offline-catalog.js?v=3')).catalogView({S,SEC,GR,esc,copy:readCopy(S,'home')});
  const uid=S.user.uid, req=requests(uid);
  const [all,enrolled]=await Promise.all([req.courses,req.enrollments]);if(!valid())return '';
  const vis=all.filter(c=>schoolAllowed(S,c)),q=''; if(valid()&&!S.admin&&S.profile.role==='student')saveHome(S,vis,S.profile.schoolType);
  const group=JSON.stringify([S.profile.schoolType||'',S.admin,S.profile.role]);
  if(req.resume?.group!==group)req.resume={group,html:nextLesson(uid,enrolled,vis)};
  const [next,virtual]=await Promise.all([req.resume.html,vis.some(c=>courseStaff(c))?import('../virtual-teachers.js?v=staff-courses-1'):null]);
  if(!valid())return '';
  const card=c=>{const staff=courseStaff(c),name=byline(c),art=staff?virtual?.facultyPortrait(staff.id):name?facultyMatch(name)?.art:null,face=art?`<img src="${art}" alt="" width="64" height="64" loading="lazy" decoding="async">`:teacherAvatar({id:c.teacherUid||('t'+(c.teacherName||'')),name:c.teacherName||''});const grade=GR[c.section]?.[c.grade]||'',term=String(c.term??''),label=term==='1'?'الترم الأول':term==='2'?'الترم الثاني':term==='na'?'غير مرتبط بترم دراسي':'';
  return `<div class="card click bbb-ccard" data-act="course" data-id="${esc(c.id)}" data-text="${esc((c.title+' '+(c.description||'')).toLowerCase())}"><button class="bbb-ccard-body bbb-card-action" type="button"><b dir="auto">${esc(c.title)}</b>${grade?`<small>${esc(grade)}</small>`:''}${label?`<small data-course-term>${label}</small>`:''}${formatHint(c)?`<small data-course-format>${formatHint(c)}</small>`:''}${name?`<small class="bbb-ccard-t">${esc(name)}</small>`:''}</button>${star(S,'c:'+c.id,'c',c.title)}<div class="bbb-ccard-art">${face}</div></div>`;};
  return courseListView({S,vis,SEC,GR,LV,SUBJ,esc,top:listScaffold(S)+next,q,card,byline});
 }
 return {view,prepare:uid=>{if(!isOffline())requests(uid);},reset:()=>{pending=null;}};
});
