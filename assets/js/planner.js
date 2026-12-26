const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s), KEY='metro-new-schedule-draft-v1';
let films=[], licenses=new Map(), entries=[];
const filmSelect=$('#film-select'), filmSearch=$('#film-search'), status=$('#planner-status');
function say(msg){status.textContent=msg}
function durationFromText(v){const m=String(v||'').match(/(\d+)\s*(?:мин|m)/i);return m?Number(m[1]):3}
function fillFilms(query=''){
 const q=query.trim().toLocaleLowerCase('ru'), matches=films.filter(f=>!q||[f.title,f.originalTitle,f.country,f.genre].some(x=>String(x||'').toLocaleLowerCase('ru').includes(q))).slice(0,100);
 filmSelect.innerHTML=matches.map(f=>'<option value="'+esc(f.id)+'">'+esc(f.title)+' · '+esc(f.year||'год не указан')+' · '+esc(f.duration||'')+'</option>').join('');
 if(matches.length)filmSelect.value=matches[0].id;
 $('#film-details').disabled=!matches.length;
}
function selectedFilm(){return films.find(f=>f.id===filmSelect.value)}
function fmt(total){const n=((total%1440)+1440)%1440;return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')}
function parseStart(){const [h,m]=($('#start-time').value||'19:00').split(':').map(Number);return h*60+m}
function scheduled(){
 let cursor=parseStart();return entries.map((item,index)=>{const start=cursor;cursor+=item.durationMinutes;return {...item,index,startTime:fmt(start),endTime:fmt(cursor)}})
}
function exportObject(){const date=$('#schedule-date').value||new Date().toISOString().slice(0,10);return {schemaVersion:1,channel:'Metro New',date,startTime:$('#start-time').value||'19:00',items:scheduled().map(({index,startTime,endTime,...x})=>({...x,startTime,endTime,broadcastHour:Number(startTime.slice(0,2)),broadcastMinute:Number(startTime.slice(3,5)),durationSeconds:x.durationMinutes*60}))}}
function save(){try{localStorage.setItem(KEY,JSON.stringify({date:$('#schedule-date').value,startTime:$('#start-time').value,entries}))}catch{} render()}
function render(){
 const list=$('#schedule-list'), rows=scheduled();$('#entry-count').textContent=rows.length+' '+(rows.length===1?'пункт':rows.length<5?'пункта':'пунктов');
 if(!rows.length)list.innerHTML='<p class="empty-state">Добавьте первый пункт в сетку.</p>';
 else list.innerHTML=rows.map((x,i)=>'<article class="planner-item"><div class="planner-item-time"><strong>'+x.startTime+'</strong><span>до '+x.endTime+'</span></div><div class="planner-item-main"><strong>'+esc(x.title)+'</strong><span>'+esc(x.kind==='film'?'Фильм · '+(x.durationLabel||x.durationMinutes+' мин'):x.kindLabel+' · '+x.durationMinutes+' мин')+'</span><span class="planner-rights">'+esc(x.rightsLabel||'')+(x.advertisingBefore?' · реклама перед передачей':'')+'</span></div><div class="planner-item-actions"><button type="button" data-move="'+i+'" data-dir="-1" aria-label="Переместить вверх" '+(i===0?'disabled':'')+'>↑</button><button type="button" data-move="'+i+'" data-dir="1" aria-label="Переместить вниз" '+(i===rows.length-1?'disabled':'')+'>↓</button><button type="button" data-remove="'+i+'" aria-label="Удалить пункт">×</button></div></article>').join('');
 $('#json-preview').value=JSON.stringify(exportObject(),null,2);
}
function add(){
 const kind=$('#entry-type').value, mins=Number($('#duration').value);
 if(!Number.isFinite(mins)||mins<1||mins>600){say('Укажи длительность от 1 до 600 минут.');return}
 let item;
 if(kind==='film'){
   const f=selectedFilm();if(!f){say('Выбери фильм из результатов поиска.');return}
   const l=licenses.get(f.id)||{};
   item={id:'schedule-'+Date.now(),kind:'film',filmId:f.id,title:f.title,durationMinutes:mins,durationLabel:f.duration||'',watchUrl:f.watchUrl||'',licenseId:f.licenseId||f.id,rightsStatus:f.rightsStatus||'unknown',rightsLabel:f.rightsLabel||'Права: неизвестно',licenseType:l.licenseType||f.license?.name||'Не установлена',licenseUrl:l.licenseUrl||'',sourceUrl:f.sourceUrl||f.watchUrl||'',advertisingBefore:$('#advertising').checked}
 }else{
   const title=$('#custom-title').value.trim();if(!title){say('Напиши название пункта.');return}
   const kindLabel=/реклам/i.test(title)?'Реклама':/застав/i.test(title)?'Заставка':'Эфирный пункт';
   item={id:'schedule-'+Date.now(),kind:'custom',kindLabel,title,durationMinutes:mins,rightsStatus:'unknown',advertisingBefore:false}
 }
 entries.push(item);save();say('Добавлено в сетку.');
}
function filmDetails(){
 const f=selectedFilm();if(!f)return;const l=licenses.get(f.id)||{};
 let d=$('dialog.planner-film-modal');if(!d){d=document.createElement('dialog');d.className='film-modal planner-film-modal';document.body.append(d)}
 const link=(url,label)=>url?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>':'';
 d.innerHTML='<div class="film-modal-panel"><button type="button" class="film-modal-close" data-close-planner-modal aria-label="Закрыть">×</button><p class="film-modal-brand">Фильмы Метро New</p><h2>'+esc(f.title)+'</h2><p class="film-modal-meta">'+esc([f.year,f.country,f.duration].filter(Boolean).join(' · '))+'</p><p class="film-modal-description">'+esc(f.description||'Описание не указано.')+'</p><dl class="film-modal-details"><dt>Жанр</dt><dd>'+esc(f.genre||'Не указан')+'</dd><dt>Режиссёр / язык</dt><dd>'+esc([f.director,f.language].filter(Boolean).join(' · ')||'Не указано')+'</dd><dt>Статус прав</dt><dd>'+esc(f.rightsLabel||f.rightsStatus||'Неизвестно')+'</dd><dt>Лицензия</dt><dd>'+esc(l.licenseType||f.license?.name||'Не установлена')+'</dd><dt>Телеэфир</dt><dd>'+esc(l.broadcastExplanation||f.broadcastRights?.notes||f.caveat||'Не подтверждён этой записью.')+'</dd><dt>Реклама</dt><dd>'+esc(l.advertisingExplanation||'Отдельно не подтверждена этой записью.')+'</dd><dt>Комментарий</dt><dd>'+esc(l.notes||f.license?.notes||f.caveat||'Проверь первоисточник и полные условия лицензии.')+'</dd></dl><div class="film-modal-links">'+link(f.watchUrl,'Страница фильма')+link(f.sourceUrl,'Источник')+link(l.licenseUrl,'Текст лицензии')+'<a href="licenses/#'+encodeURIComponent(f.licenseId||f.id)+'">Запись о правах</a></div></div>';
 d.showModal()
}
document.addEventListener('click',e=>{
 const rem=e.target.closest('[data-remove]');if(rem){entries.splice(Number(rem.dataset.remove),1);save();say('Пункт удалён.')}
 const mov=e.target.closest('[data-move]');if(mov){const i=Number(mov.dataset.move),j=i+Number(mov.dataset.dir);if(j>=0&&j<entries.length){[entries[i],entries[j]]=[entries[j],entries[i]];save()}}
 if(e.target.closest('#add-entry'))add();
 if(e.target.closest('#film-details'))filmDetails();
 if(e.target.closest('[data-close-planner-modal]'))e.target.closest('dialog')?.close();
 if(e.target.closest('#clear-schedule')){entries=[];save();say('Список очищен.')}
 if(e.target.closest('#download-json')){const blob=new Blob([JSON.stringify(exportObject(),null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='metro-new-schedule-'+($('#schedule-date').value||'draft')+'.json';a.click();URL.revokeObjectURL(url);say('JSON скачан.')}
 if(e.target.closest('#copy-json'))navigator.clipboard?.writeText(JSON.stringify(exportObject(),null,2)).then(()=>say('JSON скопирован.')).catch(()=>say('Не удалось скопировать: выдели текст в предпросмотре.'));
});
filmSearch.addEventListener('input',()=>fillFilms(filmSearch.value));
filmSelect.addEventListener('change',()=>{const f=selectedFilm();if(f)$('#duration').value=durationFromText(f.duration)});
$('#entry-type').addEventListener('change',e=>{$('#film-field').hidden=e.target.value!=='film';$('#custom-field').hidden=e.target.value!=='custom'});
$('#start-time').addEventListener('input',render);$('#schedule-date').addEventListener('input',()=>{try{localStorage.setItem(KEY,JSON.stringify({date:$('#schedule-date').value,startTime:$('#start-time').value,entries}))}catch{}render()});
$('#load-json').addEventListener('change',async e=>{const file=e.target.files?.[0];if(!file)return;try{const data=JSON.parse(await file.text());const imported=Array.isArray(data)?data:(data.items||[]);entries=imported.map((x,i)=>({id:x.id||'import-'+Date.now()+'-'+i,kind:x.kind||'custom',kindLabel:x.kindLabel||'Эфирный пункт',filmId:x.filmId||'',title:x.title||'Без названия',durationMinutes:Number(x.durationMinutes)||Math.max(1,Math.round(Number(x.durationSeconds||x.sceneDuration||180)/60)),durationLabel:x.durationLabel||'',watchUrl:x.watchUrl||'',licenseId:x.licenseId||'',rightsStatus:x.rightsStatus||'unknown',rightsLabel:x.rightsLabel||'Права: неизвестно',licenseType:x.licenseType||'Не установлена',licenseUrl:x.licenseUrl||'',sourceUrl:x.sourceUrl||'',advertisingBefore:Boolean(x.advertisingBefore)}));if(data.date)$('#schedule-date').value=data.date;if(data.startTime)$('#start-time').value=data.startTime;save();say('JSON загружен в редактор.')}catch{say('Не получилось прочитать этот JSON-файл.')}e.target.value=''});
async function init(){
 $('#schedule-date').value=new Date().toISOString().slice(0,10);
 try{const r=await fetch(new URL('data/movies.json',document.baseURI),{cache:'no-store'});if(!r.ok)throw Error('HTTP '+r.status);const d=await r.json();films=d.catalog||[];films.sort((a,b)=>String(a.title).localeCompare(String(b.title),'ru'));}catch{say('Не удалось загрузить каталог фильмов.')}
 try{const r=await fetch(new URL('data/license_details.json',document.baseURI),{cache:'no-store'});if(r.ok){const d=await r.json();for(const x of d.films||[])licenses.set(x.id,x)}}catch{}
 fillFilms();try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(saved){if(saved.date)$('#schedule-date').value=saved.date;if(saved.startTime)$('#start-time').value=saved.startTime;if(Array.isArray(saved.entries))entries=saved.entries}}catch{}render();
}
init();
