import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { PAGE_SIZE } from '../lib/pagination';

export const GET: APIRoute = async ({ site }) => {
  const base = site ?? new URL('https://sunny-jia-hui.github.io');
  const posts = (await getCollection('posts', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf(),
  );
  const tags = [...new Set(posts.flatMap((p) => p.data.tags))];
  const latest = posts[0]?.data.date.toISOString().slice(0, 10);

  const urls: { loc: string; lastmod?: string }[] = [
    { loc: new URL('/', base).href, lastmod: latest },
    { loc: new URL('/archive/', base).href },
    { loc: new URL('/search/', base).href },
    ...Array.from({ length: Math.max(0, Math.ceil(posts.length / PAGE_SIZE) - 1) }, (_, i) => ({
      loc: new URL(`/page/${i + 2}/`, base).href,
    })),
    { loc: new URL('/about/', base).href },
    { loc: new URL('/subscribe/', base).href },
    ...posts.map((p) => ({
      loc: new URL(`/posts/${p.id}/`, base).href,
      lastmod: p.data.date.toISOString().slice(0, 10),
    })),
    ...tags.map((t) => ({ loc: new URL(`/tags/${t}/`, base).href })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`,
  )
  .join('\n')}
</urlset>`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
