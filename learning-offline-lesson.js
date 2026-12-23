export function savedLessonView(r,{esc,player,dlg}){
    if(!r)return '<div class="card">الدرس ده مش محفوظ. افتحه وأنت متصل بالنت الأول.</div>';
    return `<div role="status" class="card" style="border-color:#ba8c38"><b>أوفلاين: بتقرأ نسخة محفوظة</b><div class="mut">هنحدّث الدرس لما الاتصال بالسيرفر يرجع.</div></div><div class="mut" dir="auto">${esc(r.courseTitle)}</div><h2 dir="auto">${esc(r.lessonTitle)}</h2>${player(r)}${dlg(r.dialogue)}<div class="card body">${esc(r.body)}</div>${savedQuestions(r,esc)}<button class="sec back-nav" data-act="nav" data-v="offline">كل الدروس المحفوظة</button>`;
  }

function savedQuestions(r,esc){return r.questions.length?`<div class="card"><h3>أسئلة للمراجعة</h3><div class="mut">اختار إجاباتك للمراجعة. التصحيح وتسجيل النتيجة محتاجين نت. اختياراتك مش بتتحفظ.</div>${r.questions.map((q,i)=>`<fieldset class="qq" dir="auto" style="min-width:0;margin:8px 0;padding:8px;border:1px solid var(--line);border-radius:8px"><legend dir="auto">${i+1}. ${esc(q.q)}</legend>${q.opts.map((o,j)=>`<label class="opt" style="display:flex;gap:8px;align-items:center"><input type="radio" name="offline-review-${i}" value="${j}"> <bdi>${esc(o)}</bdi></label>`).join('')}</fieldset>`).join('')}</div>`:'';}
export function offlineQuizView(r,esc){
  if(!r?.questions?.length)return '<div class="card">أسئلة الدرس ده لسه مش محفوظة. احفظ الكورس أو افتح الدرس بالنت الأول.</div>';
  return `<div class="card" data-offline-quiz><h2 dir="auto">${esc(r.lessonTitle)}</h2><p class="mut">دي مراجعة أوفلاين، مش تسليم اختبار.</p></div>${savedQuestions(r,esc)}<button type="button" class="sec back-nav" data-act="offlineOpen" data-id="${esc(r.cid)}" data-lid="${esc(r.lid)}">رجوع للدرس</button>`;
}
