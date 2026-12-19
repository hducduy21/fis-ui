import { describe, expect, it } from 'vitest'
import { normalizeSiteUrl } from './siteUrl'
import { buildRobotsTxt, buildSitemapXml, escapeXml, formatLastmod } from './seoFiles'
import { NOINDEX_PREFIXES } from '../seo/noindexRoutes'

describe('sitemap.xml', () => {
  it('has a single landing url with lastmod', () => {
    const xml = buildSitemapXml('https://orivo.cloud', '2026-12-19')
    expect(xml.match(/<url>/g)).toHaveLength(1)
    expect(xml).toContain('<loc>https://orivo.cloud/</loc>')
    expect(xml).toContain('<lastmod>2026-12-19</lastmod>')
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true)
  })
  it('escapes XML special characters', () => {
    expect(escapeXml(`a&b<c>"d'`)).toBe('a&amp;b&lt;c&gt;&quot;d&apos;')
    expect(buildSitemapXml('https://x.test/?a=1&b=2', '2026-01-01')).toContain('?a=1&amp;b=2/')
  })
  it('uses normalized SITE_URL: trailing slash, unset, invalid', () => {
    const loc = (raw?: string) => buildSitemapXml(normalizeSiteUrl(raw).url, 'd')
    expect(loc('https://orivo.vn/')).toContain('<loc>https://orivo.vn/</loc>')
    expect(loc(undefined)).toContain('<loc>https://orivo.cloud/</loc>')
    expect(loc('not a url')).toContain('<loc>https://orivo.cloud/</loc>')
  })
  it('formats lastmod as YYYY-MM-DD', () => {
    expect(formatLastmod(new Date('2026-12-19T23:59:59Z'))).toBe('2026-12-19')
  })
})

describe('robots.txt', () => {
  const txt = buildRobotsTxt('https://orivo.cloud')
  it('allows public and disallows every app/auth prefix', () => {
    expect(txt).toContain('Allow: /')
    for (const p of NOINDEX_PREFIXES) expect(txt).toContain(`Disallow: ${p}`)
  })
  it('emits every Disallow line before Allow: / (BUG-146)', () => {
    const lines = txt.split('\n')
    const allowAt = lines.indexOf('Allow: /')
    expect(allowAt).toBeGreaterThan(-1)
    for (const p of NOINDEX_PREFIXES) {
      expect(lines.indexOf(`Disallow: ${p}`)).toBeGreaterThan(-1)
      expect(lines.indexOf(`Disallow: ${p}`)).toBeLessThan(allowAt)
    }
  })
  it('ends with the Sitemap line', () => {
    expect(txt.trimEnd().split('\n').at(-1)).toBe('Sitemap: https://orivo.cloud/sitemap.xml')
  })
})
