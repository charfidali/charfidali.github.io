import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const en = new URL('/', site).href;
  const de = new URL('/de/', site).href;
  const alt = `<xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="de" href="${de}"/>`;
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
  <url><loc>${en}</loc>${alt}</url>
  <url><loc>${de}</loc>${alt}</url>
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
