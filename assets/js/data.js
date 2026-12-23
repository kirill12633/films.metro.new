export const FALLBACK = {
  catalog: [
    { id:"1", title:"Северный ветер", year:2025, genre:"Драма", poster:"https://via.placeholder.com/300x450/1a1a1a/ffffff?text=Северный+ветер" },
    { id:"2", title:"Обратный отсчёт", year:2025, genre:"Триллер", poster:"https://via.placeholder.com/300x450/1a1a1a/ffffff?text=Обратный+отсчёт" },
    { id:"3", title:"Тихие улицы", year:2024, genre:"Детектив", poster:"https://via.placeholder.com/300x450/1a1a1a/ffffff?text=Тихие+улицы" }
  ],
  premieres: [
    { id:"4", title:"Новый горизонт", date:"2025-06-01", poster:"https://via.placeholder.com/300x450/1a1a1a/ffffff?text=Новый+горизонт" }
  ],
  schedule: [
    { time:"08:00", title:"Утренний эфир" },
    { time:"12:00", title:"Новости" },
    { time:"18:00", title:"Вечерний показ" }
  ]
};

export async function loadData() {
  try {
    const res = await fetch('/data/movies.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('fetch failed');
    return await res.json();
  } catch (e) {
    console.warn('Fallback data:', e);
    return FALLBACK;
  }
}
