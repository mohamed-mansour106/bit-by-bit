import {esc,GR,learn} from './shared.js?v=independent-install-1';
import {SUBJECTS,knownSubject} from '../course-subjects.js?v=course-format-1';
const nf=new Intl.NumberFormat('ar-EG');
const compass='<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="6.5"/><path d="M10.8 5.2 9.4 9.4 5.2 10.8 6.6 6.6z"/></svg>';
const flame='<svg width="10" height="12" viewBox="0 0 12 14" fill="currentColor" aria-hidden="true"><path d="M6.4 0c.7 3.4 3 4.4 3 7.1 1-.5 1.4-1.3 1.5-2.2 2.9 5.8-.8 9.1-5.1 9.1C2 14 0 11.8 0 8.5c0-2.8 2.4-4.6 3.3-5.8.1 1.2.4 2 1 2.5C5.7 3.5 6.2 1.7 6.4 0Z"/></svg>';
const streak=(p,now)=>{
 if(!Number.isSafeInteger(p.streak)||p.streak<1)return '';
 const day=d=>d.toLocaleDateString('en-CA');const yesterday=new Date(now);yesterday.setDate(yesterday.getDate()-1);
 if(![day(now),day(yesterday)].includes(p.lastDay))return '';
 const label=p.streak===1?'يوم واحد لحد دلوقتي':`${nf.format(p.streak)} ${p.streak>=3&&p.streak<=10?'أيام':'يوم'} ورا بعض`;
 return `<span class="bbb-today-streak">${flame}${label}</span>`;
};
export function todayCard(rows,p,now=new Date()){
 const next=[...rows].filter(r=>r.next).sort((a,b)=>Number(b.done>0)-Number(a.done>0)||a.cid.localeCompare(b.cid))[0];
 const layout=(detail,action)=>`<section class="bbb-today" aria-labelledby="bbb-today-title"><div class="bbb-today-top"><h2 id="bbb-today-title"><span>${compass}</span>خطوة النهارده</h2>${streak(p,now)}</div>${detail}${action}</section>`;
 if(!next){
  const target=learn('home');target.hash='bbb-home-stages';
  const title=rows.length?'اختار خطوتك الجاية':'ابدأ بأول درس';
  return layout(`<h3>${title}</h3><p>اختار صفّك وشوف المواد المتاحة ليك.</p>`,`<a class="bbb-today-cta" href="${esc(target.href)}">اختار مادة <span aria-hidden="true">←</span></a>`);
 }
 const {c,cid,done,total}=next,grade=Object.hasOwn(GR,c.section)&&Object.hasOwn(GR[c.section],c.grade)?GR[c.section][c.grade]:'',sub=knownSubject(c.subject)?SUBJECTS[c.subject]:'',term=Number(c.term)===1?'الترم الأول':Number(c.term)===2?'الترم التاني':'';
 const meta=[sub,grade,term].filter(Boolean).join(' · '),pct=100*done/total;
 const detail=`<h3>الدرس الجاي: <bdi>${esc(next.next.title)}</bdi></h3>${meta?`<p>${esc(meta)}</p>`:''}<div class="bbb-today-progress"><div class="bbb-today-top"><strong>خلّصت ${nf.format(done)} من ${nf.format(total)} دروس</strong><span>في الكورس ده</span></div><div class="bbb-today-track" role="progressbar" aria-label="الدروس المكتملة في الكورس" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}"><span style="width:${pct}%"></span></div></div>`;
 return layout(detail,`<button type="button" class="bbb-today-cta" data-act="lesson" data-id="${esc(cid)}" data-lid="${esc(next.next.id)}">${done?'كمّل الدرس':'ابدأ الدرس'} <span aria-hidden="true">←</span></button>`);
}
