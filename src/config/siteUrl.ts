/**
 * Public site origin (US-98). Build-time `SITE_URL`, shared by the index.html
 * transform and the sitemap/robots generator (US-100). Node-importable: no DOM/Vite imports.
 */
export const DEFAULT_SITE_URL = 'https://orivo.cloud'

export interface SiteUrlResult {
  url: string
  /** Set when the value was empty/invalid and the default was used. */
  warning?: string
}

/** Strip trailing slashes; only http/https accepted; empty/invalid -> default + warning (never throws). */
export function normalizeSiteUrl(raw: string | undefined | null): SiteUrlResult {
  const value = raw?.trim() ?? ''
  if (value === '') return { url: DEFAULT_SITE_URL, warning: `SITE_URL is empty; using ${DEFAULT_SITE_URL}.` }
  try {
    const parsed = new URL(value)
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') throw new Error('protocol')
    const path = parsed.pathname.replace(/\/+$/, '')
    return { url: `${parsed.origin}${path}` }
  } catch {
    return { url: DEFAULT_SITE_URL, warning: `SITE_URL "${value}" is not a valid http(s) URL; using ${DEFAULT_SITE_URL}.` }
  }
}

export const SITE_URL_PLACEHOLDER = '%SITE_URL%'

/** Replace every `%SITE_URL%` placeholder in an HTML string. */
export function injectSiteUrl(html: string, siteUrl: string): string {
  return html.split(SITE_URL_PLACEHOLDER).join(siteUrl)
}
