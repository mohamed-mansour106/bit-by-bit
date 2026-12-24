import {lessonPopupForm} from './teacher-popups.js?v=1';
export async function vEdit({S,F,db,lessonsOf,sharing,esc,secOpts,grOpts,stChecks,ownedCourse,GR,SUBJ}) {
  const cid = S.p.id;
  const c=await ownedCourse(cid,'editcourse');
  if(!c)return '<div class="card mut">الكورس مش متاح للتعديل.</div>';
  const ls = await lessonsOf(cid);
  const sel = v => c.level === v ? 'selected' : '';
  const term=String(c.term??'');
  return `<h2>تعديل الكورس</h2>${sharing.courseButton({...c,id:cid})}<form class="card" data-form="saveCourseTerm" data-id="${esc(cid)}" data-term="${esc(term)}"><label for="bbb-course-term">الترم الدراسي</label><select id="bbb-course-term" name="courseTerm" required><option value="" ${!['1','2','na'].includes(term)?'selected':''}>غير محدد</option><option value="1" ${term==='1'?'selected':''}>الترم الأول</option><option value="2" ${term==='2'?'selected':''}>الترم الثاني</option><option value="na" ${term==='na'?'selected':''}>غير مرتبط بترم دراسي</option></select><button class="sec" type="submit">احفظ الترم</button></form><div class="card"><form data-form="savecourse" data-id="${esc(cid)}"><label>العنوان</label><input name="title" required maxlength="80" value="${esc(c.title)}"><label>الوصف</label><textarea name="description" required maxlength="1000">${esc(c.description)}</textarea>
    <input type="hidden" name="subject" value="${esc(c.subject || 'english')}"><label>القسم</label><select name="section" required>${secOpts(c.section)}</select><label>الصف</label><select name="grade" required>${grOpts(c.section, c.grade)}</select><label>المستوى</label><select name="level"><option value="beginner" ${sel('beginner')}>مبتدئ</option><option value="intermediate" ${sel('intermediate')}>متوسط</option><option value="advanced" ${sel('advanced')}>متقدم</option></select>
    <label>يظهر لطلاب مدارس (من غير اختيار = الكل)</label>${stChecks(c.schoolTypes)}
    <label class="chk"><input type="checkbox" name="published" ${c.published ? 'checked' : ''}> منشور للطلاب</label><div class="row" style="margin-top:8px"><button type="submit">حفظ</button><button type="button" class="del" data-act="delcourse" data-id="${esc(cid)}">مسح الكورس</button></div></form></div>
    <h3>الدروس</h3>` + ls.map(l => `<div class="card lesson"><span>${l.order}. ${esc(l.title)}</span><span class="row"><button class="sec sm" data-act="editlesson" data-id="${esc(cid)}" data-lid="${esc(l.id)}">تعديل</button><button class="del sm" data-act="dellesson" data-id="${esc(cid)}" data-lid="${esc(l.id)}">مسح</button></span></div>`).join('') +
    `<button type="button" data-act="openLessonEditor" data-id="${esc(cid)}">إضافة درس</button>` + lessonPopupForm(cid,c,Math.max(0,...ls.map(l=>Number(l.order)||0))+1,esc,GR[c.section],SUBJ[c.subject||'english']||c.subject) + `<button class="sec" data-act="course" data-id="${esc(cid)}" style="margin-top:8px">شوف الكورس</button>`;
}
