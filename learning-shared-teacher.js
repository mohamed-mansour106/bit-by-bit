import {groupTeachers,teacherAvatar} from './teacher-strip.js?v=teacher-filter-menu-2';
export async function sharedTeacher({S,uid,validId,unavail,allPublished,schoolAllowed,publicName,esc,returnHome}) {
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
