/**
 * sitemap.xml and robots.txt content (US-100). Node-importable (used by vite.config.ts).
 * Landing page only; Disallow prefixes come from the router's noindex list (US-98-FE-2).
 */
import { NOINDEX_PREFIXES } from '../seo/noindexRoutes'

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** Build date as YYYY-MM-DD (UTC). */
export function formatLastmod(date: Date): string {
  return date.toISOString().slice(0, 10)
}

/** `siteUrl` must already be normalized (no trailing slash). Exactly one `<url>`: the landing page. */
export function buildSitemapXml(siteUrl: string, lastmod: string): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    '  <url>',
    `    <loc>${escapeXml(`${siteUrl}/`)}</loc>`,
    `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
    '  </url>',
    '</urlset>',
    '',
  ].join('\n')
}

export function buildRobotsTxt(siteUrl: string): string {
  return [
    'User-agent: *',
    // Disallow first: first-match parsers (python urllib.robotparser) must see them before `Allow: /` (BUG-146).
    ...NOINDEX_PREFIXES.map((p) => `Disallow: ${p}`),
    'Allow: /',
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n')
}
