export async function quizView({S,F,db,eid,esc,parseQuiz,loadQuizAccess,essayPaused=false}) {
  const {id:cid,lid}=S.p; const access=await loadQuizAccess(cid,lid);
  if(!access)return '<div class="card mut">اشترك في الكورس علشان تحل الاختبار.</div><button class="sec back-nav" data-act="learningParent">رجوع للدرس</button>';
  const {c,l,viewer,stillHere}=access;
  const pr=await F.getDocFromServer(F.doc(db,'progress',eid(cid)));
  if(!stillHere()||viewer!==S.user?.uid)return '';
  const quiz=parseQuiz(l.quizText),enrolled=true;
  if(!quiz.length)return '<div class="card mut">الدرس ده مفيهوش اختبار.</div><button class="sec back-nav" data-act="learningParent">رجوع للدرس</button>';
  const last = pr.exists() && pr.data().quizzes ? pr.data().quizzes[lid] : null;
  const R = S.quizRes && S.quizRes.lid === lid && S.quizRes.cid === cid ? S.quizRes : null;
  const essayRes = (qi) => R && Array.isArray(R.essays) ? R.essays.find(e => e.qi === qi) : null;
  let quizHtml = '';
  if (quiz.length) {
    quizHtml = `<div class="card"><h3 style="margin-top:0">اختبار قصير</h3>` + (R ? `<div class="msg ${R.score * 2 >= (R.total || quiz.length) ? "good" : ""}">نتيجتك ${R.score} من ${R.total || quiz.length}</div>` : (last ? `<div class="mut">آخر نتيجة: ${last.score} من ${last.total}</div>` : '')) +
      quiz.map((x, qi) => x.essay ? `<div class="qq" dir="auto"><b>${qi + 1}. ${esc(x.q)}</b>
        ${essayPaused ? `<div class="msg" style="margin:6px 0;font-size:13px">السؤال المكتوب متوقف مؤقتًا مش بيتحسب في النتيجة دلوقتي.</div>` : `<div class="mut" style="font-size:12.5px;margin:4px 0 6px">إجابة مكتوبة — بتتصحح آليًا، وتاخد ملاحظات على الأخطاء</div>`}
        ${essayPaused ? '' : ''}
        ${essayPaused ? '' : `<textarea name="e${qi}" rows="4" dir="ltr" ${R ? 'disabled' : ''} placeholder="Write your answer in English…" style="width:100%;border-radius:10px;padding:10px;font-family:inherit;font-size:14.5px;line-height:1.7;text-align:left;background:transparent;color:inherit;border:1px solid currentColor;opacity:.95">${R ? esc(R.picks[qi] || '') : ''}</textarea>`}
        ${(() => { const e = essayRes(qi); if (!e) return '';
          if (e.error) return `<div class="mut" style="margin-top:8px">مقدرتش أصحح الإجابة دي، جرّب تبعت تاني.</div>`;
          const cls = e.ok ? 'good' : '';
          return `<div class="msg ${cls}" style="margin-top:8px">التصحيح الآلي: ${e.score != null ? e.score + ' من 10' : '—'}${e.verdict ? ' · ' + esc(e.verdict) : ''}</div>` +
            (e.corrected ? `<div style="margin-top:10px"><b style="font-size:13px">الصيغة الأحسن:</b><div dir="ltr" class="mut" style="text-align:left;margin-top:4px;font-size:14px;line-height:1.8;white-space:pre-wrap">${esc(e.corrected)}</div></div>` : '') +
            (e.mistakes && e.mistakes.length ? `<div style="margin-top:8px"><b style="font-size:13px">الأخطاء:</b>` + e.mistakes.slice(0, 6).map(m => `<div style="border-right:3px solid rgba(220,38,38,.55);padding:5px 10px;margin-top:6px;font-size:13.5px"><span dir="ltr" style="text-decoration:line-through;opacity:.75">${esc(m.wrong)}</span> <span dir="ltr" style="font-weight:700">→ ${esc(m.right)}</span><div class="mut" style="font-size:12.5px;margin-top:3px">${esc(m.why)}</div></div>`).join('') + `</div>` : '') +
            (e.tip ? `<div class="msg good" style="margin-top:8px;font-size:13.5px">${esc(e.tip)}</div>` : '');
        })()}
      </div>` + (R && x.explain ? `<div class="card" style="margin-top:8px;padding:9px 11px;font-size:13.5px;line-height:1.75;border-right:3px solid #0f766e"><b>شرح الإجابة:</b> ${esc(x.explain)}</div>` : '') : `<div class="qq" dir="auto"><b>${qi + 1}. ${esc(x.q)}</b>` + x.opts.map((o, oi) => {
        const mark = R ? (oi === x.a ? ' right' : (R.picks[qi] === oi ? ' wrong' : '')) : '';
        return `<label dir="auto" class="opt${mark}"><input type="radio" name="q${qi}" value="${oi}" ${R && R.picks[qi] === oi ? 'checked' : ''} ${R ? 'disabled' : ''}> ${esc(o.t)}</label>`;
      }).join('') + (R && x.explain ? `<div class="card" style="margin-top:8px;padding:9px 11px;font-size:13.5px;line-height:1.75;border-right:3px solid #0f766e"><b>شرح الإجابة:</b> ${esc(x.explain)}</div>` : '') + `</div>`).join('') +
      (enrolled ? (R ? `<button style="display:block;margin:14px auto 0" class="sec" data-act="retryquiz" data-id="${esc(cid)}" data-lid="${esc(lid)}">جرب تاني</button>` : `<button style="display:block;margin:14px auto 0" data-act="submitquiz" data-id="${esc(cid)}" data-lid="${esc(lid)}">شوف النتيجة</button>`) : '<div class="mut">اشترك في الكورس علشان تحل الاختبار.</div>') + `</div>`;
  }
  return `<div class="mut">${esc(c.title)}</div><h2 dir="auto">${esc(l.title)}</h2>${quizHtml}<button class="sec back-nav" data-act="learningParent">رجوع للدرس</button>`;
}
