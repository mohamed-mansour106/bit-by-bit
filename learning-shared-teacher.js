import {groupTeachers,teacherAvatar} from './teacher-strip.js?v=course-card-1';
import {automaticAvatar,presetAvatar} from './profile-avatars-3d.js?v=1';
import {directorySubjects} from './real-teachers.js?v=directory-3d-1';
import {classroomGrade} from './classroom-school-grades.js?v=2';
import {teacherStats,roomsSection,coursesSection,lessonsSection,librarySection,extrasSection,reviewsSection} from './teacher-page.js?v=1';

const ROOM_LIMIT=6, LESSON_COURSES=3, LESSONS_PER_COURSE=4;

export async function sharedTeacher({S,uid,validId,unavail,publishedBy,teacherCard,schoolAllowed,publicName,esc,returnHome,follow,F,db,safeUrl}) {
    const userId=uid(),tid=S.p.id;
    if(!userId || !validId(tid)) return unavail();
    const [fromCourses,entry]=await Promise.all([publishedBy(tid),teacherCard(tid).catch(()=>null)]);
    const courses=fromCourses.filter(c=>c.teacherUid===tid && c.published===true && schoolAllowed(c));
    if(uid()!==userId || S.p.id!==tid || S.view!=='shareteacher') return '';

    // Everything below is optional: a rules change or a network hiccup must not break the page.
    const [rooms,lessons,library,reviews]=await Promise.all([
      openRooms(tid).catch(()=>[]),
      latestLessons(courses).catch(()=>[]),
      teacherLibrary(tid).catch(()=>[]),
      teacherReviews(tid).catch(()=>null)
    ]);
    if(uid()!==userId || S.p.id!==tid || S.view!=='shareteacher') return '';
    const roomState=new Map(await Promise.all(rooms.map(async r=>[r.id,await joinState(r.id,userId).catch(()=>'none')])));

    const real=publicName(entry?.name);
    const label=real||courses.map(c=>publicName(c.teacherName)).find(Boolean);
    const t=groupTeachers(courses)[0],subject=real?directorySubjects(fromCourses):'';
    const header=`<div class="card shared-hero teacher-rail-profile">${real ? presetAvatar(entry?.avatar)||automaticAvatar(tid) : t ? teacherAvatar(t) : ''}<div><div class="mut">${real?'مدرّس معتمد':'صفحة المدرس · Bit by Bit'}</div><h2>${label?esc(label):'كورسات المدرس'}</h2>${subject?`<div class="mut" data-directory-subject><bdi>${esc(subject)}</bdi></div>`:''}${teacherStats({courses:courses.length,lessons:lessons.total||0,rooms:rooms.length},esc)}</div></div>`;

    const body=[
      roomsSection({rooms:rooms.map(r=>({id:r.id,title:r.title,grade:classroomGrade(r.schoolGrade)})),state:id=>roomState.get(id)||'none',esc}),
      coursesSection({courses:courses.map(c=>({id:c.id,title:c.title,description:c.description})),esc}),
      lessonsSection({lessons:lessons.rows||[],esc}),
      librarySection({items:library,esc,safeUrl}),
      reviews?reviewsSection({avg:reviews.avg,count:reviews.count,rows:reviews.rows,own:reviews.own,limited:reviews.limited,esc}):'',
      extrasSection({hasRooms:rooms.length>0,canShare:false,esc})
    ].filter(Boolean).join('');

    const empty=!courses.length&&!body?'<div class="card mut">مفيش كورسات منشورة ومتاحة لحسابك من المدرس ده.</div>':'';
    return header+(real?follow?.(tid)||'':'')+empty+body+(real?'<a class="sec back-nav" href="?open=faculty">رجوع لدليل المدرّسين</a>':returnHome);

    async function openRooms(teacherId){
      const snap=await F.getDocsFromServer(F.query(F.collection(db,'bbbClassrooms'),F.where('owner','==',teacherId),F.where('open','==',true),F.limit(ROOM_LIMIT)));
      return snap.docs.map(d=>({id:d.id,title:String(d.data()?.title||'فصل'),schoolGrade:d.data()?.schoolGrade||''})).filter(r=>validId(r.id));
    }
    async function joinState(roomId,viewer){
      const member=await F.getDocFromServer(F.doc(db,'bbbClassrooms',roomId,'bbbClassMembers',viewer)).catch(()=>null);
      if(member?.exists())return 'member';
      const request=await F.getDocFromServer(F.doc(db,'bbbClassrooms',roomId,'bbbJoinRequests',viewer)).catch(()=>null);
      return request?.exists()?'pending':'none';
    }
    async function latestLessons(list){
      const newest=list.slice().sort((a,b)=>Number(b.createdAt?.seconds||0)-Number(a.createdAt?.seconds||0)).slice(0,LESSON_COURSES);
      const rows=[];
      for(const c of newest){
        const snap=await F.getDocsFromServer(F.query(F.collection(db,'courses',c.id,'lessons'),F.orderBy('order','desc'),F.limit(LESSONS_PER_COURSE))).catch(()=>null);
        if(!snap)continue;
        for(const l of snap.docs){const d=l.data()||{};rows.push({id:l.id,courseId:c.id,courseTitle:c.title,title:String(d.title||'درس'),grade:classroomGrade({kg:'kg1','g1':'primary-1','g2':'primary-2','g3':'primary-3','g4':'primary-4','g5':'primary-5','g6':'primary-6'}[d.lessonGrade]||'')||'',kind:Number(d.unit)?`وحدة ${Number(d.unit)}`:''});}
      }
      return {rows:rows.slice(0,12),total:rows.length};
    }
    async function teacherReviews(teacherId){
      const snap=await F.getDocsFromServer(F.query(F.collection(db,'bbbTeacherReviews',teacherId,'reviews'),F.orderBy('at','desc'),F.limit(50)));
      const rows=snap.docs.map(d=>{const x=d.data()||{};const st=Number(x.stars);return {uid:d.id,stars:st>=1&&st<=5?st:0,text:String(x.text||'').slice(0,300),name:String(x.name||'').split(/\s+/)[0].slice(0,24)};}).filter(r=>r.stars);
      const own=rows.find(r=>r.uid===userId)||null;
      const sum=rows.reduce((a,r)=>a+r.stars,0);
      return {rows,own,count:rows.length,avg:rows.length?Math.round((sum/rows.length)*10)/10:0,limited:snap.size===50};
    }
    async function teacherLibrary(teacherId){
      const snap=await F.getDocFromServer(F.doc(db,'bbbTeacherLibrary',teacherId)).catch(()=>null);
      const items=snap?.exists()?snap.data()?.items:null;
      if(!Array.isArray(items))return [];
      return items.filter(x=>x&&typeof x.t==='string'&&typeof x.u==='string'&&safeUrl(x.u)).slice(0,20).map(x=>({t:String(x.t).slice(0,140),u:x.u,k:x.k==='book'?'book':'summary',p:Number(x.p)||0,g:String(x.g||'').slice(0,40)}));
    }
  }
