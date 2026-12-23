export async function quizView({S,F,db,eid,esc,parseQuiz,loadQuizAccess}) {
  const {id:cid,lid}=S.p; const access=await loadQuizAccess(cid,lid);
  if(!access)return '<div class="card mut">اشترك في الكورس علشان تحل الاختبار.</div><button class="sec back-nav" data-act="learningParent">رجوع للدرس</button>';
  const {c,l,viewer,stillHere}=access;
  const pr=await F.getDocFromServer(F.doc(db,'progress',eid(cid)));
  if(!stillHere()||viewer!==S.user?.uid)return '';
  const quiz=parseQuiz(l.quizText),enrolled=true;
  if(!quiz.length)return '<div class="card mut">الدرس ده مفيهوش اختبار.</div><button class="sec back-nav" data-act="learningParent">رجوع للدرس</button>';
  const last = pr.exists() && pr.data().quizzes ? pr.data().quizzes[lid] : null;
  const R = S.quizRes && S.quizRes.lid === lid && S.quizRes.cid === cid ? S.quizRes : null;
  let quizHtml = '';
  if (quiz.length) {
    quizHtml = `<div class="card"><h3 style="margin-top:0">اختبار قصير</h3>` + (R ? `<div class="msg ${R.score * 2 >= quiz.length ? "good" : ""}">نتيجتك ${R.score} من ${quiz.length}</div>` : (last ? `<div class="mut">آخر نتيجة: ${last.score} من ${last.total}</div>` : '')) +
      quiz.map((x, qi) => `<div class="qq" dir="auto"><b>${qi + 1}. ${esc(x.q)}</b>` + x.opts.map((o, oi) => {
        const mark = R ? (oi === x.a ? ' right' : (R.picks[qi] === oi ? ' wrong' : '')) : '';
        return `<label dir="auto" class="opt${mark}"><input type="radio" name="q${qi}" value="${oi}" ${R && R.picks[qi] === oi ? 'checked' : ''} ${R ? 'disabled' : ''}> ${esc(o.t)}</label>`;
      }).join('') + `</div>`).join('') +
      (enrolled ? (R ? `<button style="display:block;margin:14px auto 0" class="sec" data-act="retryquiz" data-id="${esc(cid)}" data-lid="${esc(lid)}">جرب تاني</button>` : `<button style="display:block;margin:14px auto 0" data-act="submitquiz" data-id="${esc(cid)}" data-lid="${esc(lid)}">شوف النتيجة</button>`) : '<div class="mut">اشترك في الكورس علشان تحل الاختبار.</div>') + `</div>`;
  }
  return `<div class="mut">${esc(c.title)}</div><h2 dir="auto">${esc(l.title)}</h2>${quizHtml}<button class="sec back-nav" data-act="learningParent">رجوع للدرس</button>`;
}
