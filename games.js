// ألعاب Bit by Bit التعليمية - مربوطة بمنهج كل وحدة.
// كل وحدة فيها: كلمات (إنجليزي/عربي)، جمل، قطعة قراءة بأسئلة، وأسئلة جرامر.
// المحتوى بصياغتنا ومبني على وحدات كتاب الوزارة (Prep 2, Term 1).
// عشان تضيف وحدة جديدة: زوّد عنصر في GDATA بنفس الشكل.

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const GAMES = [
  { id: 'match', ar: 'مطابقة الكلمات', icon: '▦', desc: 'افتح الكروت وطابق الكلمة الإنجليزية بمعناها.' },
  { id: 'listen', ar: 'اسمع واختار', icon: '♪', desc: 'اسمع الكلمة واختار معناها الصح.' },
  { id: 'sentence', ar: 'رتب الجملة', icon: '⊞', desc: 'رتب كلمات الجملة بالشكل الصحيح.' },
  { id: 'race', ar: 'تحدي السرعة', icon: '◷', desc: 'جاوب على أسئلة الوحدة قبل ما الوقت يخلص.' },
  { id: 'scramble', ar: 'خمن الكلمة', icon: 'Aa', desc: 'رتب حروف الكلمة من معناها.' },
  { id: 'read', ar: 'اقرأ وأجب', icon: '≡', desc: 'اقرأ القطعة القصيرة وجاوب على الأسئلة.' }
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
  },
  {"key":"primary-g1-u1","sec":"primary","grade":"الصف الأول الابتدائي","unit":1,"title":"Welcome to My School","words":[{"en":"bag","ar":"شنطة"},{"en":"teacher","ar":"مدرس"},{"en":"board","ar":"سبورة"},{"en":"desk","ar":"مكتب"},{"en":"chair","ar":"كرسي"},{"en":"book","ar":"كتاب"},{"en":"pencil","ar":"قلم رصاص"},{"en":"friends","ar":"أصدقاء"}],"sentences":[{"ar":"افتح شنطتك","w":["Open","your","bag"]},{"ar":"ده قلمي الرصاص","w":["This","is","my","pencil"]},{"ar":"إحنا أصحاب","w":["We","are","friends"]}],"quiz":[{"q":"This is ___ pencil.","o":["my","me","I"],"a":0},{"q":"We ___ friends.","o":["are","is","am"],"a":0}],"reading":{"title":"Welcome to My School","text":"Mona has a red bag. Her pencil is in the bag. Her book is on the desk.","qs":[{"q":"What color is her bag?","o":["Red","Blue","Green"],"a":0},{"q":"What is on the desk?","o":["Her book","Her bag","Her chair"],"a":0}]}},
  {"key":"primary-g1-u2","sec":"primary","grade":"الصف الأول الابتدائي","unit":2,"title":"The Garden of Colors and Shapes","words":[{"en":"grass","ar":"عشب"},{"en":"flower","ar":"زهرة"},{"en":"tree","ar":"شجرة"},{"en":"sky","ar":"سماء"},{"en":"bird","ar":"عصفور"},{"en":"circle","ar":"دائرة"},{"en":"square","ar":"مربع"},{"en":"triangle","ar":"مثلث"},{"en":"butterfly","ar":"فراشة"}],"sentences":[{"ar":"العشب أخضر","w":["The","grass","is","green"]},{"ar":"أنا شايف عصفور","w":["I","can","see","a","bird"]},{"ar":"دي دايرة","w":["This","is","a","circle"]}],"quiz":[{"q":"The sky ___ blue.","o":["is","am","are"],"a":0},{"q":"I can ___ a tree.","o":["see","sees","seeing"],"a":0}],"reading":{"title":"The Garden of Colors and Shapes","text":"I see a yellow flower. A bird is in the tree. The sky is blue.","qs":[{"q":"What is yellow?","o":["The flower","The sky","The tree"],"a":0},{"q":"Where is the bird?","o":["In the tree","On the grass","On the flower"],"a":0}]}},
  {"key":"primary-g1-u3","sec":"primary","grade":"الصف الأول الابتدائي","unit":3,"title":"I Love My Family","words":[{"en":"father","ar":"أب"},{"en":"mother","ar":"أم"},{"en":"sister","ar":"أخت"},{"en":"brother","ar":"أخ"},{"en":"grandmother","ar":"جدة"},{"en":"grandfather","ar":"جد"},{"en":"three","ar":"ثلاثة"},{"en":"five","ar":"خمسة"}],"sentences":[{"ar":"ده أخويا","w":["This","is","my","brother"]},{"ar":"عندي أختين","w":["I","have","two","sisters"]},{"ar":"أنا شايف تلات شجرات","w":["I","see","three","trees"]}],"quiz":[{"q":"Who is this? ___ is my mother.","o":["This","These","They"],"a":0},{"q":"I have two ___.","o":["sisters","sister","my sister"],"a":0}],"reading":{"title":"I Love My Family","text":"I'm Tamer. I have one brother. My brother has five toy cars. I have three.","qs":[{"q":"How many brothers does Tamer have?","o":["One","Two","Three"],"a":0},{"q":"How many toy cars does his brother have?","o":["Five","Two","One"],"a":0}]}},
  {"key":"primary-g1-u4","sec":"primary","grade":"الصف الأول الابتدائي","unit":4,"title":"My Body and My Senses","words":[{"en":"head","ar":"رأس"},{"en":"eyes","ar":"عينان"},{"en":"ears","ar":"أذنان"},{"en":"nose","ar":"أنف"},{"en":"mouth","ar":"فم"},{"en":"tongue","ar":"لسان"},{"en":"hands","ar":"يدان"},{"en":"legs","ar":"ساقان"}],"sentences":[{"ar":"عندي ودنين","w":["I","have","two","ears"]},{"ar":"أنا بشوف بعيني","w":["I","can","see","with","my","eyes"]},{"ar":"أنا بتذوق بلساني","w":["I","can","taste","with","my","tongue"]}],"quiz":[{"q":"I hear with my ___.","o":["ears","eyes","hands"],"a":0},{"q":"I have ___ nose.","o":["one","two","three"],"a":0}],"reading":{"title":"My Body and My Senses","text":"I see a flower with my eyes. I smell it with my nose. I touch it with my hand.","qs":[{"q":"What do I smell the flower with?","o":["My nose","My eyes","My hand"],"a":0},{"q":"What do I see?","o":["A flower","A book","A bird"],"a":0}]}},
  {"key":"primary-g1-u5","sec":"primary","grade":"الصف الأول الابتدائي","unit":5,"title":"On the Farm","words":[{"en":"farm","ar":"مزرعة"},{"en":"cow","ar":"بقرة"},{"en":"horse","ar":"حصان"},{"en":"duck","ar":"بطة"},{"en":"chicken","ar":"دجاجة"},{"en":"milk","ar":"لبن"},{"en":"cheese","ar":"جبنة"},{"en":"eggs","ar":"بيض"}],"sentences":[{"ar":"الحصان كبير","w":["A","horse","is","big"]},{"ar":"أنا شايف بطتين","w":["I","can","see","two","ducks"]},{"ar":"الفرخة بتدينا بيض","w":["The","chicken","gives","us","eggs"]}],"quiz":[{"q":"I see three ___.","o":["ducks","duck","a duck"],"a":0},{"q":"The horse ___ big.","o":["is","are","am"],"a":0}],"reading":{"title":"On the Farm","text":"Aya is on a farm. She sees six ducks. She drinks milk from a cow.","qs":[{"q":"How many ducks does Aya see?","o":["Six","Two","Seven"],"a":0},{"q":"What does Aya drink?","o":["Milk","Water","Juice"],"a":0}]}},
  {"key":"primary-g1-u6","sec":"primary","grade":"الصف الأول الابتدائي","unit":6,"title":"Animals Around Me","words":[{"en":"cat","ar":"قطة"},{"en":"dog","ar":"كلب"},{"en":"turtle","ar":"سلحفاة"},{"en":"lion","ar":"أسد"},{"en":"tiger","ar":"نمر"},{"en":"elephant","ar":"فيل"},{"en":"monkey","ar":"قرد"},{"en":"snake","ar":"ثعبان"}],"sentences":[{"ar":"القطة تحت الكرسي","w":["The","cat","is","under","the","chair"]},{"ar":"الكلب على الكنبة","w":["The","dog","is","on","the","sofa"]},{"ar":"الأسد عنده أربع رجلين","w":["The","lion","has","four","legs"]}],"quiz":[{"q":"The cat is ___ the table. It is below it.","o":["under","on","above"],"a":0},{"q":"The tiger ___ four legs.","o":["has","have","am"],"a":0}],"reading":{"title":"Animals Around Me","text":"My dog is on the sofa. My cat is under the table. I can see my turtle in its tank.","qs":[{"q":"Where is the cat?","o":["Under the table","On the sofa","In the tank"],"a":0},{"q":"Which animal is on the sofa?","o":["The dog","The cat","The turtle"],"a":0}]}},
  {"key":"primary-g2-u1","sec":"primary","grade":"الصف الثاني الابتدائي","unit":1,"title":"Let's Get Started!","words":[{"en":"teacher","ar":"مدرس"},{"en":"chair","ar":"كرسي"},{"en":"desk","ar":"مكتب"},{"en":"eraser","ar":"ممحاة"},{"en":"book","ar":"كتاب"},{"en":"ruler","ar":"مسطرة"},{"en":"window","ar":"شباك"},{"en":"door","ar":"باب"},{"en":"pencil case","ar":"مقلمة"}],"sentences":[{"ar":"اسمي سلمى","w":["My","name","is","Salma"]},{"ar":"دي مسطرة","w":["This","is","a","ruler"]},{"ar":"ده شباك هناك","w":["That","is","a","window"]}],"quiz":[{"q":"___ is a desk.","o":["This","These","They"],"a":0},{"q":"What is ___ name?","o":["your","you","yours"],"a":0}],"reading":{"title":"Let's Get Started!","text":"My name is Hala. I am at school. My ruler and eraser are on my desk. My book is in my bag.","qs":[{"q":"Who is at school?","o":["Hala","Salma","Omar"],"a":0},{"q":"What is in her bag?","o":["Her book","Her ruler","Her eraser"],"a":0}]}},
  {"key":"primary-g2-u2","sec":"primary","grade":"الصف الثاني الابتدائي","unit":2,"title":"Colors, Shapes, and Numbers","words":[{"en":"red","ar":"أحمر"},{"en":"blue","ar":"أزرق"},{"en":"green","ar":"أخضر"},{"en":"yellow","ar":"أصفر"},{"en":"circle","ar":"دائرة"},{"en":"square","ar":"مربع"},{"en":"triangle","ar":"مثلث"},{"en":"twenty","ar":"عشرون"}],"sentences":[{"ar":"ده مربع أحمر","w":["This","is","a","red","square"]},{"ar":"الدايرة زرقا","w":["The","circle","is","blue"]},{"ar":"عندي عشرة أقلام رصاص","w":["I","have","ten","pencils"]}],"quiz":[{"q":"How ___ pencils do you have?","o":["many","much","old"],"a":0},{"q":"This is ___ yellow circle.","o":["a","an","two"],"a":0}],"reading":{"title":"Colors, Shapes, and Numbers","text":"Rana draws two circles and a square. The circles are blue. She colors the square red.","qs":[{"q":"What color are the circles?","o":["Blue","Red","Green"],"a":0},{"q":"How many squares does Rana draw?","o":["One","Two","Three"],"a":0}]}},
  {"key":"primary-g2-u3","sec":"primary","grade":"الصف الثاني الابتدائي","unit":3,"title":"Classroom Actions & Routines","words":[{"en":"write","ar":"يكتب"},{"en":"draw","ar":"يرسم"},{"en":"read","ar":"يقرأ"},{"en":"color","ar":"يلوّن"},{"en":"clean","ar":"ينظف"},{"en":"stand","ar":"يقف"},{"en":"open","ar":"يفتح"},{"en":"sing","ar":"يغني"},{"en":"raise","ar":"يرفع"}],"sentences":[{"ar":"افتح كتابك","w":["Open","your","book"]},{"ar":"أنا برسم شجرة","w":["I","draw","a","tree"]},{"ar":"ارفع إيدك","w":["Raise","your","hand"]}],"quiz":[{"q":"___ your hand, please.","o":["Raise","Sit","Read"],"a":0},{"q":"I ___ a picture with my pencil.","o":["draw","sing","close"],"a":0}],"reading":{"title":"Classroom Actions & Routines","text":"Every morning, Karim opens his book. He reads a page. At the end of class, he closes the book.","qs":[{"q":"What does Karim read?","o":["A page","A letter","A sign"],"a":0},{"q":"When does he close his book?","o":["At the end of class","At the start of class","At breakfast"],"a":0}]}},
  {"key":"primary-g2-u4","sec":"primary","grade":"الصف الثاني الابتدائي","unit":4,"title":"Everyday Life","words":[{"en":"mother","ar":"أم"},{"en":"father","ar":"أب"},{"en":"sister","ar":"أخت"},{"en":"brother","ar":"أخ"},{"en":"grandmother","ar":"جدة"},{"en":"grandfather","ar":"جد"}],"sentences":[{"ar":"دي أختي","w":["This","is","my","sister"]},{"ar":"ده أخوك هناك","w":["That","is","your","brother"]},{"ar":"مين ده","w":["Who","is","this"]}],"quiz":[{"q":"___ is this? This is my brother.","o":["Who","Where","How many"],"a":0},{"q":"This ___ my father.","o":["is","are","am"],"a":0}],"reading":{"title":"Everyday Life","text":"This is my sister, Laila. We visit our grandfather on Friday. My father goes with us.","qs":[{"q":"Who is Laila?","o":["My sister","My mother","My grandmother"],"a":0},{"q":"When do we visit our grandfather?","o":["Friday","Monday","Sunday"],"a":0}]}},
  {"key":"primary-g2-u5","sec":"primary","grade":"الصف الثاني الابتدائي","unit":5,"title":"My Home","words":[{"en":"lamp","ar":"مصباح"},{"en":"cup","ar":"كوب"},{"en":"plate","ar":"طبق"},{"en":"table","ar":"ترابيزة"},{"en":"bed","ar":"سرير"},{"en":"window","ar":"شباك"},{"en":"cook","ar":"يطبخ"},{"en":"brush","ar":"يفرّش"},{"en":"sleep","ar":"ينام"},{"en":"help","ar":"يساعد"}],"sentences":[{"ar":"الكوباية على الترابيزة","w":["The","cup","is","on","the","table"]},{"ar":"أنا بساعد بابا يطبخ","w":["I","help","my","father","cook"]},{"ar":"أنا بفرّش سناني","w":["I","brush","my","teeth"]}],"quiz":[{"q":"The lamp is ___ the table. It is above the floor and rests on the table.","o":["on","under","in"],"a":0},{"q":"I ___ my teeth in the morning.","o":["brush","sleep","cook"],"a":0}],"reading":{"title":"My Home","text":"At home, Ali puts a plate on the table. His sister brings a cup. They help their father cook.","qs":[{"q":"Who brings the cup?","o":["Ali's sister","Ali","Their father"],"a":0},{"q":"What does Ali put on the table?","o":["A plate","A bed","A lamp"],"a":0}]}},
  {"key":"primary-g2-u6","sec":"primary","grade":"الصف الثاني الابتدائي","unit":6,"title":"Rooms at Home","words":[{"en":"kitchen","ar":"مطبخ"},{"en":"living room","ar":"غرفة المعيشة"},{"en":"bedroom","ar":"غرفة النوم"},{"en":"bathroom","ar":"حمام"},{"en":"dining room","ar":"غرفة الطعام"},{"en":"garden","ar":"حديقة"},{"en":"hall","ar":"ممر داخلي"},{"en":"balcony","ar":"شرفة"}],"sentences":[{"ar":"فيه سرير في أوضة نومي","w":["There","is","a","bed","in","my","bedroom"]},{"ar":"بناكل في أوضة السفرة","w":["We","eat","in","the","dining","room"]},{"ar":"فيه شجرة في الجنينة","w":["There","is","a","tree","in","the","garden"]}],"quiz":[{"q":"There ___ a kitchen in my house.","o":["is","are","am"],"a":0},{"q":"I wash my hands in the ___.","o":["bathroom","garden","balcony"],"a":0}],"reading":{"title":"Rooms at Home","text":"Our home has a small garden. My dad cooks in the kitchen. We eat in the dining room. I read on the balcony.","qs":[{"q":"Where does Dad cook?","o":["In the kitchen","In the garden","In the bedroom"],"a":0},{"q":"Where do I read?","o":["On the balcony","In the bathroom","In the hall"],"a":0}]}},
  {"key":"primary-g3-u1","sec":"primary","grade":"الصف الثالث الابتدائي","unit":1,"title":"Let's Learn Together!","words":[{"en":"hello","ar":"مرحبًا"},{"en":"goodbye","ar":"مع السلامة"},{"en":"good morning","ar":"صباح الخير"},{"en":"thank you","ar":"شكرًا"},{"en":"study","ar":"يذاكر"},{"en":"get up","ar":"يستيقظ"},{"en":"go","ar":"يذهب"},{"en":"fine","ar":"بخير"},{"en":"morning","ar":"الصباح"}],"sentences":[{"ar":"أنا بروح المدرسة بدري","w":["I","go","to","school","early"]},{"ar":"إحنا في الفصل","w":["We","are","in","the","classroom"]},{"ar":"هي صاحبتي الجديدة","w":["She","is","my","new","friend"]}],"quiz":[{"q":"She ___ my friend.","o":["is","are","am"],"a":0},{"q":"They ___ English every day.","o":["study","studies","studying"],"a":0}],"reading":{"title":"Let's Learn Together!","text":"Adam gets up at seven. He says good morning to his mother. He goes to school with Malak. They study together.","qs":[{"q":"When does Adam get up?","o":["At seven","At six","At nine"],"a":0},{"q":"Who goes with Adam?","o":["Malak","His mother","His teacher"],"a":0}]}},
  {"key":"primary-g3-u2","sec":"primary","grade":"الصف الثالث الابتدائي","unit":2,"title":"My Family and I","words":[{"en":"father","ar":"أب"},{"en":"mother","ar":"أم"},{"en":"sister","ar":"أخت"},{"en":"brother","ar":"أخ"},{"en":"aunt","ar":"عمة أو خالة"},{"en":"cousin","ar":"ابن أو بنت العم أو الخال"},{"en":"teacher","ar":"مدرس"},{"en":"doctor","ar":"طبيب"},{"en":"baker","ar":"خباز"},{"en":"farmer","ar":"مزارع"},{"en":"pilot","ar":"طيار"}],"sentences":[{"ar":"خالتي طبيبة","w":["My","aunt","is","a","doctor"]},{"ar":"أخوه طيار","w":["His","brother","is","a","pilot"]},{"ar":"أبوها مزارع","w":["Her","father","is","a","farmer"]}],"quiz":[{"q":"Mona lives with ___ mother.","o":["her","his","he"],"a":0},{"q":"Omar helps ___ brother.","o":["his","her","he"],"a":0}],"reading":{"title":"My Family and I","text":"Dalia visits her aunt on Saturday. Her aunt is a baker. She brings Dalia some fresh bread. Dalia takes it home to her brother.","qs":[{"q":"What does Dalia's aunt do?","o":["She is a baker.","She is a pilot.","She is a doctor."],"a":0},{"q":"Who gets the bread at home?","o":["Dalia's brother","Dalia's teacher","Dalia's cousin"],"a":0}]}},
  {"key":"primary-g3-u3","sec":"primary","grade":"الصف الثالث الابتدائي","unit":3,"title":"New Adventures","words":[{"en":"house","ar":"منزل"},{"en":"museum","ar":"متحف"},{"en":"supermarket","ar":"سوبر ماركت"},{"en":"park","ar":"حديقة عامة"},{"en":"library","ar":"مكتبة"},{"en":"train station","ar":"محطة قطار"},{"en":"cleaned","ar":"نظّف في الماضي"},{"en":"walked","ar":"مشى في الماضي"},{"en":"jumped","ar":"قفز في الماضي"}],"sentences":[{"ar":"المكتبة جنب الحديقة","w":["The","library","is","next","to","the","park"]},{"ar":"مشينا للمتحف","w":["We","walked","to","the","museum"]},{"ar":"الشنطة تحت المكتب","w":["The","bag","is","under","the","desk"]}],"quiz":[{"q":"Yesterday we ___ to the park.","o":["walked","walk","walking"],"a":0},{"q":"The library is ___ the park and the museum.","o":["between","on","under"],"a":0}],"reading":{"title":"New Adventures","text":"The library is between the park and the museum. On Friday, Dina walked to the library with her uncle. They picked two books and then played in the park.","qs":[{"q":"Where did Dina go first?","o":["The library","The park","The museum"],"a":0},{"q":"How many books did they pick?","o":["Two","One","Four"],"a":0}]}},
  {"key":"primary-g3-u4","sec":"primary","grade":"الصف الثالث الابتدائي","unit":4,"title":"Let's Tell Stories!","words":[{"en":"happy","ar":"سعيد"},{"en":"scared","ar":"خائف"},{"en":"shy","ar":"خجول"},{"en":"sad","ar":"حزين"},{"en":"excited","ar":"متحمس"},{"en":"angry","ar":"غاضب"},{"en":"tired","ar":"متعب"},{"en":"bored","ar":"زهقان"}],"sentences":[{"ar":"هو راح الحديقة","w":["He","went","to","the","park"]},{"ar":"هما شافوا كلب صغير","w":["They","saw","a","small","dog"]},{"ar":"كنت متحمس قبل الرحلة","w":["I","felt","excited","before","the","trip"]}],"quiz":[{"q":"Yesterday Hala ___ a cat.","o":["saw","see","sees"],"a":0},{"q":"He felt ___ because he had no game to play.","o":["bored","excited","happy"],"a":0}],"reading":{"title":"Let's Tell Stories!","text":"Yesterday, Salem went to the park with his sister. They saw a dog under a bench. Salem was scared at first, but he felt happy when the dog came to play.","qs":[{"q":"Where was the dog?","o":["Under a bench","In a car","On a table"],"a":0},{"q":"How did Salem feel at first?","o":["Scared","Bored","Angry"],"a":0}]}},
  {"key":"primary-g3-u5","sec":"primary","grade":"الصف الثالث الابتدائي","unit":5,"title":"Together Is Better","words":[{"en":"chores","ar":"مهام البيت"},{"en":"share","ar":"يشارك"},{"en":"care","ar":"يهتم"},{"en":"win","ar":"يفوز"},{"en":"cheer","ar":"يشجع"},{"en":"plant","ar":"يزرع"},{"en":"donate","ar":"يتبرع"},{"en":"fix","ar":"يصلح"},{"en":"tidy up","ar":"يرتب المكان"}],"sentences":[{"ar":"بنتشارك الكتب بتاعتنا","w":["We","share","our","books"]},{"ar":"هما بيزرعوا الشجر مع بعض","w":["They","plant","trees","together"]},{"ar":"أنا بساعد في شغل البيت","w":["I","help","with","the","chores"]}],"quiz":[{"q":"We can ___ this toy instead of throwing it away.","o":["fix","win","cheer"],"a":0},{"q":"Let's ___ a tree in the garden.","o":["plant","share","donate"],"a":0}],"reading":{"title":"Together Is Better","text":"Our class had a clean-up day. Nada picked up paper. Tarek helped fix a box for old books. The class chose to donate the books to a small library.","qs":[{"q":"Who picked up paper?","o":["Nada","Tarek","The librarian"],"a":0},{"q":"Where will the books go?","o":["To a library","To a shop","To a park"],"a":0}]}},
  {"key":"primary-g3-u6","sec":"primary","grade":"الصف الثالث الابتدائي","unit":6,"title":"Dare to Dream","words":[{"en":"goal","ar":"هدف"},{"en":"try","ar":"يحاول"},{"en":"step","ar":"خطوة"},{"en":"plan","ar":"خطة"},{"en":"practice","ar":"يتدرّب"},{"en":"celebrate","ar":"يحتفل"},{"en":"success","ar":"نجاح"},{"en":"achieve","ar":"يحقق"}],"sentences":[{"ar":"عندي هدف جديد","w":["I","have","a","new","goal"]},{"ar":"بنتدرب كل أسبوع","w":["We","practice","every","week"]},{"ar":"هما بيحتفلوا بنجاحهم","w":["They","celebrate","their","success"]}],"quiz":[{"q":"A small ___ can help you reach a big goal.","o":["step","door","bag"],"a":0},{"q":"We should ___ the song every day to get better.","o":["practice","sleep","celebrate"],"a":0}],"reading":{"title":"Dare to Dream","text":"Mina wants to play a song at school. His first step is to practice for ten minutes every day. After a month, he can play the whole song. His family celebrates with him.","qs":[{"q":"What is Mina's goal?","o":["To play a song","To read a book","To join a race"],"a":0},{"q":"How long does he practice each day?","o":["Ten minutes","Five minutes","One hour"],"a":0}]}},
  {"key":"primary-g4-u1","sec":"primary","grade":"الصف الرابع الابتدائي","unit":1,"title":"The Five Senses","words":[{"en":"taste","ar":"يتذوق"},{"en":"smell","ar":"يشم"},{"en":"see","ar":"يرى"},{"en":"hear","ar":"يسمع"},{"en":"touch","ar":"يلمس"},{"en":"senses","ar":"حواس"},{"en":"energy","ar":"طاقة"},{"en":"habits","ar":"عادات"},{"en":"coin","ar":"عملة معدنية"},{"en":"share","ar":"يشارك"}],"sentences":[{"ar":"عمر بيسمع جرس","w":["Omar","hears","a","bell"]},{"ar":"هالة بتشارك غداها","w":["Hala","shares","her","lunch"]},{"ar":"الفطار بيديني طاقة","w":["Breakfast","gives","me","energy"]}],"quiz":[{"q":"Mina ___ breakfast every morning.","o":["eats","eat","eating"],"a":0},{"q":"You use your nose to ___ flowers.","o":["smell","hear","touch"],"a":0}],"reading":{"title":"The Five Senses","text":"At lunch, Salma opens an orange. She smells it before taking a bite. Her friend forgot his snack, so she shares half of the orange with him.","qs":[{"q":"What fruit does Salma open?","o":["An orange","A banana","An apple"],"a":0},{"q":"Why does she share it?","o":["Her friend forgot his snack.","She does not like oranges.","She has no lunch."],"a":0}]}},
  {"key":"primary-g4-u2","sec":"primary","grade":"الصف الرابع الابتدائي","unit":2,"title":"My Community","words":[{"en":"collect","ar":"يجمع"},{"en":"volunteer","ar":"يتطوع"},{"en":"feed","ar":"يطعم"},{"en":"community","ar":"مجتمع محلي"},{"en":"neighbor","ar":"جار"},{"en":"solution","ar":"حل"},{"en":"traffic","ar":"مرور"},{"en":"culture","ar":"ثقافة"},{"en":"festival","ar":"مهرجان"},{"en":"harvest","ar":"حصاد"}],"sentences":[{"ar":"هل بتتطوع يوم السبت","w":["Do","you","volunteer","on","Saturdays"]},{"ar":"منى مش بترمي زبالة على الأرض","w":["Mona","does","not","drop","litter"]},{"ar":"بنجمع الورق بعد المدرسة","w":["We","collect","paper","after","school"]}],"quiz":[{"q":"___ your neighbor work at the station?","o":["Does","Do","Is"],"a":0},{"q":"We ___ throw rubbish in the street.","o":["do not","does not","are not"],"a":0}],"reading":{"title":"My Community","text":"Nora's neighborhood holds a festival every year. This time, she helps collect litter after the music ends. A neighbor brings bags so the volunteers can sort paper and plastic.","qs":[{"q":"What does Nora collect?","o":["Litter","Tickets","Musical instruments"],"a":0},{"q":"What does her neighbor bring?","o":["Bags","Chairs","Plants"],"a":0}]}},
  {"key":"primary-g4-u3","sec":"primary","grade":"الصف الرابع الابتدائي","unit":3,"title":"Animals in Our World","words":[{"en":"forest","ar":"غابة"},{"en":"guide","ar":"مرشد"},{"en":"giraffe","ar":"زرافة"},{"en":"zebra","ar":"حمار وحشي"},{"en":"vet","ar":"طبيب بيطري"},{"en":"hunt","ar":"يصطاد"},{"en":"cave","ar":"كهف"},{"en":"footprint","ar":"أثر قدم"},{"en":"endangered","ar":"مهدد بالانقراض"},{"en":"dugong","ar":"أطوم"}],"sentences":[{"ar":"الزرافة أطول من الحمار الوحشي","w":["A","giraffe","is","taller","than","a","zebra"]},{"ar":"الطبيب البيطري بيساعد دب مريض","w":["The","vet","helps","a","sick","bear"]},{"ar":"أثر القدم ده أكبر من بتاعي","w":["This","footprint","is","bigger","than","mine"]}],"quiz":[{"q":"A giraffe is ___ than a zebra.","o":["taller","tall","tallest"],"a":0},{"q":"An animal at risk of dying out is ___.","o":["endangered","playful","familiar"],"a":0}],"reading":{"title":"Animals in Our World","text":"Hassan follows a guide through a park. The guide points to two footprints: a small one from a bird and a much bigger one from a bear. They stay on the path and watch quietly.","qs":[{"q":"Which animal left the bigger footprint?","o":["A bear","A bird","A zebra"],"a":0},{"q":"Who shows Hassan the footprints?","o":["A guide","A vet","His brother"],"a":0}]}},
  {"key":"primary-g4-u4","sec":"primary","grade":"الصف الرابع الابتدائي","unit":4,"title":"Egypt: My Homeland","words":[{"en":"treasures","ar":"كنوز"},{"en":"bazaar","ar":"سوق"},{"en":"guide","ar":"مرشد"},{"en":"tourists","ar":"سياح"},{"en":"gifts","ar":"هدايا"},{"en":"borrow","ar":"يستعير"},{"en":"restaurant","ar":"مطعم"},{"en":"tent","ar":"خيمة"},{"en":"mountain","ar":"جبل"},{"en":"monastery","ar":"دير"}],"sentences":[{"ar":"الهدايا جوه الشنطة","w":["The","gifts","are","in","the","bag"]},{"ar":"مكتب البريد جنب المطعم","w":["The","post","office","is","next","to","the","restaurant"]},{"ar":"الخيمة ورا المحل","w":["The","tent","is","behind","the","shop"]}],"quiz":[{"q":"The gifts are ___ the bag. She closes it.","o":["in","at","between"],"a":0},{"q":"A person visiting a place for fun is a ___.","o":["tourist","doctor","neighbor"],"a":0}],"reading":{"title":"Egypt: My Homeland","text":"Tala visits a bazaar in Cairo. She meets her tour guide outside a restaurant. After lunch, she buys two gifts for her family and puts them in her bag.","qs":[{"q":"Where does Tala meet the guide?","o":["Outside a restaurant","Inside a museum","On a mountain"],"a":0},{"q":"Who are the gifts for?","o":["Her family","The shop owner","The guide"],"a":0}]}},
  {"key":"primary-g4-u5","sec":"primary","grade":"الصف الرابع الابتدائي","unit":5,"title":"A Day at Work","words":[{"en":"nurse","ar":"ممرض"},{"en":"engineer","ar":"مهندس"},{"en":"firefighter","ar":"رجل إطفاء"},{"en":"photographer","ar":"مصور"},{"en":"puppets","ar":"عرائس مسرح"},{"en":"actor","ar":"ممثل"},{"en":"repair","ar":"يصلح"},{"en":"hammer","ar":"مطرقة"},{"en":"nail","ar":"مسمار"},{"en":"carpenter","ar":"نجار"}],"sentences":[{"ar":"دي أقوى لوح خشب","w":["This","is","the","strongest","board"]},{"ar":"دي أصعب شغلانة","w":["That","is","the","hardest","job"]},{"ar":"النجار بيستخدم شاكوش","w":["The","carpenter","uses","a","hammer"]}],"quiz":[{"q":"Of the three tools, this is the ___.","o":["heaviest","heavier","heavy"],"a":0},{"q":"Someone who makes things from wood is a ___.","o":["carpenter","nurse","photographer"],"a":0}],"reading":{"title":"A Day at Work","text":"At a school event, Amal photographs the show. A carpenter repairs a broken stage step before the actors arrive. The teachers check that everyone can use the step safely.","qs":[{"q":"Who takes pictures?","o":["Amal","The carpenter","An actor"],"a":0},{"q":"What does the carpenter repair?","o":["A stage step","A camera","A window"],"a":0}]}},
  {"key":"primary-g4-u6","sec":"primary","grade":"الصف الرابع الابتدائي","unit":6,"title":"The Hundred Dresses","words":[{"en":"dress","ar":"فستان"},{"en":"closet","ar":"خزانة ملابس"},{"en":"playground","ar":"ملعب"},{"en":"competition","ar":"مسابقة"},{"en":"drawings","ar":"رسومات"},{"en":"medal","ar":"ميدالية"},{"en":"winner","ar":"فائز"},{"en":"absent","ar":"غائب"},{"en":"apologize","ar":"يعتذر"},{"en":"bullying","ar":"تنمر"}],"sentences":[{"ar":"الفائز بياخد ميدالية","w":["The","winner","receives","a","medal"]},{"ar":"هي بتحط فستانها في الدولاب","w":["She","puts","her","dress","in","the","closet"]},{"ar":"مها بتقرر تعتذر","w":["Maha","decides","to","apologize"]}],"quiz":[{"q":"If you hurt someone's feelings, you can ___.","o":["apologize","hide","win"],"a":0},{"q":"A student who did not come to school is ___.","o":["absent","popular","early"],"a":0}],"reading":{"title":"The Hundred Dresses","text":"A class holds a drawing competition. Karim laughs at a classmate's picture, then sees how upset she is. He apologizes and asks her to tell him about the picture. She explains why she drew it.","qs":[{"q":"Why does Karim apologize?","o":["He laughed at a classmate's picture.","He lost his medal.","He forgot his picture."],"a":0},{"q":"What is the class competition about?","o":["Drawing","Running","Singing"],"a":0}]}},
  {"key":"primary-g5-u1","sec":"primary","grade":"الصف الخامس الابتدائي","unit":1,"title":"Food, Nature, and Culture","words":[{"en":"crocodile","ar":"تمساح"},{"en":"hunt","ar":"يصطاد"},{"en":"insects","ar":"حشرات"},{"en":"trunk","ar":"جذع شجرة"},{"en":"crown","ar":"تاج"},{"en":"selfish","ar":"أناني"},{"en":"shade","ar":"ظل"},{"en":"branch","ar":"غصن"},{"en":"recipe","ar":"وصفة"},{"en":"flyer","ar":"منشور إعلاني"}],"sentences":[{"ar":"إحنا غالبًا بنتغدى مع بعض","w":["We","usually","eat","lunch","together"]},{"ar":"هو عمره ما بيسيب أكل تحت الشجرة","w":["He","never","leaves","food","under","the","tree"]},{"ar":"منى كتير بتجرب وصفة جديدة","w":["Mona","often","tries","a","new","recipe"]}],"quiz":[{"q":"I ___ drink water in the morning.","o":["usually","yesterday","tomorrow"],"a":0},{"q":"A ___ tells you how to make a dish.","o":["recipe","branch","crown"],"a":0}],"reading":{"title":"Food, Nature, and Culture","text":"On Fridays, Sara's family usually eats together. This week, her aunt brings a recipe for lentil soup. After the meal, everyone sits in the shade while Sara makes a flyer for a school food fair.","qs":[{"q":"Who brings the recipe?","o":["Her aunt","Her brother","Her father"],"a":0},{"q":"Why does Sara make a flyer?","o":["For a school food fair","To label a tree","To buy soup"],"a":0}]}},
  {"key":"primary-g5-u2","sec":"primary","grade":"الصف الخامس الابتدائي","unit":2,"title":"My Healthy Body","words":[{"en":"fit","ar":"لائق بدنيًا"},{"en":"stressed","ar":"متوتر"},{"en":"lungs","ar":"رئتان"},{"en":"muscles","ar":"عضلات"},{"en":"organ","ar":"عضو"},{"en":"blood","ar":"دم"},{"en":"vessels","ar":"أوعية"},{"en":"fist","ar":"قبضة اليد"},{"en":"oxygen","ar":"أكسجين"},{"en":"nutrients","ar":"عناصر غذائية"}],"sentences":[{"ar":"الرئة عضو","w":["A","lung","is","an","organ"]},{"ar":"معاك أي مياه","w":["Do","you","have","any","water"]},{"ar":"إحنا محتاجين بعض العناصر الغذائية","w":["We","need","some","nutrients"]}],"quiz":[{"q":"A lung is ___ organ.","o":["an","a","any"],"a":0},{"q":"There is not ___ water in the bottle.","o":["any","some","an"],"a":0}],"reading":{"title":"My Healthy Body","text":"Ola felt stressed before a race. She took three slow breaths, drank some water and walked for a few minutes. After warming up, she felt ready to run.","qs":[{"q":"When did Ola feel stressed?","o":["Before the race","After the race","Before dinner"],"a":0},{"q":"Which did Ola do first?","o":["She took slow breaths.","She ran.","She drank water."],"a":0}]}},
  {"key":"primary-g5-u3","sec":"primary","grade":"الصف الخامس الابتدائي","unit":3,"title":"When Nature Changes","words":[{"en":"storm","ar":"عاصفة"},{"en":"flood","ar":"فيضان"},{"en":"drought","ar":"جفاف"},{"en":"wildfire","ar":"حريق غابات"},{"en":"heatwave","ar":"موجة حر"},{"en":"safely","ar":"بأمان"},{"en":"peaceful","ar":"هادئ"},{"en":"pond","ar":"بركة"},{"en":"well","ar":"بئر"},{"en":"flies","ar":"ذباب"}],"sentences":[{"ar":"رحت فين امبارح","w":["Where","did","you","go","yesterday"]},{"ar":"هما ماخرجوش أثناء العاصفة","w":["They","did","not","leave","during","the","storm"]},{"ar":"المطر الشديد غرق الطريق","w":["Heavy","rain","flooded","the","path"]}],"quiz":[{"q":"Where ___ you go during the storm?","o":["did","do","were"],"a":0},{"q":"The pond ___ yesterday.","o":["overflowed","overflow","overflows"],"a":0}],"reading":{"title":"When Nature Changes","text":"Last night, a storm flooded the path near Adel's home. In the morning, he took a different path with his father. They arrived at school safely and told their teacher about the flood.","qs":[{"q":"Why did Adel take a different path?","o":["The usual path was flooded.","He had a new school.","He lost his bag."],"a":0},{"q":"Who went with him?","o":["His father","His teacher","His brother"],"a":0}]}},
  {"key":"primary-g5-u4","sec":"primary","grade":"الصف الخامس الابتدائي","unit":4,"title":"My Community","words":[{"en":"restaurant","ar":"مطعم"},{"en":"bakery","ar":"مخبز"},{"en":"supermarket","ar":"سوبر ماركت"},{"en":"club","ar":"نادٍ"},{"en":"field","ar":"ملعب"},{"en":"cottage","ar":"بيت ريفي صغير"},{"en":"barn","ar":"حظيرة"},{"en":"main square","ar":"الميدان الرئيسي"},{"en":"theme park","ar":"مدينة ملاهٍ"}],"sentences":[{"ar":"بنتقابل الساعة سبعة","w":["We","meet","at","seven"]},{"ar":"المخبز بيفتح يوم الجمعة","w":["The","bakery","opens","on","Friday"]},{"ar":"المعرض بيتعمل في يونيو","w":["The","fair","takes","place","in","June"]}],"quiz":[{"q":"The club meets ___ Monday.","o":["on","at","in"],"a":0},{"q":"The festival is ___ July.","o":["in","on","at"],"a":0}],"reading":{"title":"My Community","text":"Karim meets his cousin at nine on Friday. They buy bread at the bakery, then walk to the main square. They plan to visit the theme park in June.","qs":[{"q":"When do they meet on Friday?","o":["At nine","At seven","At noon"],"a":0},{"q":"Where do they buy bread?","o":["At the bakery","At the club","At the theme park"],"a":0}]}},
  {"key":"primary-g5-u5","sec":"primary","grade":"الصف الخامس الابتدائي","unit":5,"title":"Our World, Our Resources","words":[{"en":"sunlight","ar":"ضوء الشمس"},{"en":"soil","ar":"تربة"},{"en":"minerals","ar":"معادن"},{"en":"wind","ar":"رياح"},{"en":"cotton","ar":"قطن"},{"en":"electricity","ar":"كهرباء"},{"en":"fertile","ar":"خصبة"},{"en":"cargo","ar":"حمولة"},{"en":"path","ar":"ممر"},{"en":"load","ar":"حِمل"}],"sentences":[{"ar":"الحِمل ده أتقل من التاني","w":["This","load","is","heavier","than","that","one"]},{"ar":"التربة المبلولة أغمق من الناشفة","w":["Wet","soil","is","darker","than","dry","soil"]},{"ar":"الرياح أقوى النهارده","w":["The","wind","is","stronger","today"]}],"quiz":[{"q":"The top layer is ___ than the bottom layer.","o":["thicker","thickest","thick"],"a":0},{"q":"An electric lamp needs ___ to work.","o":["electricity","soil","cotton"],"a":0}],"reading":{"title":"Our World, Our Resources","text":"Two pots sit by a window. The pot nearer the window gets more sunlight. Mariam gives each pot the same amount of water and notices that the plant near the window grows faster.","qs":[{"q":"Which pot gets more sunlight?","o":["The one nearer the window","The one far from the window","Both equally"],"a":0},{"q":"What does Mariam keep the same?","o":["The amount of water","The amount of sunlight","The speed of growth"],"a":0}]}},
  {"key":"primary-g5-u6","sec":"primary","grade":"الصف الخامس الابتدائي","unit":6,"title":"The Talking Earth","words":[{"en":"canoe","ar":"زورق"},{"en":"earth","ar":"الأرض"},{"en":"swamp","ar":"مستنقع"},{"en":"alligator","ar":"قاطور"},{"en":"owl","ar":"بومة"},{"en":"shell","ar":"صدفة"},{"en":"scientist","ar":"عالِم"},{"en":"splash","ar":"رذاذ"},{"en":"national park","ar":"محمية وطنية"}],"sentences":[{"ar":"امبارح شفنا بومة","w":["Yesterday","we","saw","an","owl"]},{"ar":"الزورق قريب من الضفة","w":["The","canoe","is","near","the","bank"]},{"ar":"عالِم حكى لنا عن المستنقع","w":["A","scientist","told","us","about","the","swamp"]}],"quiz":[{"q":"Yesterday I ___ a splash near the canoe.","o":["heard","hear","hearing"],"a":0},{"q":"An owl is a kind of ___.","o":["bird","fish","insect"],"a":0}],"reading":{"title":"The Talking Earth","text":"Yara spent a morning in a national park. From her canoe, she saw ripples moving through the swamp. A scientist explained how the area gives birds and other animals a place to live. The visit made Yara want to learn more about wetlands.","qs":[{"q":"What was Yara riding in?","o":["A canoe","A bus","A train"],"a":0},{"q":"Why did the scientist talk about the area?","o":["It gives animals a place to live.","It is a new town.","It is empty."],"a":0}]}},
  {"key":"primary-g6-u1","sec":"primary","grade":"الصف السادس الابتدائي","unit":1,"title":"Amazing Places in Egypt","words":[{"en":"souvenirs","ar":"تذكارات"},{"en":"furniture","ar":"أثاث"},{"en":"museum","ar":"متحف"},{"en":"ancient","ar":"قديم جدًا"},{"en":"snorkel","ar":"يسبح بأنبوب تنفّس"},{"en":"landscape","ar":"منظر طبيعي"},{"en":"coral reefs","ar":"شعاب مرجانية"},{"en":"marine life","ar":"حياة بحرية"}],"sentences":[{"ar":"الزوار بيصوروا المنظر الطبيعي","w":["Visitors","take","photos","of","the","landscape"]},{"ar":"عمي بيصنع أثاث","w":["My","uncle","makes","furniture"]},{"ar":"السياح بيشتروا تذكارات من السوق","w":["Tourists","buy","souvenirs","at","the","market"]}],"quiz":[{"q":"My uncle ___ furniture in Damietta.","o":["makes","make","making"],"a":0},{"q":"Coral reefs are found in the ___.","o":["sea","desert","market"],"a":0}],"reading":{"title":"Amazing Places in Egypt","text":"Heba takes visitors to a small museum in the morning. Later, they buy souvenirs at a market. The group takes photos from a hill before going home.","qs":[{"q":"Where does the group go first?","o":["A museum","A market","A hill"],"a":0},{"q":"Why do they stop on the hill?","o":["To take photos","To buy furniture","To swim"],"a":0}]}},
  {"key":"primary-g6-u2","sec":"primary","grade":"الصف السادس الابتدائي","unit":2,"title":"Our Nature","words":[{"en":"weeds","ar":"حشائش ضارة"},{"en":"hibiscus","ar":"كركديه"},{"en":"basil","ar":"ريحان"},{"en":"flavor","ar":"نكهة"},{"en":"habitat","ar":"موطن طبيعي"},{"en":"environment","ar":"بيئة"},{"en":"survive","ar":"يبقى حيًا"},{"en":"shore","ar":"شاطئ"},{"en":"guide","ar":"مرشد"},{"en":"rare","ar":"نادر"}],"sentences":[{"ar":"الأطفال بيسقوا الريحان","w":["The","children","are","watering","the","basil"]},{"ar":"إحنا بندور على طائر نادر","w":["We","are","looking","for","a","rare","bird"]},{"ar":"السلحفاة بتعوم قريب من الشط","w":["The","turtle","is","swimming","near","the","shore"]}],"quiz":[{"q":"She ___ watering the plants now.","o":["is","are","am"],"a":0},{"q":"A place where an animal naturally lives is its ___.","o":["habitat","flavor","guide"],"a":0}],"reading":{"title":"Our Nature","text":"Nour and Fady are caring for plants in the school garden. Nour is pulling out weeds while Fady is watering the basil. They leave one corner wild so insects keep a habitat.","qs":[{"q":"What is Fady watering?","o":["Basil","Hibiscus","A tree"],"a":0},{"q":"Why do they leave a corner wild?","o":["To give insects a habitat","To build a classroom","To grow more basil"],"a":0}]}},
  {"key":"primary-g6-u3","sec":"primary","grade":"الصف السادس الابتدائي","unit":3,"title":"Community Builders","words":[{"en":"paramedic","ar":"مسعف"},{"en":"architect","ar":"مهندس معماري"},{"en":"mechanic","ar":"ميكانيكي"},{"en":"tailor","ar":"خيّاط"},{"en":"community","ar":"مجتمع"},{"en":"vehicle","ar":"مركبة"},{"en":"emergency","ar":"حالة طارئة"},{"en":"brave","ar":"شجاع"},{"en":"research","ar":"بحث"}],"sentences":[{"ar":"الميكانيكي يقدر يصلح المركبة دي","w":["A","mechanic","can","fix","this","vehicle"]},{"ar":"الخياط يقدر يصلح الجاكت بتاعي","w":["The","tailor","is","able","to","repair","my","jacket"]},{"ar":"المسعف يقدر يساعد في حالة طارئة","w":["A","paramedic","can","help","in","an","emergency"]}],"quiz":[{"q":"An architect ___ design a building.","o":["can","cans","can to"],"a":0},{"q":"A person who fixes vehicles is a ___.","o":["mechanic","tailor","paramedic"],"a":0}],"reading":{"title":"Community Builders","text":"A community center needs a new room. An architect draws a plan so people can move safely inside it. A tailor in the neighborhood makes curtains, and several volunteers help put the room in order.","qs":[{"q":"Who draws the plan?","o":["An architect","A tailor","A paramedic"],"a":0},{"q":"What does the tailor make?","o":["Curtains","A plan","A vehicle"],"a":0}]}},
  {"key":"primary-g6-u4","sec":"primary","grade":"الصف السادس الابتدائي","unit":4,"title":"Resources Around Us","words":[{"en":"material","ar":"مادة"},{"en":"ancient","ar":"قديم جدًا"},{"en":"decorate","ar":"يزيّن"},{"en":"pollute","ar":"يلوّث"},{"en":"waste","ar":"يهدر"},{"en":"climate","ar":"مناخ"},{"en":"protect","ar":"يحمي"},{"en":"granite","ar":"جرانيت"},{"en":"clay","ar":"طين"},{"en":"linen","ar":"كتان"}],"sentences":[{"ar":"المفروض نحمي النهر","w":["We","should","protect","the","river"]},{"ar":"ممنوع تهدر الميه","w":["You","must","not","waste","water"]},{"ar":"هما بيستخدموا الطين عشان يعملوا أواني","w":["They","use","clay","to","make","pots"]}],"quiz":[{"q":"We ___ waste clean water.","o":["must not","should to","need"],"a":0},{"q":"Granite is a type of ___.","o":["stone","cloth","wood"],"a":0}],"reading":{"title":"Resources Around Us","text":"A school group visits a workshop. One worker makes pots from clay. Another repairs old tools so the workshop can reuse them. The students plan to reuse materials in their own classroom.","qs":[{"q":"What are the pots made of?","o":["Clay","Linen","Granite"],"a":0},{"q":"Why are the tools repaired?","o":["So they can be reused","So they can be thrown away","So they can decorate the river"],"a":0}]}},
  {"key":"primary-g6-u5","sec":"primary","grade":"الصف السادس الابتدائي","unit":5,"title":"Made in Egypt","words":[{"en":"passport","ar":"جواز سفر"},{"en":"luggage","ar":"أمتعة"},{"en":"souvenir","ar":"تذكار"},{"en":"brochure","ar":"كتيّب"},{"en":"exhibition","ar":"معرض"},{"en":"pack","ar":"يحزم"},{"en":"board","ar":"يصعد إلى وسيلة نقل"},{"en":"mummy","ar":"مومياء"},{"en":"entrance","ar":"مدخل"},{"en":"wisdom","ar":"حكمة"}],"sentences":[{"ar":"جهزنا شنطنا امبارح","w":["We","packed","our","bags","yesterday"]},{"ar":"زاروا معرض في القاهرة","w":["They","visited","an","exhibition","in","Cairo"]},{"ar":"اشتريت تذكار صغير","w":["I","bought","a","small","souvenir"]}],"quiz":[{"q":"We ___ a brochure at the entrance yesterday.","o":["picked up","pick up","picks up"],"a":0},{"q":"You usually put clothes in your ___.","o":["luggage","passport","entrance"],"a":0}],"reading":{"title":"Made in Egypt","text":"Last Saturday, Rahma visited an exhibition with her uncle. She picked up a brochure at the entrance and used it to find a display of ancient tools. She bought a small souvenir before they left.","qs":[{"q":"What did Rahma use to find the display?","o":["A brochure","A passport","A suitcase"],"a":0},{"q":"When did she buy the souvenir?","o":["Before leaving","Before arriving","At home"],"a":0}]}},
  {"key":"primary-g6-u6","sec":"primary","grade":"الصف السادس الابتدائي","unit":6,"title":"Water Savers","words":[{"en":"drip","ar":"يقطر"},{"en":"overflow","ar":"يفيض"},{"en":"puddles","ar":"برك صغيرة"},{"en":"leak","ar":"تسرّب"},{"en":"hallway","ar":"ممر"},{"en":"hose","ar":"خرطوم"},{"en":"tap","ar":"صنبور"},{"en":"pipe","ar":"ماسورة"}],"sentences":[{"ar":"الحنفية بدأت تنقط","w":["The","tap","started","to","drip"]},{"ar":"لاحظوا تسريب في الممر","w":["They","noticed","a","leak","in","the","hallway"]},{"ar":"الأطفال اشتغلوا سوا عشان يوفروا الميه","w":["The","children","worked","together","to","save","water"]}],"quiz":[{"q":"Water can ___ slowly from a loose tap.","o":["drip","jump","burn"],"a":0},{"q":"A ___ carries water through a building.","o":["pipe","sign","hallway"],"a":0}],"reading":{"title":"Water Savers","text":"Lina saw puddles in the school hallway. She told a teacher, who found a leaking pipe. After the pipe was fixed, the class made signs to remind everyone to report leaks early.","qs":[{"q":"What made the puddles?","o":["A leaking pipe","An open window","Someone's drink"],"a":0},{"q":"Why did the class make signs?","o":["To get people to report leaks early","To find a classroom","To announce a race"],"a":0}]}},
  {"key":"prep-g1-u1","sec":"prep","grade":"الصف الأول الإعدادي","unit":1,"title":"Life in a Digital World","words":[{"en":"laptop","ar":"حاسوب محمول"},{"en":"tablet","ar":"جهاز لوحي"},{"en":"download","ar":"ينزّل ملفًا"},{"en":"smartboard","ar":"سبورة ذكية"},{"en":"website","ar":"موقع إلكتروني"},{"en":"online","ar":"متصل بالإنترنت"},{"en":"screen","ar":"شاشة"},{"en":"email","ar":"بريد إلكتروني"},{"en":"search","ar":"يبحث"},{"en":"digital","ar":"رقمي"}],"sentences":[{"ar":"هي غالبًا بتقرأ كتب إلكترونية على التابلت","w":["She","usually","reads","ebooks","on","her","tablet"]},{"ar":"أحيانًا بنستخدم السبورة الذكية في الفصل","w":["We","sometimes","use","the","smartboard","in","class"]},{"ar":"أنا عمري ما باخد اللابتوب للحديقة","w":["I","never","bring","my","laptop","to","the","park"]}],"quiz":[{"q":"He ___ checks the school website after lunch.","o":["usually","yesterday","tomorrow"],"a":0},{"q":"To save a file from the internet to your device, you ___ it.","o":["download","draw","print"],"a":0}],"reading":{"title":"Life in a Digital World","text":"Youssef usually checks his school website after lunch. On Monday, he downloads a short story and reads it on his tablet. At night, he puts the tablet away and reads a paper book before bed.","qs":[{"q":"What does Youssef download?","o":["A short story","A game","A photo"],"a":0},{"q":"What does he do before bed?","o":["Reads a paper book","Checks his email","Plays a game"],"a":0}]}},
  {"key":"prep-g1-u2","sec":"prep","grade":"الصف الأول الإعدادي","unit":2,"title":"Learning to Learn","words":[{"en":"visual","ar":"بصري"},{"en":"auditory","ar":"سمعي"},{"en":"kinesthetic","ar":"حركي"},{"en":"experiments","ar":"تجارب"},{"en":"mind map","ar":"خريطة ذهنية"},{"en":"benefits","ar":"فوائد"},{"en":"communicate","ar":"يتواصل"},{"en":"leadership","ar":"قيادة"},{"en":"experience","ar":"خبرة"}],"sentences":[{"ar":"إحنا بنرسم خريطة ذهنية","w":["We","are","drawing","a","mind","map"]},{"ar":"زميلي يقدر يشرح التجربة","w":["My","partner","can","explain","the","experiment"]},{"ar":"هي بتقرأ ملاحظاتها دلوقتي","w":["She","is","reading","her","notes","now"]}],"quiz":[{"q":"Mariam ___ making a mind map right now.","o":["is","are","am"],"a":0},{"q":"She can ___ the idea in her own words.","o":["explain","explains","explaining"],"a":0}],"reading":{"title":"Learning to Learn","text":"Mariam is studying for a science quiz. First, she makes a mind map. Next, she explains it to a friend without looking at her notes. His question helps her notice one idea she needs to review.","qs":[{"q":"What does Mariam make first?","o":["A mind map","A poster","A model"],"a":0},{"q":"How does her friend help?","o":["He asks a question.","He takes the quiz for her.","He gives her a new tablet."],"a":0}]}},
  {"key":"prep-g1-u3","sec":"prep","grade":"الصف الأول الإعدادي","unit":3,"title":"Role Models","words":[{"en":"hero","ar":"بطل"},{"en":"inspire","ar":"يُلهم"},{"en":"brave","ar":"شجاع"},{"en":"determined","ar":"مصمّم"},{"en":"caring","ar":"مهتم بالآخرين"},{"en":"role model","ar":"قدوة"},{"en":"achievement","ar":"إنجاز"},{"en":"community","ar":"مجتمع"},{"en":"awards","ar":"جوائز"},{"en":"honesty","ar":"أمانة"}],"sentences":[{"ar":"جارنا ألهم طلبة كتير","w":["Our","neighbor","inspired","many","students"]},{"ar":"هي كسبت جايزة السنة اللي فاتت","w":["She","won","an","award","last","year"]},{"ar":"المتطوعين ساعدوا مجتمعهم","w":["The","volunteers","helped","their","community"]}],"quiz":[{"q":"The neighbor ___ the club last year.","o":["started","starts","starting"],"a":0},{"q":"A person whose example you want to follow is a ___.","o":["role model","leaderboard","stranger"],"a":0}],"reading":{"title":"Role Models","text":"When Dalia was ten, a neighbor opened a reading club for children. She asked older pupils to help younger ones choose books. Dalia later became a volunteer because the neighbor showed her how small actions can help.","qs":[{"q":"What did the neighbor open?","o":["A reading club","A bookshop","A science club"],"a":0},{"q":"Why did Dalia volunteer?","o":["Her neighbor inspired her.","She wanted to win a race.","She needed to buy a book."],"a":0}]}},
  {"key":"prep-g1-u4","sec":"prep","grade":"الصف الأول الإعدادي","unit":4,"title":"Smart Choices","words":[{"en":"decision","ar":"قرار"},{"en":"fair","ar":"عادل"},{"en":"proud","ar":"فخور"},{"en":"improve","ar":"يحسّن"},{"en":"promise","ar":"وعد"},{"en":"choice","ar":"اختيار"},{"en":"wise","ar":"حكيم"},{"en":"careless","ar":"مهمل"},{"en":"risk","ar":"مخاطرة"},{"en":"outcome","ar":"نتيجة"}],"sentences":[{"ar":"لو سمعت هتفهم","w":["If","you","listen","you","will","understand"]},{"ar":"المفروض تتأكد من المعلومات الأول","w":["You","should","check","the","facts","first"]},{"ar":"المفروض نختار حل عادل","w":["We","should","choose","a","fair","solution"]}],"quiz":[{"q":"If we share the work, we ___ sooner.","o":["will finish","finished","have finished"],"a":0},{"q":"When you are unsure, you ___ ask for advice.","o":["should","should to","are"],"a":0}],"reading":{"title":"Smart Choices","text":"The class has one tablet and two groups need it. Amir suggests a fair choice: use a timer and give both groups the same time. The second group prepares notes while it waits. Both finish their tasks before lunch.","qs":[{"q":"What makes the plan fair?","o":["Both groups get the same time.","One group keeps the tablet.","The teacher buys two tablets."],"a":0},{"q":"What does the second group do while waiting?","o":["Prepares notes","Leaves school","Plays outside"],"a":0}]}},
  {"key":"prep-g1-u5","sec":"prep","grade":"الصف الأول الإعدادي","unit":5,"title":"Future Dreams","words":[{"en":"ambition","ar":"طموح"},{"en":"develop","ar":"يطوّر"},{"en":"opportunities","ar":"فرص"},{"en":"plan","ar":"خطة"},{"en":"passion","ar":"شغف"},{"en":"skill","ar":"مهارة"},{"en":"profession","ar":"مهنة"},{"en":"goal","ar":"هدف"},{"en":"talent","ar":"موهبة"},{"en":"training","ar":"تدريب"}],"sentences":[{"ar":"أنا ناوي أطوّر مهاراتي","w":["I","am","going","to","develop","my","skills"]},{"ar":"هي ناوية تشترك في دورة تدريبية","w":["She","is","going","to","join","a","training","course"]},{"ar":"هما ناويين يتعرفوا على مهن مختلفة","w":["They","are","going","to","explore","different","jobs"]}],"quiz":[{"q":"Rana ___ going to draw a plan.","o":["is","are","am"],"a":0},{"q":"A job that needs special training is a ___.","o":["profession","hobby","break"],"a":0}],"reading":{"title":"Future Dreams","text":"Rana's goal is to design buildings. This summer, she is going to learn to draw simple plans. Her aunt offers to show her how architects work, so Rana can decide what skills to develop next.","qs":[{"q":"What is Rana going to learn this summer?","o":["To draw plans","To make music","To drive"],"a":0},{"q":"Who offers to help?","o":["Her aunt","Her brother","Her teacher"],"a":0}]}},
  {"key":"prep-g1-u6","sec":"prep","grade":"الصف الأول الإعدادي","unit":6,"title":"Global Citizens","words":[{"en":"respect","ar":"يحترم"},{"en":"encourage","ar":"يشجّع"},{"en":"volunteer","ar":"يتطوّع"},{"en":"responsibility","ar":"مسؤولية"},{"en":"environment","ar":"بيئة"},{"en":"culture","ar":"ثقافة"},{"en":"diversity","ar":"تنوّع"},{"en":"rights","ar":"حقوق"},{"en":"duties","ar":"واجبات"},{"en":"participate","ar":"يشارك"}],"sentences":[{"ar":"لازم نحترم الثقافات التانية","w":["We","must","respect","other","cultures"]},{"ar":"ممنوع نسيب زبالة في الحديقة","w":["We","must","not","leave","litter","in","the","park"]},{"ar":"الطلبة ممكن يتطوعوا في مجتمعهم","w":["Students","can","volunteer","in","their","community"]}],"quiz":[{"q":"We ___ leave trash in the park.","o":["must not","must to","are"],"a":0},{"q":"The word for having many different kinds or backgrounds is ___.","o":["diversity","pollution","training"],"a":0}],"reading":{"title":"Global Citizens","text":"A youth club invites people from different cultures to talk about their favorite games. Everyone listens and asks questions politely. The volunteers then lead a park clean-up to put their shared responsibility into practice.","qs":[{"q":"How do participants show respect?","o":["They listen and ask politely.","They interrupt every speaker.","They ignore people."],"a":0},{"q":"What do the volunteers do next?","o":["Lead a park clean-up","Organize an exam","Close the club"],"a":0}]}},
  {"key":"prep-g3-u1","sec":"prep","grade":"الصف الثالث الإعدادي","unit":1,"title":"Personal Identity","words":[{"en":"identity","ar":"هوية"},{"en":"strength","ar":"نقطة قوة"},{"en":"weakness","ar":"نقطة ضعف"},{"en":"curious","ar":"فضولي"},{"en":"self-respect","ar":"احترام النفس"},{"en":"honest","ar":"صادق"},{"en":"confident","ar":"واثق"},{"en":"qualities","ar":"صفات"}],"sentences":[{"ar":"هي عارفة نقاط قوتها بقالها سنين","w":["She","has","known","her","strengths","for","years"]},{"ar":"أنا حاسس بثقة أكبر من سبتمبر","w":["I","have","felt","more","confident","since","September"]},{"ar":"أصحابي ساعدوني أفهم نفسي","w":["My","friends","have","helped","me","understand","myself"]}],"quiz":[{"q":"She has kept a journal ___ March.","o":["since","for","during"],"a":0},{"q":"I have known my best friend ___ four years.","o":["for","since","at"],"a":0}],"reading":{"title":"Personal Identity","text":"Karim used to think being quiet was always a weakness. During a group project, he listened carefully and noticed a problem nobody else had seen. Since that day, he has treated careful listening as one of his strengths.","qs":[{"q":"What changed Karim's view of himself?","o":["He noticed a problem during a project.","He started a new sport.","He moved to another school."],"a":0},{"q":"What does Karim now see as a strength?","o":["Careful listening","Talking all the time","Working alone"],"a":0}]}},
  {"key":"prep-g3-u2","sec":"prep","grade":"الصف الثالث الإعدادي","unit":2,"title":"Communication with Family and Friends","words":[{"en":"communication","ar":"تواصل"},{"en":"connection","ar":"صلة"},{"en":"siblings","ar":"إخوة وأخوات"},{"en":"respectful","ar":"محترم"},{"en":"supportive","ar":"داعم"},{"en":"bond","ar":"رابطة"},{"en":"resolve","ar":"يحل"},{"en":"awkward","ar":"محْرج"},{"en":"distractions","ar":"مشتتات"},{"en":"gesture","ar":"إشارة"}],"sentences":[{"ar":"لو كنت سمعت كنت فهمت","w":["If","I","had","listened","I","would","have","understood"]},{"ar":"الرد باحترام ممكن يقوي العلاقة","w":["A","respectful","reply","can","strengthen","a","bond"]},{"ar":"إخواتي بيبعدوا المشتتات قبل العشا","w":["My","siblings","put","away","distractions","before","dinner"]}],"quiz":[{"q":"If Dana had explained, her brother ___ understood.","o":["would have","will have","would"],"a":0},{"q":"Something that takes your attention away is a ___.","o":["distraction","gesture","bond"],"a":0}],"reading":{"title":"Communication with Family and Friends","text":"Dana sent her brother a brief message that sounded angry. When they met, he explained how he had read it. Dana apologized and said she had been in a hurry. They agreed to talk in person about important things.","qs":[{"q":"Why did Dana's brother misunderstand her?","o":["Her brief message sounded angry.","His phone was broken.","He did not know her number."],"a":0},{"q":"What did they agree to do?","o":["Talk in person about important things","Stop talking completely","Send shorter messages"],"a":0}]}},
  {"key":"prep-g3-u3","sec":"prep","grade":"الصف الثالث الإعدادي","unit":3,"title":"Artificial Intelligence","words":[{"en":"robot","ar":"روبوت"},{"en":"innovation","ar":"ابتكار"},{"en":"future","ar":"مستقبل"},{"en":"feedback","ar":"ملاحظات"},{"en":"customized","ar":"مُخصّص"},{"en":"instantly","ar":"فورًا"},{"en":"advanced","ar":"متقدّم"},{"en":"smart","ar":"ذكي"},{"en":"limits","ar":"حدود"},{"en":"machine learning","ar":"تعلّم الآلة"}],"sentences":[{"ar":"الإجابات هيراجعها مدرس","w":["The","answers","will","be","checked","by","a","teacher"]},{"ar":"روبوت جديد هيتجرّب يوم الاتنين","w":["A","new","robot","will","be","tested","on","Monday"]},{"ar":"التطبيق بيدينا ملاحظات فورًا","w":["The","app","gives","us","feedback","instantly"]}],"quiz":[{"q":"The new tool will ___ tested next week.","o":["be","been","being"],"a":0},{"q":"Feedback that arrives immediately comes ___.","o":["instantly","rarely","yesterday"],"a":0}],"reading":{"title":"Artificial Intelligence","text":"A class tests a tool that suggests study questions. It gives feedback instantly, but one suggestion contains a mistake. The teacher asks the pupils to check doubtful answers in their books. They keep the useful questions and correct the others.","qs":[{"q":"Why do pupils check their books?","o":["One suggestion is wrong.","The tool cannot read text.","The books were closed all week."],"a":0},{"q":"What do they do with useful questions?","o":["They keep them.","They remove them.","They hide them from the teacher."],"a":0}]}},
  {"key":"prep-g3-u4","sec":"prep","grade":"الصف الثالث الإعدادي","unit":4,"title":"Screen Time","words":[{"en":"screen time","ar":"وقت الشاشة"},{"en":"entertainment","ar":"ترفيه"},{"en":"expert","ar":"خبير"},{"en":"balance","ar":"توازن"},{"en":"physical","ar":"بدني"},{"en":"focused","ar":"مركّز"},{"en":"modern","ar":"حديث"},{"en":"distraction","ar":"مشتّت"}],"sentences":[{"ar":"المفروض نوازن بين الشغل والترفيه","w":["We","should","balance","work","and","entertainment"]},{"ar":"لازم تطفي تليفونك في الامتحان ده","w":["You","must","turn","off","your","phone","in","this","exam"]},{"ar":"مابقدرش أركز والإشعارات شغالة","w":["I","cannot","stay","focused","with","alerts","on"]}],"quiz":[{"q":"You ___ check your messages during the test. It is against the rules.","o":["must not","should to","can to"],"a":0},{"q":"An alert can be a ___ while you study.","o":["distraction","balance","promise"],"a":0}],"reading":{"title":"Screen Time","text":"Nader kept checking his phone while he did homework. He turned off alerts for half an hour and finished his work faster. He still played a game later, but setting a clear time for it helped him stay focused.","qs":[{"q":"What helped Nader finish faster?","o":["Turning off alerts","Starting another game","Taking more calls"],"a":0},{"q":"Did Nader stop playing games completely?","o":["No. He played later.","Yes, permanently.","Yes, before starting homework and never again."],"a":0}]}},
  {"key":"prep-g3-u5","sec":"prep","grade":"الصف الثالث الإعدادي","unit":5,"title":"Design Thinking","words":[{"en":"problem","ar":"مشكلة"},{"en":"solution","ar":"حل"},{"en":"prototype","ar":"نموذج أولي"},{"en":"test","ar":"يجرّب"},{"en":"feedback","ar":"ملاحظات"},{"en":"brainstorm","ar":"يولّد أفكارًا"},{"en":"challenge","ar":"تحدٍّ"},{"en":"creativity","ar":"إبداع"}],"sentences":[{"ar":"اسأل الطلبة عن المشكلة الأول","w":["First","ask","students","about","the","problem"]},{"ar":"وبعدين جرّب النموذج الأولي معاهم","w":["Then","test","the","prototype","with","them"]},{"ar":"وفي الآخر استخدم ملاحظاتهم عشان تحسّنه","w":["Finally","use","their","feedback","to","improve","it"]}],"quiz":[{"q":"___, test your idea with a small group before launch.","o":["Next","Never","Neither"],"a":0},{"q":"An early version made for testing is a ___.","o":["prototype","challenge","survey"],"a":0}],"reading":{"title":"Design Thinking","text":"Pupils notice that lost items pile up in the hall. They brainstorm ways to sort them and make a prototype with three boxes. After testing it, younger pupils say the labels are hard to read. The team replaces the labels with larger text and pictures.","qs":[{"q":"What do they change after the test?","o":["The labels","The hall","The school hours"],"a":0},{"q":"What do they build at first?","o":["A prototype with three boxes","A digital timetable","A new classroom"],"a":0}]}},
  {"key":"prep-g3-u6","sec":"prep","grade":"الصف الثالث الإعدادي","unit":6,"title":"Why Do We Like Stories?","words":[{"en":"moral","ar":"عبرة"},{"en":"empathy","ar":"تعاطف"},{"en":"conflict","ar":"صراع"},{"en":"critically","ar":"بنظرة ناقدة"},{"en":"spark","ar":"يشعل"},{"en":"aware","ar":"مدرك"},{"en":"various","ar":"متنوع"},{"en":"ambition","ar":"طموح"},{"en":"point of view","ar":"وجهة نظر"}],"sentences":[{"ar":"هي قالت إن النهاية عجبتها","w":["She","said","she","liked","the","ending"]},{"ar":"القارئ فهم وجهة نظر تانية","w":["The","reader","understood","another","point","of","view"]},{"ar":"هو قال إن القصص ممكن تقوّي التعاطف","w":["He","said","that","stories","can","build","empathy"]}],"quiz":[{"q":"“I like the ending,” she said. She said she ___ the ending.","o":["liked","likes yesterday","liking"],"a":0},{"q":"Empathy helps you understand how another person ___.","o":["feels","spells","travels"],"a":0}],"reading":{"title":"Why Do We Like Stories?","text":"The class reads a story about a disagreement between two friends. At first, Lena agrees with only one character. The teacher asks everyone to retell the ending from the other friend's point of view. Lena can then see why both friends were upset.","qs":[{"q":"What does the teacher ask pupils to do?","o":["Retell the ending from another point of view","Write a new title","Skip the ending"],"a":0},{"q":"What changes for Lena?","o":["She understands both friends.","She forgets the story.","She refuses to read it."],"a":0}]}},
  {"key":"secondary-g1-u1","sec":"secondary","grade":"الصف الأول الثانوي","unit":1,"title":"Egypt's Heritage","words":[{"en":"heritage","ar":"تراث"},{"en":"civilization","ar":"حضارة"},{"en":"neighborhood","ar":"حيّ"},{"en":"monument","ar":"أثر معماري"},{"en":"preserve","ar":"يحافظ على"},{"en":"craft","ar":"حرفة"},{"en":"identity","ar":"هوية"},{"en":"generation","ar":"جيل"},{"en":"tradition","ar":"تقليد"},{"en":"historian","ar":"مؤرخ"}],"sentences":[{"ar":"كنا بنستكشف الموقع لما المطر بدأ","w":["We","were","exploring","the","site","when","it","began","to","rain"]},{"ar":"مؤرخ سجّل حكايات أصحاب الحرف","w":["A","historian","recorded","the","craftspeople's","stories"]},{"ar":"الطلبة كتبوا ملاحظات والمرشد كان بيتكلم","w":["While","the","guide","was","speaking","the","students","took","notes"]}],"quiz":[{"q":"While they ___ the site, it began to rain.","o":["were exploring","will explore","explore"],"a":0},{"q":"A person who studies and writes about the past is a ___.","o":["historian","mechanic","photographer"],"a":0}],"reading":{"title":"Egypt's Heritage","text":"The local museum wanted to show how a neighborhood had changed. While volunteers were collecting residents' stories, an elderly carpenter brought photographs from his childhood. The museum displayed the photographs beside recordings of his memories. Visitors could compare the streets they knew with the streets he remembered.","qs":[{"q":"What did the carpenter bring?","o":["Childhood photographs","A map from a tourist office","A set of new tools"],"a":0},{"q":"Why were the photographs and recordings displayed together?","o":["They helped visitors see how the neighborhood changed.","They taught visitors how to buy tools.","They showed that nothing had changed."],"a":0}]}},
  {"key":"secondary-g1-u2","sec":"secondary","grade":"الصف الأول الثانوي","unit":2,"title":"Hands Help, Hearts Care","words":[{"en":"empathy","ar":"تعاطف"},{"en":"kindness","ar":"لطف"},{"en":"community","ar":"مجتمع محلي"},{"en":"compassion","ar":"شفقة"},{"en":"support","ar":"دعم"},{"en":"volunteer","ar":"متطوع"},{"en":"donation","ar":"تبرع"},{"en":"responsibility","ar":"مسؤولية"},{"en":"generous","ar":"كريم"},{"en":"assistance","ar":"مساعدة"}],"sentences":[{"ar":"لازم نخلي المدخل سهل الوصول","w":["We","have","to","make","the","entrance","accessible"]},{"ar":"لازم المتطوعين يكتبوا عناوين واضحة على الصناديق","w":["Volunteers","must","label","the","boxes","clearly"]},{"ar":"اللطف ممكن يبدأ بتصرف صغير","w":["Kindness","can","start","with","a","small","action"]}],"quiz":[{"q":"Under the school rule, visitors ___ sign in before entering.","o":["have to","has to","having to"],"a":0},{"q":"The ability to understand how someone else feels is ___.","o":["empathy","donation","training"],"a":0}],"reading":{"title":"Hands Help, Hearts Care","text":"When a new student struggled to find her classrooms, Huda offered to walk with her between lessons. She then asked the school council for clearer signs. The signs helped other students too, so Huda's small act of kindness turned into a useful change for the school.","qs":[{"q":"What problem did the new student face?","o":["She could not find her classrooms easily.","She had lost her homework.","She needed a school uniform."],"a":0},{"q":"Why did Huda ask for signs?","o":["To help more students find their way","To advertise a club","To cancel lessons"],"a":0}]}},
  {"key":"secondary-g1-u3","sec":"secondary","grade":"الصف الأول الثانوي","unit":3,"title":"Truth Vs. Lies","words":[{"en":"source","ar":"مصدر"},{"en":"evidence","ar":"دليل"},{"en":"claim","ar":"ادعاء"},{"en":"rumor","ar":"شائعة"},{"en":"misleading","ar":"مضلل"},{"en":"reliable","ar":"موثوق"},{"en":"verify","ar":"يتحقق من"},{"en":"headline","ar":"عنوان خبري"},{"en":"deception","ar":"خداع"},{"en":"integrity","ar":"نزاهة"}],"sentences":[{"ar":"لو المصدر موثوق هنذكره","w":["If","the","source","is","reliable","we","will","cite","it"]},{"ar":"لو مكانك هتأكد من التاريخ","w":["I","would","check","the","date","if","I","were","you"]},{"ar":"تقدر تتحقق من الادعاء قبل ما تشاركه","w":["You","can","verify","the","claim","before","sharing","it"]}],"quiz":[{"q":"If I ___ you, I would look for the original source.","o":["were","am","will be"],"a":0},{"q":"If we find reliable evidence, we ___ the story.","o":["will update","updated","would have updated"],"a":0}],"reading":{"title":"Truth Vs. Lies","text":"A student sees a headline claiming a park has closed permanently. The story links to a city notice from two years ago, when the park closed for repairs. The current notice says it is open. The student writes a correction and links to the newer notice.","qs":[{"q":"What made the headline misleading?","o":["It relied on an old notice.","It linked to a new announcement.","It used a short sentence."],"a":0},{"q":"Which source best supports the correction?","o":["The current city notice","The old repair notice","The headline itself"],"a":0}]}},
  {"key":"secondary-g1-u4","sec":"secondary","grade":"الصف الأول الثانوي","unit":4,"title":"Save and Shine","words":[{"en":"conserve","ar":"يرشّد"},{"en":"manufacturing","ar":"تصنيع"},{"en":"emissions","ar":"انبعاثات"},{"en":"recycle","ar":"يعيد التدوير"},{"en":"efficient","ar":"كفء"},{"en":"industrial","ar":"صناعي"},{"en":"waste","ar":"مخلفات"},{"en":"renewable","ar":"متجدد"},{"en":"resources","ar":"موارد"},{"en":"reduce","ar":"يقلّل"}],"sentences":[{"ar":"الفريق ناوي يقلّل استهلاكه للطاقة","w":["The","team","plans","to","reduce","its","energy","use"]},{"ar":"هما بيتجنبوا هدر المياه أثناء الإنتاج","w":["They","avoid","wasting","water","during","production"]},{"ar":"إحنا بنستمتع إننا نلاقي استخدامات جديدة لخامات قديمة","w":["We","enjoy","finding","new","uses","for","old","materials"]}],"quiz":[{"q":"The factory decided ___ its waste.","o":["to reduce","reducing","reduce"],"a":0},{"q":"Workers avoid ___ useful materials.","o":["wasting","to waste","waste"],"a":0}],"reading":{"title":"Save and Shine","text":"A small workshop measured how much electricity its old lights used. It replaced a few lights first, then compared the next month's records. The workers reported that the room stayed bright while the workshop used less electricity. The owner decided to replace the rest.","qs":[{"q":"Why did the workshop compare records?","o":["To see if the new lights saved electricity","To count customers","To choose new workers"],"a":0},{"q":"What did the owner decide next?","o":["Replace the remaining lights","Close the workshop","Remove all the lights"],"a":0}]}},
  {"key":"secondary-g1-u5","sec":"secondary","grade":"الصف الأول الثانوي","unit":5,"title":"Using Technology at Schools","words":[{"en":"technology","ar":"تكنولوجيا"},{"en":"platform","ar":"منصة"},{"en":"dictionary","ar":"قاموس"},{"en":"fluency","ar":"طلاقة"},{"en":"pronunciation","ar":"نطق"},{"en":"translate","ar":"يترجم"},{"en":"feedback","ar":"ملاحظات"},{"en":"software","ar":"برمجيات"},{"en":"device","ar":"جهاز"},{"en":"instruction","ar":"تعليمات"}],"sentences":[{"ar":"المدرس ادانا شوية نصايح مفيدة","w":["The","teacher","gave","us","some","useful","advice"]},{"ar":"استخدمنا تلات قواميس على الإنترنت","w":["We","used","three","online","dictionaries"]},{"ar":"البرنامج ده بيساعدنا نتمرن على النطق","w":["This","software","helps","us","practice","pronunciation"]}],"quiz":[{"q":"The teacher gave us ___ useful information.","o":["some","a","many"],"a":0},{"q":"How ___ devices are in the classroom?","o":["many","much","little"],"a":0}],"reading":{"title":"Using Technology at Schools","text":"Halim uses a dictionary app to practice pronunciation. His teacher asks him to record the same sentence twice: once before listening to the examples and once after. The app helps him notice differences, while his teacher explains what to practice next.","qs":[{"q":"How many times does Halim record the sentence?","o":["Twice","Once","Three times"],"a":0},{"q":"Who explains what to practice next?","o":["His teacher","A classmate","A shopkeeper"],"a":0}]}},
  {"key":"secondary-g1-u6","sec":"secondary","grade":"الصف الأول الثانوي","unit":6,"title":"Job Hunting","words":[{"en":"vacancy","ar":"وظيفة شاغرة"},{"en":"recruiter","ar":"مسؤول توظيف"},{"en":"application","ar":"طلب تقديم"},{"en":"interview","ar":"مقابلة"},{"en":"qualification","ar":"مؤهل"},{"en":"reference","ar":"مرجع مهني"},{"en":"experience","ar":"خبرة"},{"en":"employer","ar":"صاحب عمل"},{"en":"deadline","ar":"موعد نهائي"},{"en":"portfolio","ar":"ملف أعمال"}],"sentences":[{"ar":"هي بعتت طلب التقديم قبل الموعد النهائي","w":["She","sent","an","application","before","the","deadline"]},{"ar":"مسؤول التوظيف طلب مرجع مهني","w":["The","recruiter","asked","for","a","reference"]},{"ar":"أرفقت ملف أعمال مع طلب التقديم بتاعي","w":["I","included","a","portfolio","with","my","application"]}],"quiz":[{"q":"She received ___ interview invitation this morning.","o":["an","a","some"],"a":0},{"q":"They posted a vacancy yesterday. ___ vacancy closes on Friday.","o":["The","A","An"],"a":0}],"reading":{"title":"Job Hunting","text":"Salma spots a vacancy for a design assistant. The employer wants examples of school or personal projects. Instead of sending every file she has, Salma chooses three samples and writes a short note explaining how each one shows a relevant skill.","qs":[{"q":"What does the employer ask for?","o":["Examples of projects","A long video interview","A list of classmates"],"a":0},{"q":"Why does Salma describe each sample?","o":["To explain which skill it shows","To give the employer its price","To avoid sending an application"],"a":0}]}},
  {"key":"secondary-g2-u1","sec":"secondary","grade":"الصف الثاني الثانوي","unit":1,"title":"Egypt-Africa Cooperation","words":[{"en":"cooperation","ar":"تعاون"},{"en":"trade","ar":"تجارة"},{"en":"partnership","ar":"شراكة"},{"en":"delegates","ar":"مندوبون"},{"en":"forum","ar":"منتدى"},{"en":"exports","ar":"صادرات"},{"en":"imports","ar":"واردات"},{"en":"agreement","ar":"اتفاق"},{"en":"regional","ar":"إقليمي"},{"en":"development","ar":"تنمية"}],"sentences":[{"ar":"المندوبين بيناقشوا اتفاق تجاري","w":["The","delegates","are","discussing","a","trade","agreement"]},{"ar":"بيتم تطوير شراكة جديدة","w":["A","new","partnership","is","being","developed"]},{"ar":"المنتجين المحليين بيصدّروا سلع أكتر","w":["Local","producers","are","exporting","more","goods"]}],"quiz":[{"q":"A new agreement is ___ discussed today.","o":["being","be","been"],"a":0},{"q":"The delegates ___ discussing an agreement now.","o":["are","was","is"],"a":0}],"reading":{"title":"Egypt-Africa Cooperation","text":"Delegates from several countries attend a regional forum. They discuss sharing shipping information so smaller businesses can plan deliveries. A shared directory is being tested by two trade groups before they decide whether to expand it.","qs":[{"q":"What are the trade groups testing?","o":["A shared directory","A new airport","A new currency"],"a":0},{"q":"What would sharing shipping information help businesses do?","o":["Plan deliveries","Write history books","Recruit sports teams"],"a":0}]}},
  {"key":"secondary-g2-u2","sec":"secondary","grade":"الصف الثاني الثانوي","unit":2,"title":"Startups & Young Entrepreneurs","words":[{"en":"startup","ar":"شركة ناشئة"},{"en":"entrepreneur","ar":"رائد أعمال"},{"en":"prototype","ar":"نموذج أولي"},{"en":"investor","ar":"مستثمر"},{"en":"customer","ar":"عميل"},{"en":"funding","ar":"تمويل"},{"en":"revenue","ar":"إيرادات"},{"en":"innovation","ar":"ابتكار"},{"en":"pitch","ar":"عرض فكرة مشروع"},{"en":"feedback","ar":"ملاحظات"}],"sentences":[{"ar":"كانوا عملوا نموذج أولي قبل الاجتماع","w":["They","had","built","a","prototype","before","the","meeting"]},{"ar":"عرض المشروع كان اتجهّز قبل الفعالية","w":["The","pitch","had","been","prepared","before","the","event"]},{"ar":"المؤسسين كانوا قابلوا عملاء محتملين","w":["The","founders","had","interviewed","potential","customers"]}],"quiz":[{"q":"The team had ___ the prototype before the pitch.","o":["finished","finishing","finish"],"a":0},{"q":"The prototype had ___ tested before the competition.","o":["been","be","being"],"a":0}],"reading":{"title":"Startups & Young Entrepreneurs","text":"Before a school business competition, Noor's team had built an app for swapping used books. The first version was confusing, so the team asked students to try it. Their feedback helped Noor explain what the team would change and why.","qs":[{"q":"What had the team built before the competition?","o":["An app for swapping used books","A new library branch","A game for playing music"],"a":0},{"q":"Who tested the first version?","o":["Students","Investors only","Parents only"],"a":0}]}},
  {"key":"secondary-g2-u3","sec":"secondary","grade":"الصف الثاني الثانوي","unit":3,"title":"Sustainable Development Goals","words":[{"en":"sustainable","ar":"مستدام"},{"en":"development","ar":"تنمية"},{"en":"healthcare","ar":"رعاية صحية"},{"en":"equality","ar":"مساواة"},{"en":"poverty","ar":"فقر"},{"en":"access","ar":"إتاحة الوصول"},{"en":"progress","ar":"تقدّم"},{"en":"investment","ar":"استثمار"},{"en":"education","ar":"تعليم"},{"en":"strategy","ar":"استراتيجية"}],"sentences":[{"ar":"الفريق استخدم استراتيجية بسيطة","w":["The","team","used","a","simple","strategy"]},{"ar":"المركز وسّع خدماته تدريجيًا","w":["The","center","expanded","its","services","gradually"]},{"ar":"الطلاب شرحوا الأهداف بوضوح","w":["Students","explained","the","goals","clearly"]}],"quiz":[{"q":"Volunteers explained the new schedule ___.","o":["clearly","clear","clearness"],"a":0},{"q":"They chose a ___ strategy for the pilot.","o":["simple","simply","simplify"],"a":0}],"reading":{"title":"Sustainable Development Goals","text":"A town wanted to improve access to education for students far from its library. It tested a weekly mobile library in two neighborhoods. Volunteers counted visits and asked families about the schedule. The town expanded the service gradually once it had enough information.","qs":[{"q":"What solution did the town test?","o":["A weekly mobile library","A free sports center","A hospital bus"],"a":0},{"q":"Why did volunteers ask families about the schedule?","o":["To learn if the service worked for them","To stop families borrowing books","To select teachers"],"a":0}]}},
  {"key":"secondary-g2-u4","sec":"secondary","grade":"الصف الثاني الثانوي","unit":4,"title":"Natural Disasters","words":[{"en":"earthquake","ar":"زلزال"},{"en":"flood","ar":"فيضان"},{"en":"drought","ar":"جفاف"},{"en":"evacuation","ar":"إخلاء"},{"en":"shelter","ar":"مأوى"},{"en":"warning","ar":"تحذير"},{"en":"emergency","ar":"حالة طارئة"},{"en":"damage","ar":"أضرار"},{"en":"rescue","ar":"إنقاذ"},{"en":"preparedness","ar":"استعداد"}],"sentences":[{"ar":"الطريق ده أكتر أمان من القديم","w":["This","route","is","safer","than","the","old","one"]},{"ar":"المأوى أعلى من الطريق المغمور","w":["The","shelter","is","higher","than","the","flooded","road"]},{"ar":"ده كان أسرع تحذير لحد دلوقتي","w":["This","was","the","quickest","warning","so","far"]}],"quiz":[{"q":"This path is ___ than the old one during a flood.","o":["safer","safest","safe"],"a":0},{"q":"Of all the routes, this one is the ___.","o":["shortest","shorter","short"],"a":0}],"reading":{"title":"Natural Disasters","text":"A town plans a flood drill. Two routes lead to a shelter, but one runs near a river and the other follows higher ground. The second route is longer, yet the planners choose it because families can avoid the area most likely to flood.","qs":[{"q":"Why do the planners choose the longer route?","o":["It stays on higher ground.","It leads through the river.","It ends outside the town."],"a":0},{"q":"What is the town planning?","o":["A flood drill","A sports competition","A road race"],"a":0}]}},
  {"key":"secondary-g2-u5","sec":"secondary","grade":"الصف الثاني الثانوي","unit":5,"title":"Media Manipulation","words":[{"en":"manipulation","ar":"تلاعب"},{"en":"bias","ar":"تحيّز"},{"en":"headline","ar":"عنوان خبري"},{"en":"context","ar":"سياق"},{"en":"misinformation","ar":"معلومات مغلوطة"},{"en":"verify","ar":"يتحقق من"},{"en":"credible","ar":"جدير بالثقة"},{"en":"evidence","ar":"دليل"},{"en":"audience","ar":"جمهور"},{"en":"sensational","ar":"مثير للضجة"}],"sentences":[{"ar":"العنوان شكله مضلل مش كده","w":["The","headline","sounds","misleading","doesn't","it"]},{"ar":"هما اتأكدوا من المصدر الأصلي مش كده","w":["They","checked","the","original","source","didn't","they"]},{"ar":"الصورة دي مش جديدة صح","w":["This","image","is","not","new","is","it"]}],"quiz":[{"q":"You checked the original article, ___ you?","o":["didn't","don't","aren't"],"a":0},{"q":"This headline isn't accurate, ___ it?","o":["is","isn't","does"],"a":0}],"reading":{"title":"Media Manipulation","text":"A photo shared online appears to show a huge crowd at an event. The original photo shows that the crowd filled only a small area. A student journalist includes both versions and explains how cropping changes the audience's impression.","qs":[{"q":"What changed the audience's impression?","o":["The cropped version of the photo","The name of the city","The date of publication"],"a":0},{"q":"Why did the journalist show both versions?","o":["To explain the effect of cropping","To give directions to the event","To find a new photographer"],"a":0}]}},
  {"key":"secondary-g2-u6","sec":"secondary","grade":"الصف الثاني الثانوي","unit":6,"title":"Soft Skills Vs. Hard Skills","words":[{"en":"teamwork","ar":"عمل جماعي"},{"en":"adaptability","ar":"قدرة على التكيف"},{"en":"technical","ar":"تقني"},{"en":"communication","ar":"تواصل"},{"en":"deadline","ar":"موعد نهائي"},{"en":"training","ar":"تدريب"},{"en":"negotiation","ar":"تفاوض"},{"en":"feedback","ar":"ملاحظات"},{"en":"qualification","ar":"مؤهل"},{"en":"skill","ar":"مهارة"}],"sentences":[{"ar":"المرشد شخص بيوجه غيره","w":["A","mentor","is","someone","who","gives","guidance"]},{"ar":"المصمم اللي غاب عن الاجتماع اعتذر","w":["The","designer","who","missed","the","meeting","apologized"]},{"ar":"غرفة الاجتماعات اللي فيها جهاز عرض فوق","w":["The","meeting","room","which","has","a","projector","is","upstairs"]}],"quiz":[{"q":"A teammate ___ listens carefully can help avoid mistakes.","o":["who","where","when"],"a":0},{"q":"This is the laptop on ___ I edited the video.","o":["which","who","whom"],"a":0}],"reading":{"title":"Soft Skills Vs. Hard Skills","text":"Two students work on a presentation. Salim knows how to edit video, but he cannot finish until Hana makes the schedule and checks that everyone has a role. The team realizes that technical skill and communication both make the project possible.","qs":[{"q":"What technical skill does Salim have?","o":["Editing video","Designing a map","Repairing a computer"],"a":0},{"q":"What does Hana help with?","o":["Organizing the schedule and roles","Buying a new video camera","Solving a maths test"],"a":0}]}},
  {"key":"secondary-g3-u1","sec":"secondary","grade":"الصف الثالث الثانوي","unit":1,"title":"Inside the World of Care","words":[{"en":"shift","ar":"وردية"},{"en":"attention","ar":"انتباه"},{"en":"patient","ar":"مريض"},{"en":"compassion","ar":"تعاطف رحيم"},{"en":"dedication","ar":"تفانٍ"},{"en":"workshop","ar":"ورشة عمل"},{"en":"routine","ar":"روتين"},{"en":"teamwork","ar":"عمل جماعي"},{"en":"wellbeing","ar":"رفاه"},{"en":"adaptability","ar":"قدرة على التكيف"}],"sentences":[{"ar":"هي اشتغلت تلات ورديات الأسبوع ده","w":["She","has","worked","three","shifts","this","week"]},{"ar":"الفريق بقاله فترة بيحسّن تسليم الورديات","w":["The","team","has","been","improving","its","handover"]},{"ar":"هو حضر ورشتين تدريب","w":["He","has","attended","two","training","workshops"]}],"quiz":[{"q":"They have been ___ a form for one month.","o":["testing","tested","test"],"a":0},{"q":"She ___ completed the workshop.","o":["has","have","having"],"a":0}],"reading":{"title":"Inside the World of Care","text":"Nurses at a busy clinic have been testing a shorter handover form for a month. They still note anything the next team needs to know. At a workshop, new staff explain that the clearer layout helps them find the important details more quickly.","qs":[{"q":"What has the clinic been testing?","o":["A shorter handover form","A new medicine","A different clinic location"],"a":0},{"q":"What did the new staff like?","o":["The layout made key details easier to find.","The form hid details from them.","The form increased the number of shifts."],"a":0}]}},
  {"key":"secondary-g3-u2","sec":"secondary","grade":"الصف الثالث الثانوي","unit":2,"title":"The Power of Machines","words":[{"en":"machine","ar":"آلة"},{"en":"automation","ar":"تشغيل آلي"},{"en":"innovation","ar":"ابتكار"},{"en":"technology","ar":"تكنولوجيا"},{"en":"prototype","ar":"نموذج أولي"},{"en":"adjust","ar":"يضبط"},{"en":"device","ar":"جهاز"},{"en":"reliable","ar":"موثوق"},{"en":"imagination","ar":"خيال"},{"en":"collaboration","ar":"تعاون"}],"sentences":[{"ar":"هي قالت إن الجهاز كان جاهز","w":["She","said","that","the","device","was","ready"]},{"ar":"هو قال لنا نقرا التعليمات","w":["He","told","us","to","read","the","instructions"]},{"ar":"الطلبة قالوا إن الآلة بتاعتهم اشتغلت","w":["The","students","reported","that","their","machine","worked"]}],"quiz":[{"q":"The coach told them ___ the entrance.","o":["to adjust","adjust","adjusting"],"a":0},{"q":"“The machine works,” she said. She said the machine ___.","o":["worked","work","working"],"a":0}],"reading":{"title":"The Power of Machines","text":"A school team designed a machine to sort bottles by size. During its first test, it stopped when a bottle tipped over. The coach told the pupils to change how the bottles entered the machine. They adjusted the entrance and got better results on the next test.","qs":[{"q":"What problem appeared during the first test?","o":["A bottle tipped over.","There were no bottles.","The machine sorted colors instead."],"a":0},{"q":"How did the pupils improve the machine?","o":["They adjusted its entrance.","They bought another machine.","They removed all the labels."],"a":0}]}},
  {"key":"secondary-g3-u3","sec":"secondary","grade":"الصف الثالث الثانوي","unit":3,"title":"Protect Nature, Protect Future","words":[{"en":"climate","ar":"مناخ"},{"en":"conservation","ar":"حماية الطبيعة"},{"en":"emissions","ar":"انبعاثات"},{"en":"vulnerable","ar":"معرّض للخطر"},{"en":"drought","ar":"جفاف"},{"en":"resources","ar":"موارد"},{"en":"activism","ar":"نشاط من أجل قضية"},{"en":"justice","ar":"عدالة"},{"en":"habitat","ar":"موطن طبيعي"},{"en":"resilience","ar":"قدرة على التعافي"}],"sentences":[{"ar":"كان المفروض يحموا الموطن الطبيعي من بدري","w":["They","should","have","protected","the","habitat","earlier"]},{"ar":"الأرض الناشفة يمكن امتصت مياه أقل","w":["The","dry","ground","might","have","absorbed","less","water"]},{"ar":"ماينفعش ده يكون السبب الوحيد","w":["That","cannot","have","been","the","only","cause"]}],"quiz":[{"q":"We missed the deadline. We should ___ started earlier.","o":["have","has","had"],"a":0},{"q":"The photo is dated last year, so it ___ have been taken this morning.","o":["can't","must","should"],"a":0}],"reading":{"title":"Protect Nature, Protect Future","text":"After a long dry period, a village planted shrubs on bare ground to hold the soil in place. Residents chose local plants that could survive with little water. Their first trial was small, but photographs of the site helped them decide where to plant next.","qs":[{"q":"Why did residents choose local shrubs?","o":["They could survive with little water.","They needed daily watering.","They grew only inside buildings."],"a":0},{"q":"How did residents choose the next sites?","o":["They used photographs of the first trial.","They paid no attention to the trial.","They chose randomly."],"a":0}]}},
  {"key":"secondary-g3-u4","sec":"secondary","grade":"الصف الثالث الثانوي","unit":4,"title":"Marine Life","words":[{"en":"coral","ar":"مرجان"},{"en":"reef","ar":"شعاب"},{"en":"whale","ar":"حوت"},{"en":"marine","ar":"بحري"},{"en":"habitat","ar":"موطن طبيعي"},{"en":"biodiversity","ar":"تنوع حيوي"},{"en":"pollution","ar":"تلوث"},{"en":"coastal","ar":"ساحلي"},{"en":"endangered","ar":"مهدد بالانقراض"},{"en":"ecosystem","ar":"نظام بيئي"}],"sentences":[{"ar":"المجموعة شاركت في حملة تنظيف منظمة كويس","w":["The","group","joined","a","well-organized","cleanup"]},{"ar":"الفريق استخدم كاميرا بتشتغل بالبطارية","w":["The","team","used","a","battery-powered","camera"]},{"ar":"المرشد ورانا نوع مهدد بالانقراض","w":["The","guide","showed","us","an","endangered","species"]}],"quiz":[{"q":"They used a ___ camera that did not need a cable.","o":["battery-powered","battery-power","power-battery"],"a":0},{"q":"A group of living things and their surroundings forms an ___.","o":["ecosystem","interview","announcement"],"a":0}],"reading":{"title":"Marine Life","text":"A coastal club used a small camera to record fish near a reef. Later, members compared their recordings from two parts of the coast. They noticed more kinds of fish in the area with less litter and planned a clean-up for the other site.","qs":[{"q":"What did the club record?","o":["Fish near a reef","A road race","A theater show"],"a":0},{"q":"Why compare the two recordings?","o":["To see differences between the sites","To check battery prices","To find a new club name"],"a":0}]}},
  {"key":"secondary-g3-u5","sec":"secondary","grade":"الصف الثالث الثانوي","unit":5,"title":"From Muscles to Mindset","words":[{"en":"workforce","ar":"قوة عاملة"},{"en":"automation","ar":"تشغيل آلي"},{"en":"training","ar":"تدريب"},{"en":"adaptability","ar":"قدرة على التكيف"},{"en":"task","ar":"مهمة"},{"en":"procedure","ar":"إجراء"},{"en":"judgment","ar":"حسن تقدير"},{"en":"career","ar":"مسار مهني"},{"en":"assistant","ar":"مساعد"},{"en":"productivity","ar":"إنتاجية"}],"sentences":[{"ar":"المكتب خلّى حد يحدّث البرامج","w":["The","office","had","its","software","updated"]},{"ar":"خلّينا المدرّب يشرح الأداة الجديدة","w":["We","got","the","trainer","to","explain","the","new","tool"]},{"ar":"هي طلبت من مساعد يراجع المستندات","w":["She","had","an","assistant","check","the","documents"]}],"quiz":[{"q":"We had the instructions ___ by a trainer.","o":["checked","checking","check"],"a":0},{"q":"They got a specialist ___ the errors.","o":["to review","review","reviewing"],"a":0}],"reading":{"title":"From Muscles to Mindset","text":"An office used software to sort appointment requests, but staff still checked unusual cases. The manager had a specialist review the most frequent errors. She then asked staff to suggest better rules, so human judgment helped improve the software over time.","qs":[{"q":"Who reviewed the most frequent errors?","o":["A specialist","Every visitor","An online customer"],"a":0},{"q":"Why did staff still check unusual cases?","o":["Those cases needed human judgment.","They had no request software.","The software printed the forms twice."],"a":0}]}},
  {"key":"secondary-g3-u6","sec":"secondary","grade":"الصف الثالث الثانوي","unit":6,"title":"Let's Hang Out!","words":[{"en":"embarrassed","ar":"محرج"},{"en":"invitation","ar":"دعوة"},{"en":"friendship","ar":"صداقة"},{"en":"forgiveness","ar":"تسامح"},{"en":"kindness","ar":"لطف"},{"en":"awkward","ar":"محرج اجتماعيًا"},{"en":"pressure","ar":"ضغط"},{"en":"apologize","ar":"يعتذر"},{"en":"arrangement","ar":"ترتيب"},{"en":"socialize","ar":"يختلط بالناس"}],"sentences":[{"ar":"هي سألت المجموعة هتتقابل فين","w":["She","asked","where","the","group","was","meeting"]},{"ar":"هو سأل لو كنت أقدر آجي","w":["He","asked","whether","I","could","come"]},{"ar":"هنا سألت لو كل الناس عارفة المعاد الجديد","w":["Hana","asked","if","everyone","knew","the","new","time"]}],"quiz":[{"q":"“Where is the club?” she asked. She asked where the club ___.","o":["was","is it","were"],"a":0},{"q":"“Can you come?” he asked. He asked if I ___ come.","o":["could","can to","was"],"a":0}],"reading":{"title":"Let's Hang Out!","text":"Sami arrived late at a club event after missing a message about the new time. He felt embarrassed when everyone turned to look at him. Aya quietly saved him a seat. Afterward, the group agreed to confirm all future changes in one shared message.","qs":[{"q":"Why did Sami arrive late?","o":["He missed the update about the time.","He chose another event.","He forgot the address."],"a":0},{"q":"How did Aya respond?","o":["She saved him a seat.","She laughed loudly.","She asked him to leave."],"a":0}]}}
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
const stages = {primary: 'ابتدائي', prep: 'إعدادي', secondary: 'ثانوي'};
const todayStr = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
const gradeKey = u => u.key.split('-u')[0];
const gradesIn = sec => [...new Map(GDATA.filter(u => u.sec === sec).map(u => [gradeKey(u),u.grade]))].sort(([a],[b]) => a.localeCompare(b));
const unitsIn = key => GDATA.filter(u => gradeKey(u) === key).sort((a,b)=>a.unit-b.unit);
function dailyPick(S) {
  const units = unitsIn(S.gGrade || 'prep-g2');
  const d = Math.floor(Date.parse(todayStr()) / 86400000);
  return { unit: units[d % units.length], game: GAMES[Math.floor(d / units.length) % GAMES.length] };
}
function checkStars(score, total) { return score === 0 ? 0 : score / total >= .85 ? 3 : score / total >= .6 ? 2 : 1; }
function randomize(q) { const o = shuffle(q.o); return {q:q.q, o, a:o.indexOf(q.o[q.a])}; }
function shuffledTiles(list) {
  let out = shuffle(list.map((t,i)=>({t,i})));
  if (out.every((x,i)=>x.t===list[i]) && out.some(x=>x.t!==out[0].t)) {const j=out.findIndex(x=>x.t!==out[0].t); [out[0],out[j]]=[out[j],out[0]];}
  return out;
}
const starStr = n => n >= 3 ? '★★★' : n === 2 ? '★★' : n === 1 ? '★' : '—';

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
    const pairs = shuffle(u.words).slice(0, ['primary-g1','primary-g2'].includes(gradeKey(u)) ? 4 : 6);
    g.deck = shuffle(pairs.flatMap((w, i) => [{ t: w.en, k: i, en: true }, { t: w.ar, k: i, en: false }]));
    g.open = []; g.matched = []; g.moves = 0;
  } else if (gid === 'listen') {
    g.rounds = shuffle(u.words).slice(0, 8).map(w => ({ w, opts: shuffle([w, ...shuffle(u.words.filter(x => x !== w)).slice(0, 3)]) }));
    g.spoken = false; g.locked = false;
  } else if (gid === 'sentence') {
    g.rounds = shuffle(u.sentences).slice(0, 5).map(s => ({ s, pool: shuffledTiles(s.w), built: [], firstTry: true, done: false }));
    g.firstCount = 0;
  } else if (gid === 'race') {
    const items = shuffle(u.words).slice(0, 6).map(w => {
      const wrongs = shuffle(u.words.filter(x => x !== w)).slice(0, 3).map(x => x.ar);
      const o = shuffle([w.ar, ...wrongs]);
      return { q: `يعني إيه "${w.en}"؟`, o, a: o.indexOf(w.ar) };
    });
    const gaps = u.quiz.map(randomize);
    g.rounds = shuffle([...items, ...gaps]).slice(0, 8);
    g.t0 = 0; g.locked = false; g.correct = 0;
  } else if (gid === 'scramble') {
    g.rounds = shuffle(u.words.filter(w => /^[a-z]+$/i.test(w.en))).slice(0, 6).map(w => {
      const letters = w.en.split('');
      return { w, pool: shuffledTiles(letters), built: [], firstTry: true, done: false };
    });
    g.firstCount = 0;
  } else if (gid === 'read') {
    g.qi = 0; g.picks = []; g.locked = false; g.questions = u.reading.qs.map(randomize);
  }
  return g;
}

function starsFor(g) {
  if (g.id === 'match') return g.moves <= g.deck.length / 2 + 2 ? 3 : g.moves <= g.deck.length / 2 + 5 ? 2 : 1;
  if (g.id === 'listen') return checkStars(g.score, g.rounds.length);
  if (g.id === 'sentence' || g.id === 'scramble') return checkStars(g.firstCount, g.rounds.length);
  if (g.id === 'race') return checkStars(g.correct, g.rounds.length);
  if (g.id === 'read') return checkStars(g.picks.filter((p, i) => p === g.questions[i].a).length, g.questions.length);
  return 0;
}

/* ---------- views ---------- */
export function vGames(S) {
  ensureCss();
  const st = loadStore(S);
  const sk = (S.gGrade || 'prep-g2').split('-')[0];
  const gk = S.gGrade || 'prep-g2';
  const filters = `<div class="card gpicks"><b>المرحلة</b><div class="chips">${Object.entries(stages).map(([v,n])=>`<button class="sec ${v===sk?'on':''}" aria-pressed="${v===sk}" data-act="gact" data-a="stage" data-v="${v}">${n}</button>`).join('')}</div><b>الصف الدراسي</b><div class="chips">${gradesIn(sk).map(([v,n])=>`<button class="sec ${v===gk?'on':''}" aria-pressed="${v===gk}" data-act="gact" data-a="grade" data-v="${v}">${n}</button>`).join('')}</div></div>`;
  const dp = dailyPick(S);
  const dailyDone = st.daily.date === todayStr() && st.daily.done;
  const daily = `<div class="card gdaily">
    <b>◎ تحدي اليوم</b><div class="mut">${dailyDone ? 'خلصت تحدي النهارده! برافو !' : `العب "${esc(dp.game.ar)}" على وحدة "${esc(dp.unit.title)}"`}</div>
    ${dailyDone ? '' : `<button data-act="gact" data-a="daily" style="margin-top:8px">ابدأ التحدي</button>`}</div>`;
  const units = unitsIn(gk).map(u => {
    const games = GAMES.map(g => {
      const n = starsOf(S, u.key, g.id);
      return `<button class="sec gcard" data-act="gact" data-a="play" data-g="${g.id}" data-u="${u.key}">
        <span class="gicon">${g.icon}</span><b>${esc(g.ar)}</b><span class="gstars">${starStr(n)}</span></button>`;
    }).join('');
    return `<h3>وحدة ${u.unit}: ${esc(u.title)}</h3><div class="ggrid">${games}</div>`;
  }).join('');
  return `<h2>الألعاب ▦</h2>
  <div class="card mut">ألعاب على منهجك: كل لعبة على كلمات وجمل الوحدة اللي بتدرسها. مجموع نجومك: <b style="color:#ffd27a">★ ${totalStars(S)}</b></div>
  ${filters}${daily}
  <h3 style="margin-bottom:4px">${esc(unitsIn(gk)[0].grade)} (الترم الأول)</h3>
  ${units}`;
}

export function vGame(S) {
  const g = S.g;
  if (!g) return '<div class="card">اختار لعبة من تاب الألعاب.</div>';
  const u = unitOf(g.uk), gm = gameOf(g.id);
  const head = `<div class="mut">${esc(u.grade)} - وحدة ${u.unit}: ${esc(u.title)} ${g.daily ? ' - ◎ تحدي اليوم' : ''}</div><h2 style="margin:4px 0 10px">${gm.icon} ${esc(gm.ar)}</h2>`;
  if (g.phase === 'end') {
    const n = starsFor(g);
    const st = loadStore(S);
    return head + `<div class="card" style="text-align:center">
      <div style="font-size:44px">${n >= 3 ? '★' : n === 2 ? '!' : '+'}</div>
      <h3>${n >= 3 ? 'ممتاز!' : n === 2 ? 'كويس جدًا!' : 'محاولة حلوة!'}</h3>
      <div style="font-size:26px">${starStr(n)}</div>
      ${n < 3 ? '<div class="mut">العب تاني عشان تاخد 3 نجوم.</div>' : ''}
      ${g.daily && st.daily.date === todayStr() && st.daily.done ? '<div class="msg good">◎ خلصت تحدي اليوم!</div>' : ''}
      <div class="row" style="justify-content:center;margin-top:12px">
        <button data-act="gact" data-a="again">العب تاني</button>
        <button class="sec back-nav" data-act="gact" data-a="back">رجوع للألعاب</button>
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
  return `<div class="card mut">عدد المحاولات: ${g.moves} - طابق ${g.matched.length / 2} من ${g.deck.length / 2}</div><div class="gmatch ${g.deck.length === 8 ? 'compact' : ''}">${cards}</div>`;
}

function vListen(g) {
  const r = g.rounds[g.round];
  const opts = r.opts.map((w, i) => `<button class="sec gopt" data-act="gact" data-a="listenpick" data-i="${i}" ${g.locked ? 'disabled' : ''} style="${g.locked ? (w === r.w ? 'background:#10301f' : '') : ''}">${esc(w.ar)}</button>`).join('');
  return `<div class="card" style="text-align:center">
    <div class="mut">سؤال ${g.round + 1} من ${g.rounds.length} - صح: ${g.score}</div>
    <p>اسمع الكلمة واختار معناها:</p>
    <button data-act="gact" data-a="speak" style="font-size:18px">♪ اسمع ${g.spoken ? 'تاني' : ''}</button>
    <div class="gopts">${opts}</div></div>`;
}

function vSentence(g) {
  const r = g.rounds[g.round];
  const pool = r.pool.filter(p => !r.built.includes(p.i)).map(p => `<button class="sec gtile" data-act="gact" data-a="sbadd" data-i="${p.i}" ${r.done ? 'disabled' : ''}>${esc(p.t)}</button>`).join('');
  const built = r.built.map(i => { const p = r.pool.find(x => x.i === i); return `<button class="gtile on" data-act="gact" data-a="sbrem" data-i="${i}" ${r.done ? 'disabled' : ''}>${esc(p.t)}</button>`; }).join('');
  const fb = r.done === true ? '<div class="msg good">صح! ✓</div>' : r.done === 'wrong' ? '<div class="msg">لأ، جرب تاني. الترتيب مش مظبوط.</div>' : '';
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
  const fb = r.done === true ? '<div class="msg good">صح! الكلمة هي <b dir="ltr">' + esc(r.w.en) + '</b> ✓</div>' : r.done === 'wrong' ? '<div class="msg">لأ، الحروف مش مظبوطة. جرب تاني.</div>' : '';
  return `<div class="card">
    <div class="mut">كلمة ${g.round + 1} من ${g.rounds.length}</div>
    <p>إيه الكلمة اللي معناها: <b>${esc(r.w.ar)}</b>؟</p>
    <div class="gbuilt" dir="ltr" style="letter-spacing:2px">${built || '<span class="mut">رتب الحروف…</span>'}</div>
    <div class="gtiles" dir="ltr">${pool}</div>
    ${fb}
    ${r.done === true ? '<button data-act="gact" data-a="scnext">' + (g.round + 1 < g.rounds.length ? 'الكلمة اللي بعدها' : 'النتيجة') + '</button>' : `<button data-act="gact" data-a="speak2" class="sec">♪ اسمعها</button> <button data-act="gact" data-a="sccheck" ${r.built.length === target ? '' : 'disabled'}>تأكد</button>`}</div>`;
}

function vRead(g, u) {
  const rd = u.reading;
  if (g.qi >= g.questions.length) return '';
  const q = g.questions[g.qi];
  const opts = q.o.map((t, i) => `<button class="sec gopt" data-act="gact" data-a="rpick" data-i="${i}" ${g.locked ? 'disabled' : ''} style="${g.locked ? (i === q.a ? 'background:#10301f' : (g.picks[g.qi] === i ? 'background:#3a1d1d' : '')) : ''}" dir="auto">${esc(t)}</button>`).join('');
  return `<div class="card">
    <h3 dir="ltr" style="text-align:left">${esc(rd.title)}</h3>
    <p dir="ltr" style="text-align:left" class="body">${esc(rd.text)}</p></div>
    <div class="card">
    <div class="mut">سؤال ${g.qi + 1} من ${g.questions.length}</div>
    <p dir="auto"><b>${esc(q.q)}</b></p>
    <div class="gopts">${opts}</div>
    ${g.locked ? `<button data-act="gact" data-a="rnext">${g.qi + 1 < g.questions.length ? 'السؤال اللي بعده' : 'النتيجة'}</button>` : ''}</div>`;
}

/* ---------- CSS ---------- */
let cssDone = false;
function ensureCss() {
  if (cssDone || typeof document === 'undefined') return;
  cssDone = true;
  document.head.insertAdjacentHTML('beforeend', `<style>
.gpicks .chips button{min-height:38px}.gdaily{border-color:#7a5a1a;background:#2b1f0a}.gdaily .mut{color:#ffd27a}.ggrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:8px;margin-bottom:14px}
.gcard{display:flex;flex-direction:column;align-items:center;gap:4px;padding:12px 6px;font-size:13px}
.gcard .gicon{font-size:26px}.gcard .gstars{color:#ffd27a;font-size:12px}
.gmatch{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.gmatch.compact{grid-template-columns:repeat(4,minmax(0,1fr))}.gmatch.compact .gflip{overflow-wrap:anywhere}.gflip{aspect-ratio:1;font-size:14px;padding:6px;background:#1b2a4d}
.gflip.on{background:#2b4a8d;color:#fff}.gflip.done{background:#10301f;color:#7ee2b0}
.gopts{display:flex;flex-direction:column;gap:8px;margin-top:12px}
.gopt{text-align:start}
.gtiles{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.gbuilt{display:flex;flex-wrap:wrap;gap:6px;min-height:44px;border:1px dashed var(--line);border-radius:10px;padding:8px;margin-top:10px;align-items:center}
.gtile{padding:8px 12px;font-size:15px}
.gtile.on{background:#2b4a8d;color:#fff}
.gtimer{height:6px;background:#1b2a4d;border-radius:6px;overflow:hidden;margin:8px 0}
.gopts button[disabled],.gtiles button[disabled],.gbuilt button[disabled]{opacity:.65;cursor:default}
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
  if (!['stage','grade','daily','play','back'].includes(d.a) && !g) return;
  const finish = () => finishGame(g, ctx);
  const start = (gg) => { if (gg.id === 'race') startRaceTimer(gg, ctx); };
  switch (d.a) {
    case 'stage': { const first=gradesIn(d.v)[0]; if (!first) return; S.gGrade=first[0]; render(); break; }
    case 'grade': if (unitsIn(d.v).length) { S.gGrade=d.v; render(); } break;
    case 'daily': { const dp = dailyPick(S); S.g = initGame(dp.game.id, dp.unit.key, true); start(S.g); go('game'); break; }
    case 'play': S.g = initGame(d.g, d.u, false); start(S.g); go('game'); break;
    case 'back': if (g?.timer) clearTimeout(g.timer); S.g=null; go('games'); break;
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
    case 'rnext': { if (!g.locked) return; g.qi++; g.locked = false; if (g.qi >= g.questions.length) { finish(); return; } render(); break; }
  }
}
