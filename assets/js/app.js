import { loadData } from './data.js';

const THEME_KEY = 'metro-theme';
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem(THEME_KEY, t); } catch {}
}
function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem(THEME_KEY); } catch {}
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));
}
initTheme();
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-theme-toggle]');
  if (btn) applyTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  const burger = e.target.closest('[data-burger]');
  if (burger) document.querySelector('nav ul')?.classList.toggle('open');
});

const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function skeletonCards(n = 6) {
  return Array.from({length:n},()=>'<div class="card skeleton"><div class="poster"></div><div class="line"></div><div class="line short"></div></div>').join('');
}
function renderCatalog(el, items) {
  if (!items.length) { el.innerHTML = '<p class="empty-state">Каталог пока пуст.</p>'; return; }
  el.innerHTML = items.map(m => {
    const poster = m.poster ? '<img src="'+esc(m.poster)+'" alt="'+esc(m.title)+'" loading="lazy" width="300" height="450">' : '<span class="poster-placeholder">'+esc(m.title)+'</span>';
    return '<article class="card"><div class="poster">'+poster+'</div><h3>'+esc(m.title)+'</h3><div class="meta">'+esc([m.year,m.country,m.duration].filter(Boolean).join(' · '))+'</div><div class="card-quicklinks"><a href="'+esc(m.watchUrl)+'" target="_blank" rel="noopener noreferrer">Смотреть ↗</a><a class="card-license-link" href="licenses/#'+encodeURIComponent(m.licenseId||m.id)+'">Права и лицензия</a></div></article>';
  }).join('');
}
function renderPremieres(el, items) {
  if (!items.length) { el.innerHTML = '<p class="empty-state">Премьер пока нет.</p>'; return; }
  el.innerHTML = items.map(m => '<article class="card"><div class="poster">'+(m.poster?'<img src="'+esc(m.poster)+'" alt="'+esc(m.title)+'" loading="lazy">':'<span class="poster-placeholder">'+esc(m.title)+'</span>')+'</div><h3>'+esc(m.title)+'</h3><div class="meta">'+esc(m.date||'')+'</div></article>').join('');
}
function renderSchedule(el, items) {
  if (!items.length) { el.innerHTML = '<p class="empty-state">Расписание пока не опубликовано.</p>'; return; }
  el.innerHTML = items.map(s => '<div class="schedule-item"><span class="time">'+esc(s.time)+'</span><span class="title">'+esc(s.title)+'</span></div>').join('');
}
function renderLicenses(el, list) {
  if (!list.length) { el.innerHTML = '<p class="empty-state">Подробные сведения о лицензиях пока не загружены.</p>'; return; }
  el.innerHTML = list.map(x => '<article class="license-card" id="'+esc(x.id)+'"><span class="license-badge '+(x.licenseStatus==='confirmed'?'':'uncertain')+'">'+(x.licenseStatus==='confirmed'?'Тип лицензии указан':'Нужно уточнение')+'</span><h2>'+esc(x.title)+'</h2><p class="license-sub">'+esc([x.year,x.duration].filter(Boolean).join(' · '))+'</p><dl><dt>Тип лицензии</dt><dd><a href="'+esc(x.licenseUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(x.licenseType)+'</a></dd><dt>Публичный / телеэфир</dt><dd>'+esc(x.broadcastExplanation)+'</dd><dt>Коммерция и рекламные блоки</dt><dd>'+esc(x.advertisingExplanation)+'</dd><dt>YouTube и другие площадки</dt><dd>'+esc(x.platformExplanation)+'</dd><dt>Как указать автора</dt><dd>'+esc(x.attribution)+'</dd><dt>Изменения фильма</dt><dd>'+esc(x.modifications)+'</dd><dt>Комментарий источника</dt><dd>'+esc(x.notes||'См. ссылки на первоисточники ниже.')+'</dd></dl><div class="license-links">'+(x.watchUrl?'<a href="'+esc(x.watchUrl)+'" target="_blank" rel="noopener noreferrer">Открыть просмотр ↗</a>':'')+(x.evidenceLinks||[]).map(l=>'<a href="'+esc(l.url)+'" target="_blank" rel="noopener noreferrer">'+esc(l.label||'Источник')+' ↗</a>').join('')+'</div></article>').join('');
}
async function renderLicensePage() {
  const el=document.querySelector('[data-license-list]');
  if (!el) return;
  try {
    const res=await fetch(new URL('data/license_details.json',document.baseURI),{cache:'no-store'});
    if (!res.ok) throw new Error('HTTP '+res.status);
    const data=await res.json();
    renderLicenses(el,data.films||[]);
    const y=document.querySelector('[data-youtube-guidance]');
    const o=document.querySelector('[data-platform-guidance]');
    if(y) y.textContent=data.platformGuidance?.youtube||'';
    if(o) o.textContent=data.platformGuidance?.otherPlatforms||'';
  } catch (e) { console.error('License details failed to load',e); el.innerHTML='<p class="empty-state">Не удалось загрузить список лицензий.</p>'; }
}
async function boot() {
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
  const cat=document.querySelector('[data-catalog]');
  const pre=document.querySelector('[data-premieres]');
  const sch=document.querySelector('[data-schedule]');
  if(cat) cat.innerHTML=skeletonCards(6);
  if(pre) pre.innerHTML=skeletonCards(3);
  if(sch) sch.innerHTML='<p class="empty-state">Загружаем расписание…</p>';
  try {
    const data=await loadData();
    if(cat) renderCatalog(cat,data.catalog||[]);
    if(pre) renderPremieres(pre,data.premieres||[]);
    if(sch) renderSchedule(sch,data.schedule||[]);
  } catch(e) {
    console.error('Site data failed to load',e);
    for(const el of [cat,pre,sch]) if(el) el.innerHTML='<p class="empty-state">Не удалось загрузить данные. Попробуйте обновить страницу.</p>';
  }
  await renderLicensePage();
}
boot();
