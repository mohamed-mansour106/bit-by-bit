export async function view({S,getTeacherPage,authorized,mine,list,col,liveSession,legacyRows,rememberQuiz,heading,coursePicker,option,quizQuestion,formNote,esc}) {
      const uid = await getTeacherPage('teacherquiz'); if (!uid) return authorized;
      const p = S.p, cs = await mine(uid), cid=cs.some(c=>c.id===p.course) ? p.course : cs[0]?.id;
      const ls = cid ? (await list(col('courses',cid,'lessons'))).sort((a,b)=>(a.order||0)-(b.order||0)) : [];
      const l = ls.find(x=>x.id===p.lesson) || ls[0];
      if (!liveSession(uid) || S.p!==p) return '';
      const original=String(l?.quizText || ''), rows = legacyRows(original);
      rememberQuiz(l ? {uid,cid,lid:l.id,original} : undefined);
      const pick = cs.length ? `<div class="card"><form class="dash-pickers">${coursePicker(cs,cid,'quizCourse')}${ls.length ? `<label>الدرس<select name="quizLesson" dir="auto">${ls.map(x=>option(x.id,x.title,l.id)).join('')}</select></label>` : '<p class="mut">الكورس ده لسه مفيهوش دروس.</p>'}</form></div>` : '<div class="card mut">اعمل كورس وفيه درس الأول.</div>';
      const editor = l ? (rows ? `<div class="card">${original ? '<p class="dash-note">الدرس ده فيه اختبار بالفعل. الحفظ هيعدّل نفس الاختبار، مش هيعمل نسخة تانية.</p>' : ''}<form data-form="teacherQuizSave"><div class="dash-questions">${(rows.length ? rows : [undefined]).map(quizQuestion).join('')}</div>${formNote}<div class="row"><button type="submit">حفظ الاختبار</button><button type="button" class="sec" data-act="quizAddQuestion">+ سؤال</button><button type="button" class="sec" data-act="quizAddEssay">+ سؤال مقالي</button></div><p class="mut">الطالب لازم يكون مشترك في الكورس عشان يحل.</p></form></div>` : `<div class="card">صيغة الاختبار القديم مش مناسبة للمحرر ده. افتح محرر الدرس عشان تعدّله من غير ما يفقد حاجة.<button class="sec" data-act="editlesson" data-id="${esc(cid)}" data-lid="${esc(l.id)}">افتح محرر الدرس</button></div>`) : '';
      return heading('إضافة اختبار') + pick + editor;
    }
