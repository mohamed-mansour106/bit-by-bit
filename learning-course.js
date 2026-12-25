import {unitMap} from './learning-unit-map.js?v=1';
import {courseStaff} from './course-subjects.js?v=course-format-1';
import { SERIES } from "./series.js";
export async function courseView(shared,{S,F,db,eid,lessonsOf,syncEnroll,esc,LV,ST,dashboard,sharing,resourceCard,mySt,readerRecap,auth,lessonRows,courseSaveCard}) {
  const cid = S.p.id;
  if (shared && (S.cached || auth.currentUser?.uid !== S.user?.uid)) return sharing.unavail();
  let cs;
  try { cs = await (shared ? F.getDocFromServer : F.getDoc)(F.doc(db,'courses',cid)); }
  catch (e) { if (shared && e.code === 'permission-denied') return sharing.unavail(); throw e; }
  if (!cs.exists()) return shared ? sharing.unavail() : '<div class="card">الكورس مش موجود.</div>';
  const c = { ...cs.data(), id: cid };
  if (shared && (c.published !== true || !sharing.schoolAllowed(c))) return sharing.unavail();
  { const stx = (!S.admin && S.profile && S.profile.role !== 'teacher') ? S.profile.schoolType : null;
    if (stx && c.schoolTypes && c.schoolTypes.length && !c.schoolTypes.includes(stx) && c.teacherUid !== S.user.uid) return `<div class="card">الكورس ده مخصص لمدارس ${c.schoolTypes.map(k => ST[k] || k).join(' / ')}، ومش متاح لنوع مدرستك.</div><button class="sec back-nav" data-act="nav" data-v="home">رجوع</button>`; }
  const [lessons,enrollment,pr] = await Promise.all([lessonsOf(cid),F.getDoc(F.doc(db,'enrollments',eid(cid))),F.getDoc(F.doc(db,'progress',eid(cid)))]);
  const en=enrollment.exists();
  const done = pr.exists() ? (pr.data().done || []) : [];
  const staff = courseStaff(c),follow = dashboard.followControl(c);
  const owner = c.teacherUid === S.user.uid;
  const pct = lessons.length ? Math.round(100 * done.filter(d => lessons.some(l => l.id === d)).length / lessons.length) : 0;
  const episodePosters = new Map(SERIES.flatMap(series => series.episodes.filter(e => e.openCourse && e.cid === cid && e.poster).map(e => [e.lid, e.poster])));
  if (en && enrollment.data()?.teacherUid !== c.teacherUid) await syncEnroll(cid, done);
  const map=!shared&&en&&c.published===true&&!S.cached&&!S.admin&&S.profile?.role==='student'&&auth.currentUser?.uid===S.user?.uid?unitMap({courseId:cid,lessons,done,esc}):'';
  return `<div class="card"><h2 style="margin-top:0">${esc(c.title)}<span class="tag">${LV[c.level] || ''}</span></h2>
    <div class="body">${esc(c.description)}</div>${staff?`<div class="mut" data-course-teacher-name><a href="?open=faculty&amp;staff=${staff.id}">${staff.name}</a> · شخصية تعليمية</div>`:typeof c.teacherName==='string'&&c.teacherName.trim()?`<div class="mut" data-course-teacher-name><bdi>${esc(c.teacherName.trim())}</bdi></div>`:''}${c.published?'':'<div class="mut">مسودة، مش ظاهر للطلاب</div>'}
    ${staff&&follow?'<p class="mut">المتابعة بتكون لحساب المدرّس المالك للكورس.</p>':''}${follow} ${sharing.courseButton(c)}
    ${en ? `<div class="bar"><i style="width:${pct}%"></i></div><div class="mut">خلصت ${done.filter(d => lessons.some(l => l.id === d)).length} من ${lessons.length} (${pct}%)</div>${pct === 100 ? `<button class="ok" data-act="cert" data-id="${esc(cid)}" style="margin-top:8px">شهادة الإتمام</button>` : ''}` :
      `<button class="ok" data-act="enroll" data-id="${esc(cid)}" style="margin-top:8px">اشترك مجاناً</button>`}</div>
    ${await courseSaveCard(c,en,shared)}${resourceCard(c, mySt())}${readerRecap(c,lessons,en&&!S.cached&&auth.currentUser?.uid===S.user?.uid)}${map}<h3>الدروس</h3>` +
    (lessons.length ? lessonRows(cid, lessons, done, (l, i) => `<button type="button" class="card click lesson bbb-lesson-action" data-act="lesson" data-id="${esc(cid)}" data-lid="${esc(l.id)}">${episodePosters.has(l.id) ? `<img src="${esc(episodePosters.get(l.id))}" alt="" width="92" height="52" style="object-fit:cover;border-radius:7px;flex:none;margin-inline-end:9px" decoding="async" loading="lazy">` : ''}<span dir="auto" style="flex:1;text-align:start">${i + 1}. ${esc(l.title)}</span><span>${done.includes(l.id) ? '✔' : ''}</span></button>`)
      : '<div class="card mut">لسه مفيش دروس.</div>') +
    (owner ? `<button class="sec" data-act="editcourse" data-id="${esc(cid)}">تعديل الكورس</button>` : '') +
    `<button class="sec back-nav" data-act="nav" data-v="home" style="margin-top:8px">رجوع</button>`;
}
