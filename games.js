// ألعاب Bit by Bit التعليمية - مربوطة بمنهج كل وحدة.
// كل وحدة فيها: كلمات (إنجليزي/عربي)، جمل، قطعة قراءة بأسئلة، وأسئلة جرامر.
// المحتوى بصياغتنا ومبني على وحدات كتاب الوزارة (Prep 2, Term 1).
// عشان تضيف وحدة جديدة: زوّد عنصر في GDATA بنفس الشكل.

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const GAMES = [
  { id: 'match', ar: 'مطابقة الكلمات', icon: '🃏', desc: 'افتح الكروت وطابق الكلمة الإنجليزية بمعناها.' },
  { id: 'listen', ar: 'اسمع واختار', icon: '🎧', desc: 'اسمع الكلمة واختار معناها الصح.' },
  { id: 'sentence', ar: 'رتب الجملة', icon: '🧩', desc: 'رتب كلمات الجملة بالشكل الصحيح.' },
  { id: 'race', ar: 'تحدي السرعة', icon: '⏱️', desc: 'جاوب على أسئلة الوحدة قبل ما الوقت يخلص.' },
  { id: 'scramble', ar: 'خمن الكلمة', icon: '🔤', desc: 'رتب حروف الكلمة من معناها.' },
  { id: 'read', ar: 'اقرأ وأجب', icon: '📖', desc: 'اقرأ القطعة القصيرة وجاوب على الأسئلة.' }
];

export const GDATA = [
  {
    key: 'prep-g2-u1', sec: 'prep', grade: 'الصف التاني الإعدادي', unit: 1, title: 'Gen Alpha',
    words: [
      { en: 'generation', ar: 'جيل' }, { en: 'digital native', ar: 'مواليد عصر التكنولوجيا' },
      { en: 'trend', ar: 'صيحة / اتجاه' }, { en: 'emoji', ar: 'رمز تعبيري' },
      { en: 'meme', ar: 'صورة ساخرة' }, { en: 'screen time', ar: 'وقت الشاشة' },
      { en: 'balance', ar: 'توازن' }, { en: 'connect', ar: 'يتواصل' },
      { en: 'digital habits', ar: 'عادات رقمية' }, { en: 'smartphone', ar: 'هاتف ذكي' },
      { en: 'include', ar: 'يشمل' }, { en: 'in common', ar: 'مشترك' }
    ],
    sentences: [
      { ar: 'جيل ألفا بيقضي ساعات على الشاشات', w: ['Gen', 'Alpha', 'spends', 'hours', 'on', 'screens'] },
      { ar: 'محتاجين توازن بين اللعب والمذاكرة', w: ['We', 'need', 'a', 'balance', 'between', 'games', 'and', 'study'] },
      { ar: 'الرموز التعبيرية بتساعدنا نظهر مشاعرنا', w: ['Emojis', 'help', 'us', 'show', 'our', 'feelings'] },
      { ar: 'وقت الشاشة الكتير مش صحي', w: ['Too', 'much', 'screen', 'time', 'is', 'not', 'healthy'] },
      { ar: 'جيلي بيحب الصيحات الجديدة', w: ['My', 'generation', 'loves', 'new', 'trends'] }
    ],
    quiz: [
      { q: 'Teenagers spend a lot of ___ on their phones.', o: ['screen time', 'homework', 'breakfast', 'money'], a: 0 },
      { q: 'We should keep a ___ between fun and study.', o: ['balance', 'game', 'trend', 'phone'], a: 0 }
    ],
    reading: {
      title: "Mariam's Screen Time",
      text: 'Mariam is 13 years old. She loves watching videos and sending memes to her friends. Last week, she spent five hours a day on her smartphone. Her eyes felt tired and she slept late. Now she keeps a balance: two hours of fun, then study and sport.',
      qs: [
        { q: 'How old is Mariam?', o: ['13', '12', '14', '15'], a: 0 },
        { q: 'What did she spend five hours a day on?', o: ['Her smartphone', 'TV', 'Books', 'Sports'], a: 0 },
        { q: 'What does she do now?', o: ['Keeps a balance', 'Stops using phones', 'Watches more videos', 'Sleeps all day'], a: 0 }
      ]
    }
  },
  {
    key: 'prep-g2-u2', sec: 'prep', grade: 'الصف التاني الإعدادي', unit: 2, title: 'My Digital Footprint',
    words: [
      { en: 'account', ar: 'حساب' }, { en: 'password', ar: 'كلمة السر' },
      { en: 'privacy', ar: 'خصوصية' }, { en: 'secure', ar: 'آمن' },
      { en: 'hack', ar: 'يخترق' }, { en: 'trace', ar: 'يتتبع / أثر' },
      { en: 'data', ar: 'بيانات' }, { en: 'share', ar: 'يشارك' },
      { en: 'trusted', ar: 'موثوق' }, { en: 'settings', ar: 'إعدادات' },
      { en: 'footprint', ar: 'بصمة' }, { en: 'update', ar: 'تحديث' }
    ],
    sentences: [
      { ar: 'متشاركش كلمة السر مع حد', w: ['Never', 'share', 'your', 'password', 'with', 'anyone'] },
      { ar: 'كلمة السر القوية بتحافظ على حسابك آمن', w: ['A', 'strong', 'password', 'keeps', 'your', 'account', 'secure'] },
      { ar: 'فكر قبل ما تنشر أي حاجة أونلاين', w: ['Think', 'before', 'you', 'post', 'online'] },
      { ar: 'بصمتك الرقمية بتفضل على الإنترنت للأبد', w: ['Your', 'digital', 'footprint', 'stays', 'online', 'forever'] },
      { ar: 'كلم أصحابك الموثوقين بس على الإنترنت', w: ['Only', 'talk', 'to', 'trusted', 'friends', 'online'] }
    ],
    quiz: [
      { q: 'You should never share your ___ with strangers.', o: ['password', 'homework', 'lunch', 'pen'], a: 0 },
      { q: 'A ___ password is hard to guess.', o: ['secure', 'scary', 'short', 'silly'], a: 0 }
    ],
    reading: {
      title: "Omar's New Account",
      text: 'Omar made a new account on a game website. He chose a strong password with letters and numbers. He did not share it with anyone, not even his best friend. He also checked the privacy settings before he posted any photos. Omar knows that everything he posts leaves a digital footprint.',
      qs: [
        { q: 'Where did Omar make an account?', o: ['On a game website', 'At school', 'In a bank', 'On TV'], a: 0 },
        { q: 'What kind of password did he choose?', o: ['A strong one', 'An easy one', "His friend's", 'No password'], a: 0 },
        { q: 'What did he check before posting photos?', o: ['Privacy settings', 'The weather', 'His marks', 'The time'], a: 0 }
      ]
    }
  },
  {
    key: 'prep-g2-u3', sec: 'prep', grade: 'الصف التاني الإعدادي', unit: 3, title: 'Facing Challenges',
    words: [
      { en: 'challenge', ar: 'تحدٍّ' }, { en: 'courage', ar: 'شجاعة' },
      { en: 'discouraged', ar: 'محبط' }, { en: 'determination', ar: 'عزيمة' },
      { en: 'obstacle', ar: 'عقبة' }, { en: 'stressed', ar: 'متوتر' },
      { en: 'creativity', ar: 'إبداع' }, { en: 'inspired', ar: 'مُلهَم' },
      { en: 'nervous', ar: 'قلق' }, { en: 'brave', ar: 'شجاع' },
      { en: 'give up', ar: 'يستسلم' }, { en: 'confident', ar: 'واثق' }
    ],
    sentences: [
      { ar: 'متستسلمش لما الحاجات تبقى صعبة', w: ['Do', 'not', 'give', 'up', 'when', 'things', 'get', 'hard'] },
      { ar: 'الشجاعة بتساعدنا نواجه التحديات', w: ['Courage', 'helps', 'us', 'face', 'challenges'] },
      { ar: 'كانت قلقانة قبل الامتحان', w: ['She', 'was', 'nervous', 'before', 'the', 'exam'] },
      { ar: 'كل عقبة بتخلينا أقوى', w: ['Every', 'obstacle', 'makes', 'us', 'stronger'] },
      { ar: 'عزيمته ساعدته يكسب', w: ['His', 'determination', 'helped', 'him', 'win'] }
    ],
    quiz: [
      { q: 'When you face a problem, do not ___.', o: ['give up', 'stand up', 'wake up', 'look up'], a: 0 },
      { q: '___ means you do not stop trying.', o: ['Determination', 'Stress', 'Fear', 'Anger'], a: 0 }
    ],
    reading: {
      title: "Youssef's Race",
      text: 'Youssef was nervous before the school race. His legs felt weak and he wanted to go home. Then he remembered his father\'s words: "Champions do not give up." He ran with courage and finished second. He was proud because he faced his challenge.',
      qs: [
        { q: 'What was Youssef nervous about?', o: ['The school race', 'An exam', 'A doctor', 'A trip'], a: 0 },
        { q: "Whose words did he remember?", o: ["His father's", "His teacher's", "His friend's", "His brother's"], a: 0 },
        { q: 'What place did he finish?', o: ['Second', 'First', 'Last', 'Third'], a: 0 }
      ]
    }
  },
  {
    key: 'prep-g2-u4', sec: 'prep', grade: 'الصف التاني الإعدادي', unit: 4, title: 'Art and Expression',
    words: [
      { en: 'art', ar: 'فن' }, { en: 'artist', ar: 'فنان' },
      { en: 'creativity', ar: 'إبداع' }, { en: 'imagination', ar: 'خيال' },
      { en: 'original', ar: 'أصلي' }, { en: 'materials', ar: 'خامات' },
      { en: 'fabric', ar: 'قماش' }, { en: 'symbol', ar: 'رمز' },
      { en: 'amazing', ar: 'مذهل' }, { en: 'recognition', ar: 'تقدير' },
      { en: 'deserve', ar: 'يستحق' }, { en: 'actress', ar: 'ممثلة' }
    ],
    sentences: [
      { ar: 'الفنان استخدم ألوان زاهية', w: ['The', 'artist', 'used', 'bright', 'colors'] },
      { ar: 'خيالها خلّى القصة مميزة', w: ['Her', 'imagination', 'made', 'the', 'story', 'special'] },
      { ar: 'اللوحة دي شغل أصلي', w: ['This', 'painting', 'is', 'an', 'original', 'work'] },
      { ar: 'الفريق يستحق التقدير على مجهوده', w: ['The', 'team', 'deserves', 'recognition', 'for', 'their', 'effort'] },
      { ar: 'الفن طريقة للتعبير عن المشاعر', w: ['Art', 'is', 'a', 'way', 'to', 'express', 'feelings'] }
    ],
    quiz: [
      { q: 'An ___ painting is not a copy.', o: ['original', 'ugly', 'old', 'small'], a: 0 },
      { q: 'The ___ drew a beautiful picture.', o: ['artist', 'soldier', 'farmer', 'driver'], a: 0 }
    ],
    reading: {
      title: 'A School Art Day',
      text: 'For Art Day, Hana made a picture from old fabric and paper. Her teacher said it was an original work full of creativity. The class put all the works on the wall, and everyone voted. Hana\'s picture won, and the school gave her a small prize in recognition of her imagination.',
      qs: [
        { q: 'What did Hana use in her picture?', o: ['Fabric and paper', 'Only paint', 'Wood and metal', 'Photos'], a: 0 },
        { q: 'What did the teacher say about the work?', o: ['Original and creative', 'Too small', 'Very bad', 'Too expensive'], a: 0 },
        { q: 'Why did Hana get a prize?', o: ['For her imagination', 'For her marks', 'For sports', 'For singing'], a: 0 }
      ]
    }
  },
  {
    key: 'prep-g2-u5', sec: 'prep', grade: 'الصف التاني الإعدادي', unit: 5, title: 'Around the World',
    words: [
      { en: 'landmark', ar: 'معلم' }, { en: 'culture', ar: 'ثقافة' },
      { en: 'souvenir', ar: 'هدية تذكارية' }, { en: 'traditional', ar: 'تقليدي' },
      { en: 'impressive', ar: 'مبهر' }, { en: 'treasures', ar: 'كنوز' },
      { en: 'organized', ar: 'منظم' }, { en: 'curious', ar: 'فضولي' },
      { en: 'ceremony', ar: 'احتفال / مراسم' }, { en: 'population', ar: 'عدد السكان' },
      { en: 'local', ar: 'محلي' }, { en: 'carved', ar: 'منحوت' }
    ],
    sentences: [
      { ar: 'الأهرامات معلم مشهور', w: ['The', 'pyramids', 'are', 'a', 'famous', 'landmark'] },
      { ar: 'اشترينا هدايا تذكارية من السوق', w: ['We', 'bought', 'souvenirs', 'from', 'the', 'market'] },
      { ar: 'الاحتفال بيعرض ثقافتنا التقليدية', w: ['The', 'festival', 'shows', 'our', 'traditional', 'culture'] },
      { ar: 'القاهرة عدد سكانها كبير', w: ['Cairo', 'has', 'a', 'large', 'population'] },
      { ar: 'المتحف مليان كنوز', w: ['The', 'museum', 'is', 'full', 'of', 'treasures'] }
    ],
    quiz: [
      { q: 'The Eiffel Tower is a famous ___ in Paris.', o: ['landmark', 'souvenir', 'ceremony', 'culture'], a: 0 },
      { q: 'We bought a ___ to remember our trip.', o: ['souvenir', 'population', 'culture', 'landmark'], a: 0 }
    ],
    reading: {
      title: 'A Trip to Aswan',
      text: 'Last winter, Adam\'s family visited Aswan. They saw the High Dam and the beautiful temples. Adam bought a small wooden camel as a souvenir. He learned that Nubian culture has colorful houses and special music. He wants to visit again to see more landmarks.',
      qs: [
        { q: 'When did the family visit Aswan?', o: ['Last winter', 'Last summer', 'Yesterday', 'Last week'], a: 0 },
        { q: 'What souvenir did Adam buy?', o: ['A wooden camel', 'A T-shirt', 'A painting', 'A toy car'], a: 0 },
        { q: 'What has colorful houses and special music?', o: ['Nubian culture', 'The High Dam', 'The airport', 'The hotel'], a: 0 }
      ]
    }
  },
  {
    key: 'prep-g2-u6', sec: 'prep', grade: 'الصف التاني الإعدادي', unit: 6, title: 'Young Innovators',
    words: [
      { en: 'innovator', ar: 'مبتكر' }, { en: 'invention', ar: 'اختراع' },
      { en: 'solar-powered', ar: 'يعمل بالطاقة الشمسية' }, { en: 'deadline', ar: 'موعد نهائي' },
      { en: 'feedback', ar: 'ملاحظات وتقييم' }, { en: 'make a difference', ar: 'يحدث فرقًا' },
      { en: 'come up with', ar: 'يتوصل إلى' }, { en: 'victory', ar: 'نصر' },
      { en: 'honored', ar: 'مُكرَّم' }, { en: 'secretly', ar: 'سرًّا' },
      { en: 'smart', ar: 'ذكي' }, { en: 'army', ar: 'جيش' }
    ],
    sentences: [
      { ar: 'المبتكر الصغير عمل طلمبة بالطاقة الشمسية', w: ['The', 'young', 'innovator', 'made', 'a', 'solar-powered', 'pump'] },
      { ar: 'الملاحظات الكويسة بتساعدك تتحسن', w: ['Good', 'feedback', 'helps', 'you', 'improve'] },
      { ar: 'الأفكار الصغيرة ممكن تحدث فرقًا', w: ['Small', 'ideas', 'can', 'make', 'a', 'difference'] },
      { ar: 'هي توصلت لحل ذكي', w: ['She', 'came', 'up', 'with', 'a', 'smart', 'solution'] },
      { ar: 'لازم نخلص قبل الموعد النهائي', w: ['We', 'must', 'finish', 'before', 'the', 'deadline'] }
    ],
    quiz: [
      { q: 'A ___ car uses energy from the sun.', o: ['solar-powered', 'water saving', 'secret', 'slow'], a: 0 },
      { q: 'We must send the project before the ___.', o: ['deadline', 'feedback', 'victory', 'invention'], a: 0 }
    ],
    reading: {
      title: "Laila's Bright Idea",
      text: 'Laila is twelve, and she loves science. Her village gets very hot in summer, so she came up with an idea: a small solar-powered fan for the classroom. Her teacher gave her helpful feedback, and after two weeks the fan worked. Laila learned that young innovators can make a difference.',
      qs: [
        { q: 'How old is Laila?', o: ['Twelve', 'Ten', 'Fifteen', 'Nine'], a: 0 },
        { q: 'What was her idea?', o: ['A solar-powered fan', 'A new phone', 'A water well', 'A robot'], a: 0 },
        { q: 'Who gave her helpful feedback?', o: ['Her teacher', 'Her father', 'Her friend', 'A doctor'], a: 0 }
      ]
    }
  }
];

/* ---------- helpers ---------- */
const shuffle = a => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[x[i], x[j]] = [x[j], x[i]]; } return x; };
const unitOf = k => GDATA.find(u => u.key === k);
const gameOf = id => GAMES.find(g => g.id === id);
const storeKey = S => 'bbbGamesV1:' + ((S.user && S.user.uid) || 'guest');
function loadStore(S) { try { return JSON.parse(localStorage.getItem(storeKey(S))) || { stars: {}, daily: {} }; } catch (e) { return { stars: {}, daily: {} }; } }
function saveStore(S, st) { try { localStorage.setItem(storeKey(S), JSON.stringify(st)); } catch (e) { /* device full */ } }
export function starsOf(S, uk, gid) { const st = loadStore(S); return ((st.stars[uk] || {})[gid]) || 0; }
export function totalStars(S) { const st = loadStore(S); return Object.values(st.stars).reduce((n, m) => n + Object.values(m).reduce((a, b) => a + b, 0), 0); }
const todayStr = () => new Date().toISOString().slice(0, 10);
function dailyPick() {
  const d = Math.floor(Date.now() / 86400000);
  return { unit: GDATA[d % GDATA.length], game: GAMES[d % GAMES.length] };
}
const starStr = n => n >= 3 ? '⭐⭐⭐' : n === 2 ? '⭐⭐' : n === 1 ? '⭐' : '—';

function speak(text) {
  try {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US'; u.rate = 0.85;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch (e) { /* no speech on this device */ }
}

/* ---------- game init ---------- */
function initGame(gid, uk, daily) {
  const u = unitOf(uk);
  const g = { id: gid, uk, daily: !!daily, phase: 'play', score: 0, round: 0, token: Date.now() + Math.random() };
  if (gid === 'match') {
    const pairs = shuffle(u.words).slice(0, 6);
    g.deck = shuffle(pairs.flatMap((w, i) => [{ t: w.en, k: i, en: true }, { t: w.ar, k: i, en: false }]));
    g.open = []; g.matched = []; g.moves = 0;
  } else if (gid === 'listen') {
    g.rounds = shuffle(u.words).slice(0, 8).map(w => ({ w, opts: shuffle([w, ...shuffle(u.words.filter(x => x !== w)).slice(0, 3)]) }));
    g.spoken = false; g.locked = false;
  } else if (gid === 'sentence') {
    g.rounds = shuffle(u.sentences).slice(0, 5).map(s => ({ s, pool: shuffle(s.w.map((t, i) => ({ t, i }))), built: [], firstTry: true, done: false }));
    g.firstCount = 0;
  } else if (gid === 'race') {
    const items = shuffle(u.words).slice(0, 6).map(w => {
      const wrongs = shuffle(u.words.filter(x => x !== w)).slice(0, 3).map(x => x.ar);
      const o = shuffle([w.ar, ...wrongs]);
      return { q: `يعني إيه "${w.en}"؟`, o, a: o.indexOf(w.ar) };
    });
    const gaps = u.quiz.map(q => ({ q: q.q, o: [...q.o], a: q.a }));
    g.rounds = shuffle([...items, ...gaps]).slice(0, 8);
    g.t0 = 0; g.locked = false; g.correct = 0;
  } else if (gid === 'scramble') {
    g.rounds = shuffle(u.words.filter(w => /^[a-z]+$/i.test(w.en))).slice(0, 6).map(w => {
      const letters = w.en.split('');
      return { w, pool: shuffle(letters.map((t, i) => ({ t, i }))), built: [], firstTry: true, done: false };
    });
    g.firstCount = 0;
  } else if (gid === 'read') {
    g.qi = 0; g.picks = []; g.locked = false;
  }
  return g;
}

function starsFor(g) {
  if (g.id === 'match') return g.moves <= 8 ? 3 : g.moves <= 11 ? 2 : 1;
  if (g.id === 'listen') return g.score >= 7 ? 3 : g.score >= 5 ? 2 : 1;
  if (g.id === 'sentence' || g.id === 'scramble') return g.firstCount >= 4 ? 3 : g.firstCount >= 3 ? 2 : 1;
  if (g.id === 'race') return g.correct >= 7 ? 3 : g.correct >= 5 ? 2 : 1;
  if (g.id === 'read') { const c = g.picks.filter((p, i) => p === unitOf(g.uk).reading.qs[i].a).length; return c >= 3 ? 3 : c === 2 ? 2 : 1; }
  return 1;
}

/* ---------- views ---------- */
export function vGames(S) {
  const st = loadStore(S);
  const dp = dailyPick();
  const dailyDone = st.daily.date === todayStr() && st.daily.done;
  const daily = `<div class="card" style="border-color:#7a5a1a;background:#2b1f0a">
    <b>🎯 تحدي اليوم</b><div class="mut" style="color:#ffd27a">${dailyDone ? 'خلصت تحدي النهارده! برافو 🎉' : `العب "${esc(dp.game.ar)}" على وحدة "${esc(dp.unit.title)}"`}</div>
    ${dailyDone ? '' : `<button data-act="gact" data-a="daily" style="margin-top:8px">ابدأ التحدي</button>`}</div>`;
  const units = GDATA.map(u => {
    const games = GAMES.map(g => {
      const n = starsOf(S, u.key, g.id);
      return `<button class="sec gcard" data-act="gact" data-a="play" data-g="${g.id}" data-u="${u.key}">
        <span class="gicon">${g.icon}</span><b>${esc(g.ar)}</b><span class="gstars">${starStr(n)}</span></button>`;
    }).join('');
    return `<h3>وحدة ${u.unit}: ${esc(u.title)}</h3><div class="ggrid">${games}</div>`;
  }).join('');
  return `<h2>الألعاب 🎮</h2>
  <div class="card mut">العاب على منهجك: كل لعبة على كلمات وجمل الوحدة اللي بتدرسها. مجموع نجومك: <b style="color:#ffd27a">⭐ ${totalStars(S)}</b></div>
  ${daily}
  <h3 style="margin-bottom:4px">إعدادي - ${esc(GDATA[0].grade)} (الترم الأول)</h3>
  ${units}`;
}

export function vGame(S) {
  const g = S.g;
  if (!g) return '<div class="card">اختار لعبة من تاب الألعاب.</div>';
  const u = unitOf(g.uk), gm = gameOf(g.id);
  const head = `<div class="mut">${esc(u.grade)} - وحدة ${u.unit}: ${esc(u.title)} ${g.daily ? ' - 🎯 تحدي اليوم' : ''}</div><h2 style="margin:4px 0 10px">${gm.icon} ${esc(gm.ar)}</h2>`;
  if (g.phase === 'end') {
    const n = starsFor(g);
    const st = loadStore(S);
    return head + `<div class="card" style="text-align:center">
      <div style="font-size:44px">${n >= 3 ? '🏆' : n === 2 ? '🎉' : '💪'}</div>
      <h3>${n >= 3 ? 'ممتاز!' : n === 2 ? 'كويس جدًا!' : 'محاولة حلوة!'}</h3>
      <div style="font-size:26px">${starStr(n)}</div>
      ${n < 3 ? '<div class="mut">العب تاني عشان تاخد 3 نجوم.</div>' : ''}
      ${g.daily && st.daily.date === todayStr() && st.daily.done ? '<div class="msg good">🎯 خلصت تحدي اليوم!</div>' : ''}
      <div class="row" style="justify-content:center;margin-top:12px">
        <button data-act="gact" data-a="again">العب تاني</button>
        <button class="sec" data-act="gact" data-a="back">رجوع للألعاب</button>
      </div></div>`;
  }
  if (g.id === 'match') return head + vMatch(g);
  if (g.id === 'listen') return head + vListen(g);
  if (g.id === 'sentence') return head + vSentence(g);
  if (g.id === 'race') return head + vRace(g);
  if (g.id === 'scramble') return head + vScramble(g);
  if (g.id === 'read') return head + vRead(g, u);
  return head + '<div class="card">اللعبة مش معروفة.</div>';
}

function vMatch(g) {
  const cards = g.deck.map((c, i) => {
    const isOpen = g.open.includes(i) || g.matched.includes(i);
    const cls = g.matched.includes(i) ? 'gflip done' : isOpen ? 'gflip on' : 'gflip';
    return `<button class="${cls}" data-act="gact" data-a="flip" data-i="${i}" ${g.matched.includes(i) ? 'disabled' : ''}>${isOpen ? `<span dir="${c.en ? 'ltr' : 'rtl'}">${esc(c.t)}</span>` : '؟'}</button>`;
  }).join('');
  return `<div class="card mut">عدد المحاولات: ${g.moves} - طابق ${g.matched.length / 2} من 6</div><div class="gmatch">${cards}</div>`;
}

function vListen(g) {
  const r = g.rounds[g.round];
  const opts = r.opts.map((w, i) => `<button class="sec gopt" data-act="gact" data-a="listenpick" data-i="${i}" ${g.locked ? 'disabled' : ''} style="${g.locked ? (w === r.w ? 'background:#10301f' : '') : ''}">${esc(w.ar)}</button>`).join('');
  return `<div class="card" style="text-align:center">
    <div class="mut">سؤال ${g.round + 1} من ${g.rounds.length} - صح: ${g.score}</div>
    <p>اسمع الكلمة واختار معناها:</p>
    <button data-act="gact" data-a="speak" style="font-size:18px">🔊 اسمع ${g.spoken ? 'تاني' : ''}</button>
    <div class="gopts">${opts}</div></div>`;
}

function vSentence(g) {
  const r = g.rounds[g.round];
  const pool = r.pool.filter(p => !r.built.includes(p.i)).map(p => `<button class="sec gtile" data-act="gact" data-a="sbadd" data-i="${p.i}" ${r.done ? 'disabled' : ''}>${esc(p.t)}</button>`).join('');
  const built = r.built.map(i => { const p = r.pool.find(x => x.i === i); return `<button class="gtile on" data-act="gact" data-a="sbrem" data-i="${i}" ${r.done ? 'disabled' : ''}>${esc(p.t)}</button>`; }).join('');
  const fb = r.done === true ? '<div class="msg good">صح! ✅</div>' : r.done === 'wrong' ? '<div class="msg">لأ، جرب تاني. الترتيب مش مظبوط.</div>' : '';
  return `<div class="card">
    <div class="mut">جملة ${g.round + 1} من ${g.rounds.length}</div>
    <p>رتب الجملة: <b>${esc(r.s.ar)}</b></p>
    <div class="gbuilt" dir="ltr">${built || '<span class="mut">دوس على الكلمات بالترتيب…</span>'}</div>
    <div class="gtiles" dir="ltr">${pool}</div>
    ${fb}
    ${r.done === true ? '<button data-act="gact" data-a="sbnext">' + (g.round + 1 < g.rounds.length ? 'الجملة اللي بعدها' : 'النتيجة') + '</button>' : '<button data-act="gact" data-a="sbcheck" ' + (r.built.length === r.s.w.length ? '' : 'disabled') + '>تأكد</button>'}</div>`;
}

function vRace(g) {
  const r = g.rounds[g.round];
  const opts = r.o.map((t, i) => `<button class="sec gopt" data-act="gact" data-a="qpick" data-i="${i}" ${g.locked ? 'disabled' : ''} dir="auto">${esc(t)}</button>`).join('');
  return `<div class="card">
    <div class="mut">سؤال ${g.round + 1} من ${g.rounds.length} - صح: ${g.correct}</div>
    <div class="gtimer"><i style="animation-duration:10s"></i></div>
    <p dir="auto"><b>${esc(r.q)}</b></p>
    <div class="gopts">${opts}</div></div>`;
}

function vScramble(g) {
  const r = g.rounds[g.round];
  const target = r.w.en.length;
  const pool = r.pool.filter(p => !r.built.includes(p.i)).map(p => `<button class="sec gtile" data-act="gact" data-a="scadd" data-i="${p.i}" ${r.done ? 'disabled' : ''}>${esc(p.t)}</button>`).join('');
  const built = r.built.map(i => { const p = r.pool.find(x => x.i === i); return `<button class="gtile on" data-act="gact" data-a="screm" data-i="${i}" ${r.done ? 'disabled' : ''}>${esc(p.t)}</button>`; }).join('');
  const fb = r.done === true ? '<div class="msg good">صح! الكلمة هي <b dir="ltr">' + esc(r.w.en) + '</b> ✅</div>' : r.done === 'wrong' ? '<div class="msg">لأ، الحروف مش مظبوطة. جرب تاني.</div>' : '';
  return `<div class="card">
    <div class="mut">كلمة ${g.round + 1} من ${g.rounds.length}</div>
    <p>إيه الكلمة اللي معناها: <b>${esc(r.w.ar)}</b>؟</p>
    <div class="gbuilt" dir="ltr" style="letter-spacing:2px">${built || '<span class="mut">رتب الحروف…</span>'}</div>
    <div class="gtiles" dir="ltr">${pool}</div>
    ${fb}
    ${r.done === true ? '<button data-act="gact" data-a="scnext">' + (g.round + 1 < g.rounds.length ? 'الكلمة اللي بعدها' : 'النتيجة') + '</button>' : `<button data-act="gact" data-a="speak2" class="sec">🔊 اسمعها</button> <button data-act="gact" data-a="sccheck" ${r.built.length === target ? '' : 'disabled'}>تأكد</button>`}</div>`;
}

function vRead(g, u) {
  const rd = u.reading;
  if (g.qi >= rd.qs.length) return '';
  const q = rd.qs[g.qi];
  const opts = q.o.map((t, i) => `<button class="sec gopt" data-act="gact" data-a="rpick" data-i="${i}" ${g.locked ? 'disabled' : ''} style="${g.locked ? (i === q.a ? 'background:#10301f' : (g.picks[g.qi] === i ? 'background:#3a1d1d' : '')) : ''}" dir="auto">${esc(t)}</button>`).join('');
  return `<div class="card">
    <h3 dir="ltr" style="text-align:left">${esc(rd.title)}</h3>
    <p dir="ltr" style="text-align:left" class="body">${esc(rd.text)}</p></div>
    <div class="card">
    <div class="mut">سؤال ${g.qi + 1} من ${rd.qs.length}</div>
    <p dir="auto"><b>${esc(q.q)}</b></p>
    <div class="gopts">${opts}</div>
    ${g.locked ? `<button data-act="gact" data-a="rnext">${g.qi + 1 < rd.qs.length ? 'السؤال اللي بعده' : 'النتيجة'}</button>` : ''}</div>`;
}

/* ---------- CSS ---------- */
let cssDone = false;
function ensureCss() {
  if (cssDone || typeof document === 'undefined') return;
  cssDone = true;
  document.head.insertAdjacentHTML('beforeend', `<style>
.ggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:8px;margin-bottom:14px}
.gcard{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px;font-size:13px}
.gcard .gicon{font-size:26px}.gcard .gstars{color:#ffd27a;font-size:12px}
.gmatch{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.gflip{aspect-ratio:1;font-size:14px;padding:6px;background:#1b2a4d}
.gflip.on{background:#2b4a8d;color:#fff}.gflip.done{background:#10301f;color:#7ee2b0}
.gopts{display:flex;flex-direction:column;gap:8px;margin-top:12px}
.gopt{text-align:start}
.gtiles{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.gbuilt{display:flex;flex-wrap:wrap;gap:6px;min-height:44px;border:1px dashed var(--line);border-radius:10px;padding:8px;margin-top:10px;align-items:center}
.gtile{padding:8px 12px;font-size:15px}
.gtile.on{background:#2b4a8d;color:#fff}
.gtimer{height:6px;background:#1b2a4d;border-radius:6px;overflow:hidden;margin:8px 0}
button[disabled]{opacity:.45;cursor:default}
.gtimer i{display:block;height:100%;background:linear-gradient(90deg,#1f6b43,#eab308,#ef4444);width:100%;animation-name:gqt;animation-timing-function:linear;animation-fill-mode:forwards}
@keyframes gqt{from{width:100%}to{width:0%}}
</style>`);
}

/* ---------- actions ---------- */
function finishGame(g, ctx) {
  const { S, render, markStudyDay } = ctx;
  const st = loadStore(S);
  const n = starsFor(g);
  st.stars[g.uk] = st.stars[g.uk] || {};
  st.stars[g.uk][g.id] = Math.max(st.stars[g.uk][g.id] || 0, n);
  if (g.daily) st.daily = { date: todayStr(), done: true };
  saveStore(S, st);
  if (g.timer) { clearTimeout(g.timer); g.timer = 0; }
  g.phase = 'end';
  if (markStudyDay) Promise.resolve(markStudyDay()).catch(() => {});
  render();
}

function startRaceTimer(g, ctx) {
  const { S, render } = ctx;
  g.t0 = Date.now(); g.locked = false;
  const t = g.token;
  if (g.timer) clearTimeout(g.timer);
  g.timer = setTimeout(() => {
    if (S.g !== g || g.token !== t || g.phase !== 'play' || S.view !== 'game') return;
    g.round++;
    if (g.round >= g.rounds.length) { finishGame(g, ctx); return; }
    startRaceTimer(g, ctx);
    render();
  }, 10500);
}

export function gAct(d, ctx) {
  const { S, go, render } = ctx;
  ensureCss();
  const g = S.g;
  const finish = () => finishGame(g, ctx);
  const start = (gg) => { if (gg.id === 'race') startRaceTimer(gg, ctx); };
  switch (d.a) {
    case 'daily': { const dp = dailyPick(); S.g = initGame(dp.game.id, dp.unit.key, true); start(S.g); go('game'); break; }
    case 'play': S.g = initGame(d.g, d.u, false); start(S.g); go('game'); break;
    case 'back': go('games'); break;
    case 'again': S.g = initGame(g.id, g.uk, g.daily); start(S.g); render(); break;
    case 'flip': {
      const i = Number(d.i);
      if (g.open.length >= 2 || g.open.includes(i) || g.matched.includes(i)) return;
      g.open.push(i);
      if (g.open.length === 2) {
        g.moves++;
        const [a, b] = g.open;
        const t = g.token;
        if (g.deck[a].k === g.deck[b].k) { g.matched.push(a, b); g.open = []; if (g.matched.length === g.deck.length) { finish(); return; } }
        else setTimeout(() => { if (S.g === g && g.token === t) { g.open = []; render(); } }, 900);
      }
      render(); break;
    }
    case 'speak': speak(g.rounds[g.round].w.en); g.spoken = true; render(); break;
    case 'listenpick': {
      if (g.locked) return;
      const r = g.rounds[g.round];
      if (r.opts[Number(d.i)] === r.w) g.score++;
      g.round++;
      if (g.round >= g.rounds.length) { finish(); return; }
      g.spoken = false; g.locked = false;
      render();
      setTimeout(() => { if (S.g === g && !g.spoken && g.phase === 'play' && S.view === 'game') { g.spoken = true; speak(g.rounds[g.round].w.en); } }, 350);
      break;
    }
    case 'sbadd': { const r = g.rounds[g.round]; if (r.done === true) return; r.built.push(Number(d.i)); r.done = false; render(); break; }
    case 'sbrem': { const r = g.rounds[g.round]; if (r.done === true) return; r.built = r.built.filter(x => x !== Number(d.i)); render(); break; }
    case 'sbcheck': {
      const r = g.rounds[g.round];
      const ok = r.built.map(i => r.pool.find(x => x.i === i).t).join(' ') === r.s.w.join(' ');
      if (ok) { if (r.firstTry) g.firstCount++; r.done = true; }
      else { r.done = 'wrong'; r.firstTry = false; r.built = []; }
      render(); break;
    }
    case 'sbnext': { if (g.round + 1 >= g.rounds.length) { finish(); return; } g.round++; render(); break; }
    case 'qpick': {
      if (g.locked) return;
      g.locked = true;
      if (g.timer) { clearTimeout(g.timer); g.timer = 0; }
      const r = g.rounds[g.round];
      const elapsed = (Date.now() - g.t0) / 1000;
      if (Number(d.i) === r.a && elapsed <= 10.5) { g.correct++; g.score += 100 + Math.max(0, Math.round((10 - elapsed) * 5)); }
      g.round++;
      if (g.round >= g.rounds.length) { finish(); return; }
      startRaceTimer(g, ctx);
      render(); break;
    }
    case 'scadd': { const r = g.rounds[g.round]; if (r.done === true) return; r.built.push(Number(d.i)); r.done = false; render(); break; }
    case 'screm': { const r = g.rounds[g.round]; if (r.done === true) return; r.built = r.built.filter(x => x !== Number(d.i)); render(); break; }
    case 'sccheck': {
      const r = g.rounds[g.round];
      const ok = r.built.map(i => r.pool.find(x => x.i === i).t).join('') === r.w.en;
      if (ok) { if (r.firstTry) g.firstCount++; r.done = true; }
      else { r.done = 'wrong'; r.firstTry = false; r.built = []; }
      render(); break;
    }
    case 'scnext': { if (g.round + 1 >= g.rounds.length) { finish(); return; } g.round++; render(); break; }
    case 'speak2': speak(g.rounds[g.round].w.en); render(); break;
    case 'rpick': {
      if (g.locked) return;
      g.locked = true;
      g.picks[g.qi] = Number(d.i);
      render(); break;
    }
    case 'rnext': { g.qi++; g.locked = false; if (g.qi >= unitOf(g.uk).reading.qs.length) { finish(); return; } render(); break; }
  }
}
