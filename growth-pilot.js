import {guestSamples} from "./guest-samples.js?v=subjects-1";
const pilotCourse = 'zWBIu7LUMiq7zvRWJkQH';
const ministryBook = 'https://elearnningcontent.blob.core.windows.net/elearnningcontent/2026_2027/Primary/Primary3/Term1/StudentBook/English_language_prim3_t1.pdf';
const summary = 'https://github.com/mohamed-mansour106/bit-by-bit/releases/download/summaries-v5/5-119-pr3-final-revision-moasser-t1.pdf';
const short = 'https://www.youtube.com/shorts/WZUJ0QO3-P0';
const youtube = 'https://www.youtube.com/@BitByBitEgypt';
const facebook = 'https://www.facebook.com/profile.php?id=61596993644218';
const newTab = ' target="_blank" rel="noopener noreferrer"';
const labels = new Map([
  [summary, 'نسخة مصوّرة ممكن تحتاج تكبير'],
  ['https://github.com/mohamed-mansour106/bit-by-bit/releases/download/summaries-v5/5-123-pr3-explain-doc-t1.pdf', 'نسخة مصوّرة ممكن تحتاج تكبير'],
  ['https://github.com/mohamed-mansour106/bit-by-bit/releases/download/summaries-v5/5-120-pr3-notes-doc-t1.pdf', 'نص إنجليزي قابل للبحث'],
]);
export const mobilePdfLabel = url => labels.get(url) || '';
const defaultGuestSample=guestSamples[0];
const sampleOptions=current=>guestSamples.map(x=>`<option value="${x.key}"${x.key===current.key?' selected':''}>${x.label}</option>`).join('');
export function lessonSampler(key='english'){
const current=guestSamples.find(x=>x.key===key)||defaultGuestSample;
if(current.key==='english')return `<section class="card growth-card" id="bbb-open-sample" aria-labelledby="sample-h"><label for="bbb-sample-subject">اختار مادة للعينة</label><select id="bbb-sample-subject" data-bbb-sample-subject>${sampleOptions(current)}</select><span class="growth-kicker">مجاني · من غير حساب · ٥٤ ثانية</span><h2 id="sample-h">جرّب درس إنجليزي صغير</h2><p><bdi>Meet My Family</bdi> · نموذج مبسّط لتالتة ابتدائي. الفيديو فيه كتابة من غير صوت.</p><video class="growth-video" controls playsinline preload="none" poster="family-mini-sample.webp" aria-label="درس قصير: اتعرّف على عيلتي"><source src="family-mini-sample.mp4" type="video/mp4"></video><details><summary>اقرأ نص العينة</summary><p>ماما: <bdi lang="en" dir="ltr">mother</bdi><br>بابا: <bdi lang="en" dir="ltr">father</bdi><br>أخت: <bdi lang="en" dir="ltr">sister</bdi></p><p>دي ماما: <bdi lang="en" dir="ltr">This is my mother.</bdi><br>دي أختي: <bdi lang="en" dir="ltr">This is my sister.</bdi></p></details><a class="growth-action growth-primary" href="?course=${pilotCourse}">افتح الكورس الكامل بعد تسجيل الدخول</a></section>`;
return `<section class="card growth-card" id="bbb-open-sample" aria-labelledby="sample-h"><label for="bbb-sample-subject">اختار مادة للعينة</label><select id="bbb-sample-subject" data-bbb-sample-subject>${sampleOptions(current)}</select><span class="growth-kicker">مجاني · من غير حساب · ٥٠ ثانية</span><h2 id="sample-h">${current.title}</h2><p>${current.label} · ${current.grade}. الفيديو فيه كتابة من غير صوت.</p><video class="growth-video" controls playsinline preload="none" poster="${current.media}.webp" aria-label="${current.title}"><source src="${current.media}.mp4" type="video/mp4"></video><details><summary>اقرأ نص العينة</summary>${current.text.map(t=>`<p dir="auto">${t}</p>`).join('')}</details><a class="growth-action growth-primary" href="?course=${current.course}">افتح الكورس الكامل بعد تسجيل الدخول</a></section>`;
}
export const watchAndFollow = () => `<section class="card growth-card" aria-labelledby="follow-h"><span class="growth-kicker">Bit by Bit على يوتيوب وفيسبوك</span><h2 id="follow-h">اتفرّج وتابعنا</h2><a class="growth-short" href="${short}"${newTab}><span aria-hidden="true" class="growth-play">▶</span><span><strong>إمتى أستخدم المضارع البسيط أو المستمر؟</strong><small>شاهد الشورت على يوتيوب ↗</small></span></a><div class="growth-links"><a class="growth-action" href="${facebook}"${newTab}>تابعنا على فيسبوك ↗</a><a class="growth-action" href="${youtube}"${newTab}>قناتنا على يوتيوب ↗</a></div></section>`;
export function resourceCard(course, schoolType) {
  if (course.id !== pilotCourse || course.published !== true || !['gov','private'].includes(schoolType)) return '';
  return `<section class="card growth-card" aria-labelledby="resources-h"><span class="growth-kicker">ثالثة ابتدائي · الترم الأول · ٢٠٢٦/٢٠٢٧</span><h3 id="resources-h">كتاب وملخص الكورس</h3><div class="growth-links"><a class="growth-action" href="${ministryBook}"${newTab}>كتاب الوزارة الرسمي ↗</a><a class="growth-action" href="${summary}"${newTab}>مراجعة المعاصر النهائية ↗</a></div><p class="mut">المراجعة من المعاصر. <span class="growth-format">${mobilePdfLabel(summary)}</span></p></section>`;
}
