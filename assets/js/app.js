import { loadData } from './data.js';

const THEME_KEY='metro-theme';
function applyTheme(t){document.documentElement.setAttribute('data-theme',t);try{localStorage.setItem(THEME_KEY,t)}catch{}}
function initTheme(){let saved=null;try{saved=localStorage.getItem(THEME_KEY)}catch{}applyTheme(saved||(window.matchMedia?.('(prefers-color-scheme: dark)').matches?'dark':'light'))}
initTheme();
let catalogRecords=new Map(),licenseRecords=new Map();
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-theme-toggle]');if(t)applyTheme(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark');
 const b=e.target.closest('[data-burger]');if(b)document.querySelector('nav ul')?.classList.toggle('open');
 const close=e.target.closest('[data-film-modal-close]');if(close){close.closest('dialog')?.close();return}
 const open=e.target.closest('[data-film-open]'),card=e.target.closest('.film-card');
 if(open||(card&&!e.target.closest('a,details,button'))){const id=open?.getAttribute('data-film-open')||card?.getAttribute('data-film-id'),film=catalogRecords.get(id);if(film)showFilmWindow(film,licenseRecords.get(film.id));return}
 if(e.target.matches('dialog.film-modal'))e.target.close();
});
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function skeletonCards(n=6){return Array.from({length:n},()=>'<div class="card skeleton"><div class="poster"></div><div class="line"></div><div class="line short"></div></div>').join('')}
function badgeFor(m){return m.rightsLabel||({confirmed:'Лицензия подтверждена',source_claim:'Заявлено в исходном каталоге',needs_review:'Права требуют проверки',unknown:'Эфир не подтверждён'}[m.rightsStatus]||'Права не указаны')}
function cardHtml(m,license){
 const poster=m.poster?'<img src="'+esc(m.poster)+'" alt="'+esc(m.title)+'" loading="lazy" width="300" height="450">':'<span class="poster-placeholder">'+esc(m.title)+'</span>';
 const detail=license||{};
 const licenseName=detail.licenseType||(m.license?.name||m.license?.status||'Не установлена');
 const broadcast=detail.broadcastExplanation||m.broadcastRights?.notes||m.caveat||'Разрешение на телеэфир не подтверждено.';
 const advertising=detail.advertisingExplanation||'Право на коммерческие рекламные блоки по этой записи не подтверждено.';
 const platforms=detail.platformExplanation||'На странице есть ссылка на просмотр. Повторная загрузка и монетизация на видеоплощадках отдельно не подтверждены.';
 const links=[...(m.sourceLinks||[]),...(detail.evidenceLinks||[])].filter((x,i,a)=>x?.url&&a.findIndex(y=>y.url===x.url)===i);
 if(m.sourceUrl&&!links.some(x=>x.url===m.sourceUrl))links.unshift({label:'Страница источника',url:m.sourceUrl});
 return '<article class="card film-card" data-film-id="'+esc(m.id)+'"><div class="poster">'+poster+'</div><h3><button class="film-open" type="button" data-film-open="'+esc(m.id)+'">'+esc(m.title)+'</button></h3><div class="meta">'+esc([m.year,m.country,m.duration].filter(Boolean).join(' · '))+'</div><div class="meta film-genre">'+esc(m.genre||'Жанр не указан')+'</div><span class="rights-badge rights-'+esc(m.rightsStatus||'unknown')+'">'+esc(badgeFor(m))+'</span><div class="card-quicklinks">'+(m.watchUrl?'<a href="'+esc(m.watchUrl)+'" target="_blank" rel="noopener noreferrer">Смотреть ↗</a>':'')+'<a href="licenses/#'+encodeURIComponent(m.licenseId||m.id)+'">Лицензия</a></div><details class="film-details"><summary>Подробно: источник и права</summary><dl><dt>Страна</dt><dd>'+esc(m.country||'Не указана')+'</dd><dt>Год / длительность</dt><dd>'+esc([m.year,m.duration].filter(Boolean).join(' · ')||'Не указано')+'</dd><dt>Жанр</dt><dd>'+esc(m.genre||'Не указан')+'</dd><dt>Режиссёр / язык</dt><dd>'+esc([m.director,m.language].filter(Boolean).join(' · ')||'Не указано')+'</dd><dt>Источник в каталоге</dt><dd>'+esc((m.catalogGroups||[m.catalogGroup||'']).join(' / '))+'</dd><dt>Лицензия в записи</dt><dd>'+esc(licenseName)+'</dd><dt>Эфир</dt><dd>'+esc(broadcast)+'</dd><dt>Реклама</dt><dd>'+esc(advertising)+'</dd><dt>YouTube и другие площадки</dt><dd>'+esc(platforms)+'</dd><dt>Комментарий</dt><dd>'+esc(m.license?.notes||m.caveat||'Проверьте карточку первоисточника и конкретную копию фильма.')+'</dd></dl><div class="license-links">'+links.map(x=>'<a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.label||'Источник')+' ↗</a>').join('')+'</div></details></article>';
}
function showFilmWindow(m,license){
 let dialog=document.querySelector('dialog.film-modal');
 if(!dialog){dialog=document.createElement('dialog');dialog.className='film-modal';dialog.setAttribute('aria-labelledby','film-modal-heading');document.body.append(dialog)}
 const detail=license||{},links=[...(m.sourceLinks||[]),...(detail.evidenceLinks||[])].filter((x,i,a)=>x?.url&&a.findIndex(y=>y.url===x.url)===i);
 if(m.sourceUrl&&!links.some(x=>x.url===m.sourceUrl))links.unshift({label:'Страница фильма',url:m.sourceUrl});
 const licenseName=detail.licenseType||(m.license?.name||m.license?.status||'Не установлена');
 const broadcast=detail.broadcastExplanation||m.broadcastRights?.notes||m.caveat||'Разрешение на телеэфир не подтверждено.';
 const advertising=detail.advertisingExplanation||'Коммерческая реклама отдельно не подтверждена.';
 const platforms=detail.platformExplanation||'Повторная публикация на других площадках отдельно не подтверждена.';
 dialog.innerHTML='<div class="film-modal-panel"><button type="button" class="film-modal-close" data-film-modal-close aria-label="Закрыть окно">×</button><p class="film-modal-brand">Фильмы Метро New</p><h2 id="film-modal-heading">'+esc(m.title)+'</h2><p class="film-modal-meta">'+esc([m.year,m.country,m.duration].filter(Boolean).join(' · '))+'</p><span class="rights-badge rights-'+esc(m.rightsStatus||'unknown')+'">'+esc(badgeFor(m))+'</span><p class="film-modal-description">'+esc(m.description||'Описание не указано.')+'</p><dl class="film-modal-details"><dt>Оригинальное название</dt><dd>'+esc(m.originalTitle||'Не указано')+'</dd><dt>Жанр</dt><dd>'+esc(m.genre||'Не указан')+'</dd><dt>Режиссёр / язык</dt><dd>'+esc([m.director,m.language].filter(Boolean).join(' · ')||'Не указано')+'</dd><dt>Лицензия</dt><dd>'+esc(licenseName)+'</dd><dt>Телеэфир</dt><dd>'+esc(broadcast)+'</dd><dt>Реклама</dt><dd>'+esc(advertising)+'</dd><dt>YouTube и другие площадки</dt><dd>'+esc(platforms)+'</dd><dt>Комментарий</dt><dd>'+esc(m.license?.notes||m.caveat||'Проверяйте условия по первоисточнику.')+'</dd></dl><div class="film-modal-links">'+(m.watchUrl?'<a class="button" href="'+esc(m.watchUrl)+'" target="_blank" rel="noopener noreferrer">Открыть фильм ↗</a>':'')+'<a href="licenses/#'+encodeURIComponent(m.id)+'">Подробности лицензии</a>'+links.map(x=>'<a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.label||'Источник')+' ↗</a>').join('')+'</div></div>';
 if(!dialog.open)dialog.showModal();
}
function renderCatalog(el,items,licenses,limit=12){
 const data=limit?items.slice(0,limit):items;
 if(!data.length){el.innerHTML='<p class="empty-state">По этим фильтрам ничего не найдено.</p>';return}
 el.innerHTML=data.map(m=>cardHtml(m,licenses.get(m.id))).join('');
}
function renderPremieres(el,items){if(!items.length){el.innerHTML='<p class="empty-state">Премьер пока нет.</p>';return}el.innerHTML=items.map(m=>'<article class="card"><div class="poster">'+(m.poster?'<img src="'+esc(m.poster)+'" alt="'+esc(m.title)+'" loading="lazy">':'<span class="poster-placeholder">'+esc(m.title)+'</span>')+'</div><h3>'+esc(m.title)+'</h3><div class="meta">'+esc(m.date||'')+'</div></article>').join('')}
function renderSchedule(el,items){if(!items.length){el.innerHTML='<p class="empty-state">Расписание пока не опубликовано.</p>';return}el.innerHTML=items.map(s=>'<div class="schedule-item"><span class="time">'+esc(s.time)+'</span><span class="title">'+esc(s.title)+'</span></div>').join('')}
function renderLicenses(el,list){if(!list.length){el.innerHTML='<p class="empty-state">Подробные сведения о лицензиях пока не загружены.</p>';return}el.innerHTML=list.map(x=>'<article class="license-card" id="'+esc(x.id)+'"><span class="license-badge '+(x.licenseStatus==='confirmed'?'':'uncertain')+'">'+(x.licenseStatus==='confirmed'?'Тип лицензии указан':'Нужно уточнение')+'</span><h2>'+esc(x.title)+'</h2><p class="license-sub">'+esc([x.year,x.duration].filter(Boolean).join(' · '))+'</p><dl><dt>Тип лицензии</dt><dd><a href="'+esc(x.licenseUrl)+'" target="_blank" rel="noopener noreferrer">'+esc(x.licenseType)+'</a></dd><dt>Публичный / телеэфир</dt><dd>'+esc(x.broadcastExplanation)+'</dd><dt>Коммерция и рекламные блоки</dt><dd>'+esc(x.advertisingExplanation)+'</dd><dt>YouTube и другие площадки</dt><dd>'+esc(x.platformExplanation)+'</dd><dt>Как указать автора</dt><dd>'+esc(x.attribution)+'</dd><dt>Изменения фильма</dt><dd>'+esc(x.modifications)+'</dd><dt>Комментарий источника</dt><dd>'+esc(x.notes||'См. ссылки на первоисточники ниже.')+'</dd></dl><div class="license-links">'+(x.watchUrl?'<a href="'+esc(x.watchUrl)+'" target="_blank" rel="noopener noreferrer">Открыть просмотр ↗</a>':'')+(x.evidenceLinks||[]).map(l=>'<a href="'+esc(l.url)+'" target="_blank" rel="noopener noreferrer">'+esc(l.label||'Источник')+' ↗</a>').join('')+'</div></article>').join('')}
const GENRE_RULES=[
 ['Боевик',/action|боевик/i],['Вестерн',/western|вестерн/i],['Военный',/war|военн/i],['Детектив',/mystery|detective|детектив|тайна/i],['Драма',/drama|драм/i],['Документальный',/document|документ/i],['Исторический',/histor|history|истор/i],['Комедия',/comedy|комеди|комед/i],['Криминал',/crime|criminal|кримин/i],['Мелодрама',/romance|romantic|мелодрам|романтич/i],['Мистика и ужасы',/horror|supernatural|ghost|ужас|мистик/i],['Музыкальный',/music|musical|музык/i],['Приключения',/adventure|приключ/i],['Семейный',/family|детский|семейн/i],['Триллер',/thriller|suspense|триллер/i],['Фантастика',/science fiction|sci.?fi|fantasy|фантаст|фэнтези/i],['Короткометражный',/short film|short movie|короткометраж/i],['Немое кино',/silent film|silent movie|немое кино/i],['Анимация',/animation|animated|мультфильм|анимац/i]
];
function normalizedGenres(m){const raw=String(m.genre||'');return GENRE_RULES.filter(([,re])=>re.test(raw)).map(([name])=>name)}
function buildFilterOptions(data,selector,key){
 const el=document.querySelector(selector);if(!el)return;
 const vals=key==='genre'?[...new Set(data.flatMap(normalizedGenres))].sort((a,b)=>a.localeCompare(b,'ru')):[...new Set(data.flatMap(m=>{const v=m[key];return Array.isArray(v)?v.map(String):String(v||'').split(',').map(s=>s.trim()).filter(Boolean)}))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'ru'));
 el.innerHTML='<option value="">Все</option>'+vals.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('');
}
function setupCatalogFilters(all,licenses){
 const grid=document.querySelector('[data-catalog][data-full-catalog]');if(!grid)return;
 const q=document.querySelector('[data-filter-q]'),genre=document.querySelector('[data-filter-genre]'),country=document.querySelector('[data-filter-country]'),source=document.querySelector('[data-filter-source]'),rights=document.querySelector('[data-filter-rights]'),from=document.querySelector('[data-filter-year-from]'),to=document.querySelector('[data-filter-year-to]'),sort=document.querySelector('[data-filter-sort]');
 const count=document.querySelector('[data-results-count]'),pager=document.querySelector('[data-pagination]'),prev=document.querySelector('[data-page-prev]'),next=document.querySelector('[data-page-next]'),indicator=document.querySelector('[data-page-indicator]');
 buildFilterOptions(all,'[data-filter-genre]','genre');buildFilterOptions(all,'[data-filter-country]','country');
 const pageSize=36;let page=1,filtered=[];
 const run=()=>{
  const text=(q?.value||'').trim().toLocaleLowerCase('ru'),g=genre?.value||'',c=country?.value||'',s=source?.value||'',r=rights?.value||'',lo=Number(from?.value)||null,hi=Number(to?.value)||null;
  filtered=all.filter(m=>{
   const full=[m.title,m.originalTitle,m.description,m.director,m.language,m.license?.status,m.license?.notes,m.broadcastRights?.notes,m.catalogGroup,...(m.catalogGroups||[])].join(' ').toLocaleLowerCase('ru');
   const groups=m.catalogGroups||[m.catalogGroup||''];
   const genres=normalizedGenres(m);
   return (!text||full.includes(text))&&(!g||genres.includes(g))&&(!c||String(m.country||'')===c)&&(!s||groups.includes(s))&&(!r||m.rightsStatus===r)&&(!lo||(m.year&&m.year>=lo))&&(!hi||(m.year&&m.year<=hi));
  });
  const mode=sort?.value||'year-desc';
  filtered.sort((a,b)=>mode==='title'?a.title.localeCompare(b.title,'ru'):mode==='year-asc'?(a.year||0)-(b.year||0):((b.year||0)-(a.year||0))||a.title.localeCompare(b.title,'ru'));
  const max=Math.max(1,Math.ceil(filtered.length/pageSize));page=Math.min(page,max);
  renderCatalog(grid,filtered.slice((page-1)*pageSize,page*pageSize),licenses,0);
  if(count)count.textContent='Найдено: '+filtered.length.toLocaleString('ru-RU')+' из '+all.length.toLocaleString('ru-RU')+' фильмов';
  if(indicator)indicator.textContent='Страница '+page+' из '+max;
  if(prev)prev.disabled=page<=1;if(next)next.disabled=page>=max;if(pager)pager.hidden=filtered.length<=pageSize;
 };
 for(const el of [q,genre,country,source,rights,from,to,sort])el?.addEventListener(el===q?'input':'change',()=>{page=1;run()});
 document.querySelector('[data-filter-reset]')?.addEventListener('click',()=>{for(const el of [q,genre,country,source,rights,from,to])if(el)el.value='';if(sort)sort.value='year-desc';page=1;run()});
 prev?.addEventListener('click',()=>{if(page>1){page--;run();grid.scrollIntoView({block:'start',behavior:'smooth'})}});
 next?.addEventListener('click',()=>{page++;run();grid.scrollIntoView({block:'start',behavior:'smooth'})});
 run();
}
async function renderLicensePage(){const el=document.querySelector('[data-license-list]');if(!el)return;try{const r=await fetch(new URL('data/license_details.json',document.baseURI),{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);const d=await r.json();renderLicenses(el,d.films||[]);const y=document.querySelector('[data-youtube-guidance]'),o=document.querySelector('[data-platform-guidance]');if(y)y.textContent=d.platformGuidance?.youtube||'';if(o)o.textContent=d.platformGuidance?.otherPlatforms||''}catch(e){console.error('License details failed',e);el.innerHTML='<p class="empty-state">Не удалось загрузить список лицензий.</p>'}}
async function boot(){
 document.querySelectorAll('[data-year]').forEach(x=>x.textContent=new Date().getFullYear());
 const cat=document.querySelector('[data-catalog]'),pre=document.querySelector('[data-premieres]'),sch=document.querySelector('[data-schedule]');
 if(cat&&!cat.hasAttribute('data-full-catalog'))cat.innerHTML=skeletonCards(6);
 try{
  const data=await loadData();
  const licenses=new Map();
  try{const r=await fetch(new URL('data/license_details.json',document.baseURI),{cache:'no-store'});if(r.ok){const d=await r.json();for(const x of d.films||[])licenses.set(x.id,x)}}catch{}
  catalogRecords=new Map((data.catalog||[]).map(m=>[m.id,m]));licenseRecords=licenses;
  if(cat?.hasAttribute('data-full-catalog'))setupCatalogFilters(data.catalog||[],licenses);else if(cat)renderCatalog(cat,data.catalog||[],licenses,12);
  if(pre)renderPremieres(pre,data.premieres||[]);
  if(sch)renderSchedule(sch,data.schedule||[]);
 }catch(e){console.error('Site data failed to load',e);for(const el of [cat,pre,sch])if(el)el.innerHTML='<p class="empty-state">Не удалось загрузить данные. Попробуйте обновить страницу.</p>'}
 await renderLicensePage();
}
boot();
