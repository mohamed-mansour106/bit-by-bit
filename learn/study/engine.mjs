const D=86400000;
export const iso=d=>new Date(d).toISOString().slice(0,10);
export const add=(d,n)=>iso(Date.parse(d+'T00:00:00Z')+n*D);
export const weekday=d=>new Date(d+'T00:00:00Z').getUTCDay();
export const minutes=t=>Number(t.split(':')[0])*60+Number(t.split(':')[1]);
export const hhmm=t=>[Math.floor(t/60),t%60].map(x=>String(x).padStart(2,'0')).join(':');
const formatter=(tz,time=false)=>new Intl.DateTimeFormat('en-CA',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',...(time?{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}:{})});
const parts=(d,tz,time)=>Object.fromEntries(formatter(tz,time).formatToParts(d).map(p=>[p.type,p.value]));
export function nowAt(tz,now=new Date()){const p=parts(now,tz,true);return {day:`${p.year}-${p.month}-${p.day}`,at:Number(p.hour)*60+Number(p.minute)};}
export function utcAt(day,minute,tz){
 const wall=Date.parse(`${day}T${hhmm(minute)}:00Z`);let q=wall;
 for(let i=0;i<4;i++){const p=parts(new Date(q),tz,true);const a=Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`);if(a===wall)return new Date(q);q+=wall-a;}
 throw new Error('الساعة دي مش متاحة بسبب تغيير توقيت البلد. اختار وقت تاني.');
}
const validDate=d=>/^\d{4}-\d\d-\d\d$/.test(d||'')&&!Number.isNaN(Date.parse(d))&&iso(Date.parse(d))===d;
const safeID=s=>/^[a-zA-Z0-9_-]{1,64}$/.test(s);
export function plan({groups,start,days,time,daily,tz,done=[],now=new Date()}){
 if(!validDate(start)||!/^\d\d:\d\d$/.test(time)||minutes(time)>1439||Number(time.slice(3))>59||!Number.isInteger(daily)||daily<25||daily>240||minutes(time)+daily>1439||!Array.isArray(days)||!days.length||days.some(x=>!Number.isInteger(x)||x<0||x>6))throw new Error('اختار أيام المذاكرة ومدة من ٢٥ لـ٢٤٠ دقيقة. خلي الوقت يخلص قبل نص الليل.');
 if(!Array.isArray(groups)||!groups.length||groups.length>12||new Set(groups.map(g=>g.id)).size!==groups.length||groups.some(g=>!safeID(g.id)||!validDate(g.exam)||g.exam<=start||g.exam>add(start,366)||!Array.isArray(g.items)||(!g.items.length&&!g.allowEmpty)||g.items.length>500||new Set(g.items.map(i=>i.id)).size!==g.items.length||g.items.some(i=>!safeID(i.id)||!Number.isInteger(i.min)||i.min<5||i.min>240)))throw new Error('اختار المدرس والمادة وتاريخ امتحان صحيح بعد أول يوم مذاكرة، في خلال سنة.');
 const t=nowAt(tz,now),last=groups.map(g=>g.exam).sort().at(-1), slots=[];const doneSet=new Set(done);
 for(let d=start>t.day?start:t.day;d<last;d=add(d,1)){
  if(!days.includes(weekday(d)))continue;
  const startAt=Math.max(minutes(time),d===t.day?5*Math.ceil((t.at+1)/5):0),end=minutes(time)+daily;
  if(end-startAt<10)continue;
  try{if((utcAt(d,end,tz)-utcAt(d,startAt,tz))/60000!==end-startAt)continue;}catch{continue;}
  slots.push({day:d,lo:startAt,hi:end,leftSet:false,rightSet:false});
 }
 const entries=[],missing=[],totals={};const addEntry=(g,i,s,at)=>entries.push({id:`${g.id}:${i.id}`,subject:g.title,teacher:g.teacher||'',title:i.title,kind:i.kind,min:i.min,day:s.day,at});
 const miss=(g,i)=>missing.push({id:`${g.id}:${i.id}`,subject:g.title,title:i.title,kind:i.kind,min:i.min});
 const sorted=[...groups].sort((a,b)=>a.exam.localeCompare(b.exam)||a.id.localeCompare(b.id));
 // Reserve exam prep, latest available first. Earlier finals get priority.
 for(const g of sorted){
  const phases=[{id:'practice',title:'حل نموذج امتحان',kind:'practice',min:35},{id:'review',title:'مراجعة الملخصات والأخطاء',kind:'review',min:25}];let upper={day:g.exam,at:0};
  for(const i of phases){
   if(doneSet.has(`${g.id}:${i.id}`))continue;
   let chosen=null;for(const s of slots.toReversed()){if(s.day>upper.day)continue;const hi=Math.min(s.hi,s.day===upper.day?upper.at:1440);if(hi-s.lo>=i.min){chosen={s,hi};break;}}
   if(!chosen){miss(g,i);continue;}const {s,hi}=chosen,at=hi-i.min;s.hi=at-10;s.rightSet=true;upper={day:s.day,at:at-10};addEntry(g,i,s,at);
  }
  totals[g.id]={limit:upper,exam:g.exam};
 }
 // Learning resources in declared order, and never after the reserved exam preparation for that subject.
 for(const g of sorted){
  let lower={day:start,at:0},blocked=false;const upper=totals[g.id].limit;
  for(const i of g.items){
   if(doneSet.has(`${g.id}:${i.id}`))continue;
   if(blocked){miss(g,i);continue;}
   let chosen=null;for(const s of slots){if(s.day<lower.day||s.day>upper.day)continue;const startAt=Math.max(s.lo,s.day===lower.day?lower.at:0),endAt=Math.min(s.hi,s.day===upper.day?upper.at:1440);if(endAt-startAt>=i.min){chosen={s,startAt};break;}}
   if(!chosen){miss(g,i);blocked=true;continue;}
   const {s,startAt}=chosen;s.lo=startAt+i.min+10;s.leftSet=true;lower={day:s.day,at:s.lo};addEntry(g,i,s,startAt);
  }
 }
 return {entries:entries.sort((a,b)=>a.day.localeCompare(b.day)||a.at-b.at),missing,exams:sorted.map(g=>({day:g.exam,title:g.title})),tz};
}
const esc=s=>String(s).replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;');
const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
export function ics(rows,tz,alarm,scope='local-demo',now=new Date()){
 if(!safeID(scope))throw new Error('Invalid export identifier');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Bit by Bit//Study Roadmap//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
 for(const e of rows){
  if(!/^[a-zA-Z0-9_-]{1,64}:[a-zA-Z0-9_-]{1,64}$/.test(e.id))throw new Error('Invalid session identifier');
  const start=utcAt(e.day,e.at,tz);if(start<now)continue;
  lines.push('BEGIN:VEVENT',`UID:${e.id.replace(':','-')}.${scope}@bit-by-bit-study.local`,`DTSTAMP:${stamp(now)}`,`DTSTART:${stamp(start)}`,`DTEND:${stamp(utcAt(e.day,e.at+e.min,tz))}`,`SUMMARY:${esc('Bit by Bit: وقت المذاكرة')}`,'CLASS:PRIVATE');
  if(alarm)lines.push('BEGIN:VALARM','TRIGGER:-PT10M','ACTION:DISPLAY',`DESCRIPTION:${esc('وقت المذاكرة بعد ١٠ دقايق')}`,'END:VALARM');lines.push('END:VEVENT');
 }
 lines.push('END:VCALENDAR');const enc=new TextEncoder();return lines.map(l=>{let out='',n=0;for(const c of l){const a=enc.encode(c).length;if(n+a>75){out+='\r\n ';n=1;}out+=c;n+=a;}return out;}).join('\r\n')+'\r\n';
}
