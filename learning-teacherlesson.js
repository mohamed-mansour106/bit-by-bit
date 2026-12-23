export async function view({getTeacherPage,authorized,mine,heading,coursePicker,nav}) {
      const uid=await getTeacherPage('teacherlesson'); if (!uid) return authorized;
      const cs=await mine(uid);
      return heading('إضافة درس') + (cs.length ? `<div class="card"><form data-form="teacherLessonPick">${coursePicker(cs,'')}<button type="submit">افتح فورم الدرس الجديد</button></form></div>` : `<div class="card mut">اعمل كورس الأول عشان تضيف درس.</div>${nav('teach','رجوع للتدريس','sec back-nav')}`);
    }
