import { loadData } from './data.js';

/* ---------- Тема ---------- */
const THEME_KEY = 'metro-theme';
function applyTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem(THEME_KEY, t);
}
function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));
}
initTheme();

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-theme-toggle]');
  if (!btn) return;
  const cur = document.documentElement.getAttribute('data-theme');
  applyTheme(cur === 'dark' ? 'light' : 'dark');
});

/* ---------- Мобильное меню ---------- */
document.addEventListener('click', (e) => {
  const burger = e.target.closest('[data-burger]');
  if (burger) document.querySelector('nav ul')?.classList.toggle('open');
});

/* ---------- Скелетоны ---------- */
function skeletonCards(n = 6) {
  return Array.from({ length: n }).map(() => `
    <div class="card skeleton">
      <div class="poster"></div>
      <div class="line"></div>
      <div class="line short"></div>
    </div>`).join('');
}
function skeletonSchedule(n = 3) {
  return Array.from({ length: n }).map(() => `
    <div class="schedule-item skeleton">
      <div class="line" style="width:64px;margin:0"></div>
      <div class="line" style="width:40%;margin:0"></div>
    </div>`).join('');
}

/* ---------- Рендер ---------- */
function renderCatalog(el, items) {
  el.innerHTML = items.map(m => `
    <article class="card">
      <div class="poster"><img src="${m.poster}" alt="${m.title}" loading="lazy" width="300" height="450"></div>
      <h3>${m.title}</h3>
      <div class="meta">${m.year} · ${m.genre}</div>
    </article>`).join('');
}
function renderPremieres(el, items) {
  el.innerHTML = items.map(m => `
    <article class="card">
      <div class="poster"><img src="${m.poster}" alt="${m.title}" loading="lazy" width="300" height="450"></div>
      <h3>${m.title}</h3>
      <div class="meta">${new Date(m.date).toLocaleDateString('ru-RU', { day:'numeric', month:'long' })}</div>
    </article>`).join('');
}
function renderSchedule(el, items) {
  el.innerHTML = items.map(s => `
    <div class="schedule-item">
      <span class="time">${s.time}</span>
      <span class="title">${s.title}</span>
    </div>`).join('');
}

/* ---------- Автозагрузка по data-атрибутам ---------- */
async function boot() {
  const catalogEl = document.querySelector('[data-catalog]');
  const premieresEl = document.querySelector('[data-premieres]');
  const scheduleEl = document.querySelector('[data-schedule]');

  if (catalogEl) catalogEl.innerHTML = skeletonCards(6);
  if (premieresEl) premieresEl.innerHTML = skeletonCards(3);
  if (scheduleEl) scheduleEl.innerHTML = skeletonSchedule(3);

  const data = await loadData();
  if (catalogEl) renderCatalog(catalogEl, data.catalog || []);
  if (premieresEl) renderPremieres(premieresEl, data.premieres || []);
  if (scheduleEl) renderSchedule(scheduleEl, data.schedule || []);

  // Автогод
  document.querySelectorAll('[data-year]').forEach(el => el.textContent = new Date().getFullYear());
}
boot();
