// English placement test: 40 questions, 8 for each level from A1 to C1.
// To add or change a question edit Q: l = level, q = question, o = options, a = index of the correct answer (0-based).
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
export const Q = [
  { l: 'A1', q: 'She ___ a student.', o: ['am', 'is', 'are', 'be'], a: 1 },
  { l: 'A1', q: 'How ___ are you?', o: ['old', 'years', 'age', 'aged'], a: 0 },
  { l: 'A1', q: 'I ___ breakfast at 7 every day.', o: ['has', 'am have', 'have', 'having'], a: 2 },
  { l: 'A1', q: 'This is my brother. ___ name is Ali.', o: ['He', 'His', 'Him', 'Her'], a: 1 },
  { l: 'A1', q: 'There ___ two books on the table.', o: ['is', 'am', 'be', 'are'], a: 3 },
  { l: 'A1', q: 'What time do you get up? "___ seven o\'clock."', o: ['On', 'At', 'In', 'By'], a: 1 },
  { l: 'A1', q: 'What is the opposite of "big"?', o: ['tall', 'long', 'small', 'old'], a: 2 },
  { l: 'A1', q: 'The book is ___ the table.', o: ['at', 'on', 'to', 'of'], a: 1 },
  { l: 'A2', q: 'Yesterday I ___ to the cinema.', o: ['go', 'gone', 'went', 'going'], a: 2 },
  { l: 'A2', q: 'She is ___ than her sister.', o: ['tall', 'more tall', 'tallest', 'taller'], a: 3 },
  { l: 'A2', q: 'We ___ playing football now.', o: ['is', 'are', 'do', 'have'], a: 1 },
  { l: 'A2', q: 'I haven\'t got ___ money.', o: ['some', 'a', 'any', 'an'], a: 2 },
  { l: 'A2', q: 'Look at those black clouds. It ___ rain.', o: ['goes', 'is going to', 'going', 'will to'], a: 1 },
  { l: 'A2', q: 'He can\'t come ___ he is ill.', o: ['so', 'but', 'or', 'because'], a: 3 },
  { l: 'A2', q: 'How much ___ this T-shirt?', o: ['are', 'is', 'do', 'does'], a: 1 },
  { l: 'A2', q: 'You ___ wear a seat belt in a car. It is the law.', o: ['might', 'can', 'must', 'would'], a: 2 },
  { l: 'B1', q: 'If it rains tomorrow, we ___ at home.', o: ['stay', 'will stay', 'would stay', 'stayed'], a: 1 },
  { l: 'B1', q: 'I have lived here ___ 2019.', o: ['for', 'since', 'during', 'from'], a: 1 },
  { l: 'B1', q: 'This book ___ by millions of people.', o: ['reads', 'is reading', 'is read', 'read'], a: 2 },
  { l: 'B1', q: 'She asked me where ___.', o: ['did I live', 'do I live', 'I do live', 'I lived'], a: 3 },
  { l: 'B1', q: 'I am not used ___ early.', o: ['to get up', 'for getting', 'to getting up', 'with get'], a: 2 },
  { l: 'B1', q: 'He ___ TV when the phone rang.', o: ['watched', 'is watching', 'has watched', 'was watching'], a: 3 },
  { l: 'B1', q: 'You ___ smoke here. It is forbidden.', o: ['don\'t have to', 'mustn\'t', 'might not', 'wouldn\'t'], a: 1 },
  { l: 'B1', q: 'I am looking ___ my keys. I can\'t find them.', o: ['at', 'on', 'for', 'after'], a: 2 },
  { l: 'B2', q: 'If I ___ more time, I would learn Spanish.', o: ['have', 'had', 'would have', 'will have'], a: 1 },
  { l: 'B2', q: 'By next year, she ___ her degree.', o: ['will finish', 'finishes', 'is finishing', 'will have finished'], a: 3 },
  { l: 'B2', q: 'He denied ___ the window.', o: ['break', 'to break', 'breaking', 'broke'], a: 2 },
  { l: 'B2', q: 'I wish I ___ taller.', o: ['am', 'were', 'would be', 'will be'], a: 1 },
  { l: 'B2', q: 'The report, ___ was published last week, caused a big debate.', o: ['who', 'whose', 'what', 'which'], a: 3 },
  { l: 'B2', q: 'Hardly ___ the room when the lights went out.', o: ['he had entered', 'had he entered', 'he entered', 'did he enter'], a: 1 },
  { l: 'B2', q: 'She is very ___ about her new job. She talks about it all day.', o: ['enthusiasm', 'enthuse', 'enthusiastic', 'enthusiastically'], a: 2 },
  { l: 'B2', q: '___ tired, he finished the race.', o: ['Despite being', 'Despite of be', 'Although being', 'In spite he was'], a: 0 },
  { l: 'C1', q: 'Not only ___ the exam, but she also got the highest mark.', o: ['she passed', 'did she pass', 'she did pass', 'passed she'], a: 1 },
  { l: 'C1', q: 'The manager insisted that the report ___ by Friday.', o: ['is finished', 'was finished', 'be finished', 'will finished'], a: 2 },
  { l: 'C1', q: 'I would rather you ___ anything about it for now.', o: ['don\'t say', 'didn\'t say', 'won\'t say', 'not say'], a: 1 },
  { l: 'C1', q: 'The new policy has far-reaching ___ for small businesses.', o: ['implementations', 'implications', 'implying', 'implicates'], a: 1 },
  { l: 'C1', q: 'He managed to ___ his argument with strong evidence.', o: ['back out', 'back down', 'back off', 'back up'], a: 3 },
  { l: 'C1', q: 'Had I known about the delay, I ___ earlier.', o: ['would leave', 'would have left', 'will have left', 'had left'], a: 1 },
  { l: 'C1', q: 'The results were ___ with our expectations. We had predicted something very different.', o: ['in keeping', 'on par', 'in tune', 'at odds'], a: 3 },
  { l: 'C1', q: 'It is high time the government ___ action.', o: ['takes', 'took', 'will take', 'has taken'], a: 1 }
];
export const GN = Q.length;
Q.push(
  {"sec":"reading","tx":"Last month, a new library opened in our town. It is called Green Corner Library, and it is in an old school building near the park. The library is open from nine in the morning to eight in the evening, every day except Friday. Children can borrow up to five books at a time, and adults can borrow ten. There is also a quiet room for studying and a small cafe where students can buy tea and sandwiches. On Saturdays, volunteers read stories to young children at ten o'clock. Membership is free for students, but other people pay twenty pounds a year.","au":null,"q":"Where is Green Corner Library?","o":["In a new shopping centre","In an old school building","Inside the park","Next to a cafe"],"a":1},
  {"sec":"reading","tx":"Last month, a new library opened in our town. It is called Green Corner Library, and it is in an old school building near the park. The library is open from nine in the morning to eight in the evening, every day except Friday. Children can borrow up to five books at a time, and adults can borrow ten. There is also a quiet room for studying and a small cafe where students can buy tea and sandwiches. On Saturdays, volunteers read stories to young children at ten o'clock. Membership is free for students, but other people pay twenty pounds a year.","au":null,"q":"When is the library closed?","o":["On Saturdays","On Sundays","On Fridays","In the evening"],"a":2},
  {"sec":"reading","tx":"Last month, a new library opened in our town. It is called Green Corner Library, and it is in an old school building near the park. The library is open from nine in the morning to eight in the evening, every day except Friday. Children can borrow up to five books at a time, and adults can borrow ten. There is also a quiet room for studying and a small cafe where students can buy tea and sandwiches. On Saturdays, volunteers read stories to young children at ten o'clock. Membership is free for students, but other people pay twenty pounds a year.","au":null,"q":"Who does not pay for membership?","o":["Adults","Teachers","Parents","Students"],"a":3},
  {"sec":"reading","tx":"Many people believe that everyone needs exactly eight hours of sleep, but scientists say the truth is more complicated. Some people feel fresh after seven hours, while others need nine. What matters is not only how long we sleep but also how well we sleep. Using a phone in bed is one of the main reasons for poor sleep, because the bright screen tells the brain that it is still daytime. Researchers also found that students who go to bed at the same time every night usually do better in exams than those who change their routine, even when they sleep for the same total number of hours. So instead of counting hours, it may be wiser to build a steady habit and keep screens away from the bed.","au":null,"q":"What do scientists say about eight hours of sleep?","o":["Everyone needs exactly eight hours","Nine hours is always the best","The amount people need is different from person to person","Seven hours is too little for everybody"],"a":2},
  {"sec":"reading","tx":"Many people believe that everyone needs exactly eight hours of sleep, but scientists say the truth is more complicated. Some people feel fresh after seven hours, while others need nine. What matters is not only how long we sleep but also how well we sleep. Using a phone in bed is one of the main reasons for poor sleep, because the bright screen tells the brain that it is still daytime. Researchers also found that students who go to bed at the same time every night usually do better in exams than those who change their routine, even when they sleep for the same total number of hours. So instead of counting hours, it may be wiser to build a steady habit and keep screens away from the bed.","au":null,"q":"Why is using a phone in bed a problem?","o":["It makes loud noises","Its light makes the brain think it is still day","It makes people eat more","It gets very hot"],"a":1},
  {"sec":"reading","tx":"Many people believe that everyone needs exactly eight hours of sleep, but scientists say the truth is more complicated. Some people feel fresh after seven hours, while others need nine. What matters is not only how long we sleep but also how well we sleep. Using a phone in bed is one of the main reasons for poor sleep, because the bright screen tells the brain that it is still daytime. Researchers also found that students who go to bed at the same time every night usually do better in exams than those who change their routine, even when they sleep for the same total number of hours. So instead of counting hours, it may be wiser to build a steady habit and keep screens away from the bed.","au":null,"q":"What is the writer's main advice?","o":["Sleep more at weekends","Count the hours very carefully","Study late at night","Keep a steady bedtime routine and keep screens away from bed"],"a":3},
  {"sec":"listening","tx":null,"au":"https://github.com/mohamed-mansour106/bit-by-bit/releases/download/p8t1-videos/1-placement-listening-1.mp3","q":"What time does the match start?","o":["5:00","4:30","7:00","6:00"],"a":3},
  {"sec":"listening","tx":null,"au":"https://github.com/mohamed-mansour106/bit-by-bit/releases/download/p8t1-videos/1-placement-listening-1.mp3","q":"Where will they meet?","o":["At the stadium","Outside the metro station","In the bookshop","At Sara's house"],"a":1},
  {"sec":"listening","tx":null,"au":"https://github.com/mohamed-mansour106/bit-by-bit/releases/download/p8t1-videos/1-placement-listening-1.mp3","q":"What will Adam bring?","o":["Sandwiches","Water","Tickets","Nothing"],"a":0},
  {"sec":"listening","tx":null,"au":"https://github.com/mohamed-mansour106/bit-by-bit/releases/download/p8t1-videos/2-placement-listening-2.mp3","q":"Why has the space show changed its time?","o":["Because of bad weather","Because there are too many visitors","Because of a technical problem","Because the guide is late"],"a":2},
  {"sec":"listening","tx":null,"au":"https://github.com/mohamed-mansour106/bit-by-bit/releases/download/p8t1-videos/2-placement-listening-2.mp3","q":"Who can join the robot workshop?","o":["All visitors","Teachers only","Children under eight","Children from eight to twelve"],"a":3},
  {"sec":"listening","tx":null,"au":"https://github.com/mohamed-mansour106/bit-by-bit/releases/download/p8t1-videos/2-placement-listening-2.mp3","q":"Where is lunch if it rains?","o":["In the garden cafe","On the second floor","Outside the museum","In the main hall"],"a":3}
);
Q.slice(GN).forEach((x, i) => { x.l = ['A2', 'A2', 'A2', 'B2', 'B2', 'B2', 'A2', 'A2', 'A2', 'B1', 'B1', 'B1'][i]; });
const INFO = {
  'Pre-A1': ['مبتدئ جداً', 'محتاج تبدأ من الأساسيات: الحروف والكلمات والجمل البسيطة. ابدأ بقسم تأسيس.'],
  A1: ['مبتدئ', 'بتفهم جمل بسيطة جداً وبتعرّف بنفسك. كمّل بقسم ابتدائي، وركز على الأزمنة البسيطة والمفردات اليومية.'],
  A2: ['أساسي', 'بتتكلم عن حاجات يومية وبتكتب جمل قصيرة. ممكن تبدأ بكورسات الأول والتاني الإعدادي.'],
  B1: ['متوسط', 'بتتعامل مع أغلب المواقف اليومية وبتكتب نصوص بسيطة. كورسات التالت الإعدادي والأولى الثانوي مناسبة ليك.'],
  B2: ['فوق المتوسط', 'بتفهم نصوص معقدة وبتتكلم بطلاقة نسبية. جرب كورسات الثانوي ومهارات اللغة.'],
  C1: ['متقدم', 'مستواك قوي جداً. ركز على الدقة والأسلوب وعلى المهارات المتقدمة.']
};
export function examNew() { return { i: 0, picks: [], done: false }; }
export function examPick(ex, oi) {
  ex.picks[ex.i] = oi;
  if (ex.i + 1 >= Q.length) ex.done = true; else ex.i++;
}
export function examBack(ex) { if (ex.i > 0) { ex.i--; ex.picks.length = ex.i; } }
export function examResult(ex) {
  const per = {};
  for (const L of LEVELS) { const idx = Q.map((x, i) => x.l === L ? i : -1).filter(i => i >= 0); per[L] = { n: idx.length, ok: idx.filter(i => ex.picks[i] === Q[i].a).length }; }
  let level = 'Pre-A1';
  for (let k = 0; k < LEVELS.length; k++) {
    const L = LEVELS[k];
    const pass = per[L].ok / per[L].n >= 0.6 && LEVELS.slice(0, k).every(m => per[m].ok / per[m].n >= 0.5);
    if (pass) level = L; else break;
  }
  const total = LEVELS.reduce((s, L) => s + per[L].ok, 0);
  const skills = {};
  for (const k of ['reading', 'listening']) { const idx = Q.map((x, i) => x.sec === k ? i : -1).filter(i => i >= 0); skills[k] = { n: idx.length, ok: idx.filter(i => ex.picks[i] === Q[i].a).length }; }
  return { per, level, total, skills };
}
const audioCopies=Object.freeze({
  'https://github.com/mohamed-mansour106/bit-by-bit/releases/download/p8t1-videos/1-placement-listening-1.mp3': ['./placement-listening-1-f20c4d93.mp3',327405],
  'https://github.com/mohamed-mansour106/bit-by-bit/releases/download/p8t1-videos/2-placement-listening-2.mp3': ['./placement-listening-2-5dd76022.mp3',316077]
});
export async function offlineExamReady(){
  try{return (await Promise.all(Object.values(audioCopies).map(async ([path,bytes])=>{const r=await caches.match(new URL(path,location.href).href);return r?.ok===true&&Number(r.headers.get('content-length'))===bytes&&/^audio\/(mpeg|mp3)$/i.test(r.headers.get('content-type')||'');}))).every(Boolean);}catch{return false;}
}
const audioPlayback=new Map();
async function localAudio(source){
  if(audioPlayback.has(source))return audioPlayback.get(source);
  const [path,bytes]=audioCopies[source]||[];if(!path)return null;
  const load=(async()=>{try{const r=await caches.match(new URL(path,location.href).href),data=await r?.arrayBuffer();if(data?.byteLength!==bytes)return null;return URL.createObjectURL(new Blob([data],{type:'audio/mpeg'}));}catch{return null;}})();
  audioPlayback.set(source,load);if(!await load)audioPlayback.delete(source);return load;
}
export async function examView(S, esc, offline=false) {
  const unavailable='<div class="card mut" role="status">ملفات الاستماع لسه ما اتحفظتش. افتح التطبيق بالنت وجرب تاني قبل ما تبدأ الاختبار أوفلاين.</div>';
  const banner=offline?'<div class="card mut" role="status" data-exam-offline>الاختبار والصوت محفوظين على الجهاز. النتيجة محلية.</div>':'';
  const resultKey=S.user?.uid?'bbb_exam_'+S.user.uid:null;
  if(offline&&!await offlineExamReady())return unavailable;
  const ex = S.ex;
  if (!ex) {
    let last = ''; try { const r = JSON.parse((resultKey&&localStorage.getItem(resultKey))||(!offline&&localStorage.getItem('bbb_exam'))||'null'); if (r) last = `<div class="mut">آخر نتيجة ليك: ${esc(r.level)} (${r.total} من ${Q.length})</div>`; } catch (e) { /* no saved result */ }
    return banner+`<h2>📝 English Exam</h2><div class="card"><b>اختبار تحديد مستواك في الإنجليزي</b><div class="body">${GN} سؤال قواعد ومفردات بتتدرج من سهل لصعب (من A1 لحد C1)، وبعدهم قسم قراءة (نصين) وقسم استماع (مقطعين صوت). اختار الإجابة الصح لكل سؤال، ومفيش وقت محدد. في الآخر هتعرف مستواك بحسب CEFR وإيه الكورسات المناسبة ليك.</div>${last}<button style="display:block;margin:14px auto 0" data-act="examstart">ابدأ الاختبار</button></div><button class="sec back-nav" data-act="nav" data-v="home" data-reset="1" style="margin-top:8px">رجوع للأقسام</button>`;
  }
  if (ex.done) {
    const r = examResult(ex);
    try { if(resultKey)localStorage.setItem(resultKey, JSON.stringify({ level: r.level, total: r.total })); } catch (e) { /* ignore */ }
    const inf = INFO[r.level];
    const rows = LEVELS.map(L => `<div class="row" style="justify-content:space-between"><span>${L}</span><span>${r.per[L].ok} من ${r.per[L].n}</span></div>`).join('');
    return banner+`<h2>📝 نتيجة الاختبار</h2><div class="card"><div class="msg good" style="text-align:center;font-size:20px">مستواك: <b>${esc(r.level)}</b> (${esc(inf[0])})</div><div class="body">${esc(inf[1])}</div><div class="mut">الدرجة الكلية: ${r.total} من ${Q.length}</div></div><div class="card"><h3 style="margin-top:0">تفاصيل كل مستوى</h3>${rows}</div><div class="card"><h3 style="margin-top:0">مهارات القراءة والاستماع</h3><div class="row" style="justify-content:space-between"><span>📖 القراءة</span><span>${r.skills.reading.ok} من ${r.skills.reading.n}</span></div><div class="row" style="justify-content:space-between"><span>🎧 الاستماع</span><span>${r.skills.listening.ok} من ${r.skills.listening.n}</span></div><div class="mut">المستوى محسوب من كل الأسئلة (قواعد وقراءة واستماع). لو درجة القراءة أو الاستماع أقل من نص، اشتغل عليهم بقسم مهارات اللغة.</div></div><button data-act="examstart" style="display:block;margin:10px auto">اعمل الاختبار تاني</button><button class="sec" data-act="nav" data-v="home" data-reset="1" style="display:block;margin:6px auto">اختار كورس مناسب</button>`;
  }
  const q = Q[ex.i], pct = Math.round(ex.i / Q.length * 100), audioUrl=q.au?(offline?await localAudio(q.au):q.au):null;
  if(q.au&&!audioUrl)return unavailable;
  return banner+`<h2>📝 English Exam</h2><div class="mut">سؤال ${ex.i + 1} من ${Q.length}</div><div style="background:#2b3646;border-radius:6px;height:8px;margin:6px 0 12px"><div style="background:#4cc38a;height:8px;border-radius:6px;width:${pct}%"></div></div><div class="card">${q.sec ? `<div class="mut">${q.sec === 'reading' ? '📖 قسم القراءة: اقرا النص وجاوب' : '🎧 قسم الاستماع: اسمع المقطع (تقدر تسمعه أكتر من مرة) وجاوب'}</div>` : ''}${q.tx ? `<div dir="ltr" style="text-align:left;background:#1d2733;border-radius:8px;padding:10px;margin:8px 0;line-height:1.6">${esc(q.tx)}</div>` : ''}${audioUrl ? `<audio controls preload="auto" src="${esc(audioUrl)}" style="width:100%;margin:8px 0"></audio>` : ''}<div dir="ltr" style="text-align:left;font-size:18px;margin-bottom:10px"><b>${esc(q.q)}</b></div>` +
    q.o.map((t, oi) => `<button class="sec" dir="ltr" data-act="exampick" data-i="${oi}" style="display:block;width:100%;text-align:left;margin:6px 0">${esc(t)}</button>`).join('') + `</div>` +
    (ex.i > 0 ? `<button class="sec back-nav" data-act="examback">السؤال اللي فات</button>` : '');
}
