import {lessonForm} from './learning-lesson-form.js?v=1';
export async function vEditLesson({S,F,db,esc,ownedCourse}) {
  const { id: cid, lid } = S.p;
  if(!await ownedCourse(cid,'editlesson'))return '<div class="card mut">الدرس مش متاح للتعديل.</div>';
  const snapshot=await F.getDocFromServer(F.doc(db,'courses',cid,'lessons',lid));
  const l=snapshot.exists()?{...snapshot.data(),id:lid}:null;
  return '<h2>تعديل الدرس</h2>' + (l ? lessonForm(cid,l,undefined,esc) : '<div class="card">الدرس مش موجود.</div>') + `<button class="sec back-nav" data-act="editcourse" data-id="${esc(cid)}">رجوع للكورس</button>`;
}
