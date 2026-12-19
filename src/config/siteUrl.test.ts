import { describe, it, expect } from 'vitest'
import html from '../../index.html?raw'
import { DEFAULT_SITE_URL, injectSiteUrl, normalizeSiteUrl } from './siteUrl'

describe('normalizeSiteUrl', () => {
  it('defaults when undefined or empty, with a warning', () => {
    for (const v of [undefined, '', '   ']) {
      const r = normalizeSiteUrl(v)
      expect(r.url).toBe(DEFAULT_SITE_URL)
      expect(r.warning).toBeTruthy()
    }
  })
  it('keeps a valid origin without warning', () => {
    expect(normalizeSiteUrl('https://example.com')).toEqual({ url: 'https://example.com' })
  })
  it('strips trailing slashes', () => {
    expect(normalizeSiteUrl('https://example.com/').url).toBe('https://example.com')
    expect(normalizeSiteUrl('https://example.com///').url).toBe('https://example.com')
  })
  it('falls back on invalid or non-http values', () => {
    for (const v of ['not a url', 'ftp://example.com', 'javascript:alert(1)']) {
      const r = normalizeSiteUrl(v)
      expect(r.url).toBe(DEFAULT_SITE_URL)
      expect(r.warning).toBeTruthy()
    }
  })
})

describe('index.html template', () => {
  it('has no double slash after injection, even with a trailing-slash env', () => {
    const out = injectSiteUrl(html, normalizeSiteUrl('https://example.com/').url)
    expect(out).not.toContain('%SITE_URL%')
    expect(out).not.toMatch(/example\.com\/\//)
    expect(out).toContain('<link rel="canonical" href="https://example.com/" />')
    expect(out).toContain('https://example.com/og-image.png')
  })
  it('keeps title <= 60 and description <= 160 chars', () => {
    const title = /<title>(.*?)<\/title>/.exec(html)?.[1] ?? ''
    const desc = /<meta\s+name="description"\s+content="([^"]*)"/.exec(html)?.[1] ?? ''
    expect(title.length).toBeGreaterThan(0)
    expect(title.length).toBeLessThanOrEqual(60)
    expect(desc.length).toBeGreaterThan(0)
    expect(desc.length).toBeLessThanOrEqual(160)
  })
})
