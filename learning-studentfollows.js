export async function view({getSelf,authorized,list,col,get,doc,esc}) {
      const uid=getSelf(); if (!uid) return authorized;
      const settings=await list(col('studentTeacherFollows',uid,'teachers'));
      const rows=await Promise.all(settings.map(async s => {
        let label='مدرس (الكورس مش متاح)', listed=false;
        try {const directory=await get(doc('bbbTeacherDirectory',s.id));if(typeof directory.data()?.name==='string'){label=directory.data().name;listed=true;}}catch(_){/* Old follows still work without the directory. */}
        if(!listed&&s.courseId)try{const cs=await get(doc('courses',s.courseId));if(cs.data()?.teacherUid===s.id)label=cs.data().teacherName||label;}catch(e){if(e.code!=='permission-denied')throw e;}
        const name=`<bdi dir="auto"><b>${esc(label)}</b></bdi>`;
        return `<div class="card">${listed?`<a href="?teacher=${esc(s.id)}">${name}</a>`:name}<div class="row" style="margin-top:8px"><button class="sec" data-act="followManage" data-id="${esc(s.id)}">اخفي اسمي</button><button class="del" data-act="followRemove" data-id="${esc(s.id)}">إلغاء المتابعة</button></div></div>`;
      }));
      return '<h2>المدرسون اللي بتتابعهم</h2>' + (rows.join('') || '<div class="card mut">لسه مش بتتابع مدرسين. تقدر تتابع المدرس من صفحته أو من صفحة الكورس.</div>');
    }
