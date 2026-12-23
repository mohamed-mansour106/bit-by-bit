export async function view({getSelf,authorized,list,col,get,doc,esc}) {
      const uid=getSelf(); if (!uid) return authorized;
      const settings=await list(col('studentTeacherFollows',uid,'teachers'));
      const rows=await Promise.all(settings.map(async s => {
        let label='مدرس (الكورس مش متاح)';
        try { const cs=await get(doc('courses',s.courseId)); if(cs.data()?.teacherUid===s.id) label=cs.data().teacherName || label; } catch(e) { if(e.code!=='permission-denied') throw e; }
        return `<div class="card"><bdi dir="auto"><b>${esc(label)}</b></bdi><div class="row" style="margin-top:8px"><button class="sec" data-act="followManage" data-id="${esc(s.id)}">اخفي اسمي</button><button class="del" data-act="followRemove" data-id="${esc(s.id)}">إلغاء المتابعة</button></div></div>`;
      }));
      return '<h2>المدرسون اللي بتتابعهم</h2>' + (rows.join('') || '<div class="card mut">لسه مش بتتابع مدرسين. تقدر تتابع المدرس من صفحة الكورس.</div>');
    }
