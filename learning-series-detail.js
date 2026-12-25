import { SERIES } from './series.js?v=amal-roby-e34-1';
export function seriesDetail(id,esc){
  const sr=SERIES.find(x=>x.id===id);
  if(!sr)return '<div class="card">المسلسل مش موجود.</div><button class="sec back-nav" data-act="nav" data-v="series">كل المسلسلات</button>';
  return `<div class="card"><h2 style="margin-top:0">${esc(sr.title)}</h2><div class="body">${esc(sr.desc)}</div></div><h3>الحلقات</h3>` +
    sr.episodes.map(e => (e.mp4 || e.yt) ? `<div class="card"><b>الحلقة ${e.n}: ${esc(e.title)}</b><div style="margin-top:8px"><button type="button" data-act="episode" data-id="${esc(sr.id)}" data-lid="${e.n}">افتح الحلقة</button></div></div>` : `<div class="card mut"><b>الحلقة ${e.n}: ${esc(e.title)}</b><div>قريباً${e.soon ? ' · ' + esc(e.soon) : ''}</div></div>`).join('') +
    `<button class="sec back-nav" data-act="nav" data-v="series" style="margin-top:8px">كل المسلسلات</button>`;
}
