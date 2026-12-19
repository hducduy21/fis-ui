import { describe, expect, it } from 'vitest'
import indexHtml from '../../index.html?raw'
import { injectSiteUrl, normalizeSiteUrl } from './siteUrl'

interface LdNode {
  '@type': string
  url: string
  logo?: string
  name: string
}

function jsonLd(siteUrl: string): { '@graph': LdNode[] } {
  const html = injectSiteUrl(indexHtml, siteUrl)
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)
  expect(match).not.toBeNull()
  return JSON.parse(match![1])
}

describe('landing JSON-LD (index.html)', () => {
  it('parses as JSON with Organization and WebSite', () => {
    const graph = jsonLd('https://orivo.cloud')['@graph']
    expect(graph.map((n) => n['@type']).sort()).toEqual(['Organization', 'WebSite'])
    expect(graph.every((n) => n.name === 'Orivo')).toBe(true)
  })
  it('uses absolute URLs from SITE_URL, no placeholder left', () => {
    const data = jsonLd(normalizeSiteUrl('https://orivo.vn/').url)
    const text = JSON.stringify(data)
    expect(text).not.toContain('%SITE_URL%')
    const org = data['@graph'].find((n) => n['@type'] === 'Organization')!
    expect(org.url).toBe('https://orivo.vn/')
    expect(org.logo).toBe('https://orivo.vn/logo/orivo-app-icon-512.png')
    for (const n of data['@graph']) expect(() => new URL(n.url)).not.toThrow()
  })
  it('contains no invented data', () => {
    const text = JSON.stringify(jsonLd('https://orivo.cloud'))
    expect(text).not.toMatch(/aggregateRating|address|telephone|review/i)
  })
})
