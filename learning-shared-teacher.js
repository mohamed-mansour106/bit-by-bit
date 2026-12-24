import {groupTeachers,teacherAvatar} from './teacher-strip.js?v=course-card-1';
import {automaticAvatar,presetAvatar} from './profile-avatars-3d.js?v=1';
import {directorySubjects} from './real-teachers.js?v=directory-3d-1';
export async function sharedTeacher({S,uid,validId,unavail,publishedBy,teacherCard,schoolAllowed,publicName,esc,returnHome,follow}) {
    const userId=uid(),tid=S.p.id;
    if(!userId || !validId(tid)) return unavail();
    const [fromCourses,entry]=await Promise.all([publishedBy(tid),teacherCard(tid).catch(()=>null)]);
    const courses=fromCourses.filter(c=>c.teacherUid===tid && c.published===true && schoolAllowed(c));
    if(uid()!==userId || S.p.id!==tid || S.view!=='shareteacher') return '';
    const real=publicName(entry?.name);
    const label=real||courses.map(c=>publicName(c.teacherName)).find(Boolean);
    const t=groupTeachers(courses)[0],subject=real?directorySubjects(fromCourses):'';
    const header=`<div class="card shared-hero teacher-rail-profile">${real ? presetAvatar(entry?.avatar)||automaticAvatar(tid) : t ? teacherAvatar(t) : ''}<div><div class="mut">${real?'مدرّس معتمد':'صفحة المدرس · Bit by Bit'}</div><h2>${label?esc(label):'كورسات المدرس'}</h2>${subject?`<div class="mut" data-directory-subject><bdi>${esc(subject)}</bdi></div>`:''}${courses.length?'<p class="mut">الكورسات المنشورة والمتاحة ليك.</p>':''}</div></div>`;
    const tiles=courses.map(c=>`<div class="card"><bdi dir="auto"><b>${esc(c.title)}</b></bdi><p class="mut shared-clamp">${esc(c.description || '')}</p><button type="button" class="sec sm" data-act="shareCourseView" data-id="${esc(c.id)}">افتح الكورس</button></div>`).join('');
    return header+(real?follow?.(tid)||'':'')+(tiles||'<div class="card mut">مفيش كورسات منشورة ومتاحة لحسابك من المدرس ده.</div>')+(real?'<a class="sec back-nav" href="?open=faculty">رجوع لدليل المدرّسين</a>':returnHome);
  }
