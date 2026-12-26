export async function loadData() {
  const url = new URL('data/movies.json', document.baseURI);
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error('Film catalog request failed: ' + response.status);
  return response.json();
}
