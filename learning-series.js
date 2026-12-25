import { SERIES } from './series.js?v=amal-roby-e34-1';
export async function seriesList(esc){
  return `<h2>🎬 مسلسلات</h2>` + SERIES.map(x => `<div class="card click" data-act="series" data-id="${esc(x.id)}"><b>${esc(x.title)}</b><span class="tag">${x.episodes.filter(e => e.yt || e.mp4).length} حلقة</span><div class="mut">${esc(x.desc)}</div></div>`).join('') + `<button class="sec back-nav" data-act="nav" data-v="home" data-reset="1" style="margin-top:8px">رجوع للأقسام</button>`;
}
