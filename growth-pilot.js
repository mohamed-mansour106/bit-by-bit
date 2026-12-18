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
export const lessonSampler = () => `<section class="card growth-card" aria-labelledby="sample-h"><span class="growth-kicker">عينة مجانية · ثالثة ابتدائي</span><h2 id="sample-h">جرّب الدرس قبل ما تسجّل</h2><p>اتفرّج على ٢٥ ثانية من درس <bdi>Meet My Family</bdi> مع مس دينا.</p><video class="growth-video" controls playsinline preload="none" poster="grade3-meet-my-family-sample.webp" aria-label="مقطع من درس تعرّف على عيلتي"><source src="grade3-meet-my-family-sample.mp4" type="video/mp4"></video><a class="growth-action growth-primary" href="?course=${pilotCourse}">افتح الكورس مجانًا</a><p class="mut">العينة من غير حساب. الكورس الكامل بعد تسجيل الدخول، والاختبار بعد الاشتراك في الكورس.</p></section>`;
export const watchAndFollow = () => `<section class="card growth-card" aria-labelledby="follow-h"><span class="growth-kicker">Bit by Bit على يوتيوب وفيسبوك</span><h2 id="follow-h">اتفرّج وتابعنا</h2><a class="growth-short" href="${short}"${newTab}><span aria-hidden="true" class="growth-play">▶</span><span><strong>إمتى أستخدم المضارع البسيط أو المستمر؟</strong><small>شاهد الشورت على يوتيوب ↗</small></span></a><div class="growth-links"><a class="growth-action" href="${facebook}"${newTab}>تابعنا على فيسبوك ↗</a><a class="growth-action" href="${youtube}"${newTab}>قناتنا على يوتيوب ↗</a></div></section>`;
export function resourceCard(course, schoolType) {
  if (course.id !== pilotCourse || course.published !== true || !['gov','private'].includes(schoolType)) return '';
  return `<section class="card growth-card" aria-labelledby="resources-h"><span class="growth-kicker">ثالثة ابتدائي · الترم الأول · ٢٠٢٦/٢٠٢٧</span><h3 id="resources-h">كتاب وملخص الكورس</h3><div class="growth-links"><a class="growth-action" href="${ministryBook}"${newTab}>كتاب الوزارة الرسمي ↗</a><a class="growth-action" href="${summary}"${newTab}>مراجعة المعاصر النهائية ↗</a></div><p class="mut">المراجعة من المعاصر. <span class="growth-format">${mobilePdfLabel(summary)}</span></p></section>`;
}
