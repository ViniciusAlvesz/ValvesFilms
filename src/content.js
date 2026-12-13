/**
 * Camada de conteúdo.
 * Hoje: lê /content/site.json (estático).
 * Amanhã: troque CONTENT_URL por um endpoint do CMS (ex.: WordPress REST
 * /wp-json/vitutai/v1/site) que devolva o MESMO formato — o resto do site
 * não precisa mudar. Se o CMS devolver outro formato, normalize em `adapt()`.
 */
const CONTENT_URL = './content/site.json';

export async function loadContent() {
  const res = await fetch(CONTENT_URL, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Falha ao carregar conteúdo (${res.status})`);
  return adapt(await res.json());
}

function adapt(data) {
  const byId = Object.fromEntries(data.projects.map((p) => [p.id, p]));
  return {
    ...data,
    byId,
    featuredProjects: data.featured.projects.map((id) => byId[id]).filter(Boolean),
    categoryLabel: (id) => data.categories.find((c) => c.id === id)?.label ?? id,
  };
}
