import {SUBJECTS,knownSubject} from './course-subjects.js?v=course-format-1';
import {subjectIcon} from './subject-icons.js?v=1';
const legacy={arabic:['اللغة العربية','ع','#f9d1bf'],english:['اللغة الإنجليزية','Aa','#bcefe4'],math:['الرياضيات','±','#d9d7ff'],science:['العلوم','⚗','#fbe7b4'],social:['الدراسات الاجتماعية','◎','#fed8c2'],religion:['التربية الدينية','☾','#e0d8fa'],discover:['اكتشف','✧','#bcebe9'],computing:['الحاسب والتكنولوجيا','⌘','#cce4fb'],integrated:['العلوم المتكاملة','⚗','#fbe7b4'],history:['التاريخ','⌛','#fed8c2'],philosophy:['الفلسفة والمنطق','✦','#e8d9f6'],secondlang:['اللغة الأجنبية الثانية','Ab','#cfeaf8'],physics:['الفيزياء','ϟ','#cfddff'],chemistry:['الكيمياء','⚗','#fbe7b4'],biology:['الأحياء','❧','#dcecbb'],geography:['الجغرافيا','◎','#fed8c2']};
const subjects={
 arabic:['عربي','ع','#f9d1bf'],english:['انجليزي','Aa','#bcefe4'],arithmetic:['حساب','±','#d9d7ff'],science:['علوم','⚗','#fbe7b4'],social:['دراسات اجتماعية','◎','#fed8c2'],religion:['دين','☾','#e0d8fa'],discover:['اكتشف','✧','#bcebe9'],technology:['تكنولوجيا','⌘','#cce4fb'],computing:['الحاسب الآلي','⌘','#cce4fb'],values:['قيم','♡','#f9d1bf'],scienceEn:['Science','⚗','#fbe7b4'],mathEn:['Math','±','#d9d7ff'],french:['فرنساوي','FR','#cfeaf8'],german:['الماني','DE','#fbe7b4'],spanish:['اسباني','ES','#f9d1bf'],italian:['إيطالي','IT','#dcecbb'],pureMath:['رياضيات بحتة','±','#d9d7ff'],appliedMath:['رياضيات تطبيقية','⚙','#d9d7ff'],arabicStudies:['مواد عربية','ع','#f9d1bf'],islamicStudies:['مواد شرعية','☾','#e0d8fa'],physics:['فيزياء','ϟ','#cfddff'],geology:['جيولوجيا','◈','#dcecbb'],chemistry:['كيمياء','⚗','#fbe7b4'],biology:['أحياء','❧','#dcecbb'],geography:['جغرافيا','◎','#fed8c2'],history:['تاريخ','⌛','#fed8c2'],philosophy:['فلسفة ومنطق','✦','#e8d9f6'],psychology:['علم نفس واجتماع','✧','#e8d9f6'],pureEn:['Pure Mathematics','±','#d9d7ff'],appliedEn:['Applied Mathematics','⚙','#d9d7ff'],physicsEn:['Physics','ϟ','#cfddff'],biologyEn:['Biology','❧','#dcecbb'],chemistryEn:['Chemistry','⚗','#fbe7b4'],math:['الرياضيات','±','#d9d7ff'],secondlang:['اللغة الأجنبية الثانية','Ab','#cfeaf8']
};
const primary=['arabic','english','arithmetic','science','social','religion','technology','values','discover','french','mathEn','scienceEn'];
const prep=['arabic','english','pureMath','science','social','religion','computing','french','islamicStudies','arabicStudies','mathEn','scienceEn'];
const secondary1=['arabic','english','pureMath','physics','chemistry','biology','appliedMath','geology','history','geography','philosophy','psychology','religion','french','german','spanish','italian','islamicStudies','arabicStudies','pureEn','physicsEn','chemistryEn','biologyEn','appliedEn'];
const core=['arabic','english','math'];
const primaryLegacy=grade=>[...core,...(['g1','g2'].includes(grade)?['discover']:['science','social','computing']),'religion'];
const prepLegacy=[...core,'science','social','religion','computing'];
const secondaryLater=['arabic','english','math','religion','history','geography','physics','chemistry','biology','secondlang'];
const nf=new Intl.NumberFormat('ar-EG');
export function subjectGrid({title,stage,grade,term=null,count=0,counts={},note='',esc,offline=false,partial=false,mode='courses'}){
 const reference=stage==='primary'&&['g3','g6'].includes(grade)?primary:stage==='prep'&&grade==='g1'?prep:stage==='secondary'&&grade==='g1'?secondary1:null;
 const keys=reference||(stage==='foundation'?(grade==='kg'?[...core,'discover']:['english']):stage==='primary'?primaryLegacy(grade):stage==='prep'?prepLegacy:secondaryLater);
 const labels=reference?subjects:legacy;
 const library=mode!=='courses',act=library?'openLibraryEnglish':'openCourseSubject',back=library?'returnLibraryGrades':'returnSubjectsGrade';
 const active=library?keys:[...new Set([...keys,...Object.keys(counts).filter(id=>knownSubject(id)&&counts[id]>0)])];
 const libraryCount=mode==='books'?(count===1?'كتاب متاح':`${nf.format(count)} كتب`):(count===1?'مصدر متاح':`${nf.format(count)} مصادر`);
 const card=id=>{const [label,,color]=labels[id]||legacy[id]||[SUBJECTS[id],'','#dcefe6']; const n=library?(id==='english'?count:0):counts[id]||0,ready=n>0;
 const tag=ready?'button':'div', wording=ready?(library?libraryCount:n===1?'كورس متاح':`${nf.format(n)} كورسات`):id==='english'&&offline&&partial?'مش ظاهر في النسخة المحفوظة':'قريبًا';
 return `<${tag} data-subject="${id}" ${ready?`type="button" data-act="${act}"`:''} class="bbb-subject-tile${ready?' bbb-subject-ready':''}">${subjectIcon(id,color)}<strong><bdi>${label}</bdi></strong><small>${wording}</small></${tag}>`;};
 const termTag=library?'':term==='1'?'الترم الأول':term==='2'?'الترم التاني':'';
 return `<main class="bbb-grade-screen" data-subject-grid><div class="bbb-grade-title"><button aria-label="رجوع للصفوف" type="button" data-act="${back}">→</button><h1>مواد ${esc(title)}</h1></div>${termTag?`<p class="bbb-term-tag" data-term-tag>${esc(termTag)}</p>`:''}<p class="mut bbb-subject-intro">${offline?library?'القائمة محفوظة. فتح المصادر على الإنترنت محتاج نت.':'الكورسات الظاهرة من النسخة المحفوظة. فتح درس جديد محتاج نت.':library?(mode==='books'?'اختار مادة عشان تشوف كتبها.':'اختار مادة عشان تشوف ملخصاتها.'):'اختار مادة عشان تشوف الكورسات المتاحة.'}</p>${note?`<p class="mut bbb-subject-note" data-term-note>${esc(note)}</p>`:''}<div class="bbb-subject-grid">${active.map(card).join('')}</div></main>`;
}
