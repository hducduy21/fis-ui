import { useEffect } from 'react'

export interface PageMeta {
  title?: string
  description?: string
  /** Canonical path (e.g. `/`); resolved against the site origin baked into the static canonical link. */
  path?: string
  /** `noindex, nofollow` robots meta; canonical link is removed while mounted. */
  noindex?: boolean
  /** Sets `<html lang>` and `og:locale`. */
  lang?: 'vi' | 'en'
}

const OG_LOCALE: Record<'vi' | 'en', string> = { vi: 'vi_VN', en: 'en_US' }

type Restore = () => void

/** Origin from the static (build-injected) canonical link; falls back to the current origin. */
function siteOrigin(): string {
  const href = document.head
    .querySelector<HTMLLinkElement>('link[rel="canonical"]')
    ?.getAttribute('href')
  try {
    if (href) return new URL(href).origin
  } catch {
    /* placeholder or relative value (dev) */
  }
  return window.location.origin
}

function setMeta(attr: 'name' | 'property', key: string, content: string): Restore {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  const created = !el
  const prev = el?.getAttribute('content') ?? null
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
  return () => {
    if (created) el.remove()
    else if (prev !== null) el.setAttribute('content', prev)
  }
}

function setCanonical(href: string | null): Restore {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  const created = !el
  const prev = el?.getAttribute('href') ?? null
  if (href === null) {
    el?.remove()
    return () => {
      if (el && !el.isConnected) document.head.appendChild(el)
    }
  }
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
  return () => {
    if (created) el.remove()
    else if (prev !== null) el.setAttribute('href', prev)
  }
}

/** Apply per-page head tags; returns a function that restores the previous values (no stale tags). */
export function applyPageMeta(meta: PageMeta): Restore {
  const restores: Restore[] = []
  const { title, description, path, noindex, lang } = meta
  if (title !== undefined) {
    const prev = document.title
    document.title = title
    restores.push(() => {
      document.title = prev
    })
    restores.push(setMeta('property', 'og:title', title))
    restores.push(setMeta('name', 'twitter:title', title))
  }
  if (description !== undefined) {
    restores.push(setMeta('name', 'description', description))
    restores.push(setMeta('property', 'og:description', description))
    restores.push(setMeta('name', 'twitter:description', description))
  }
  if (path !== undefined && !noindex) {
    const url = `${siteOrigin()}${path}`
    restores.push(setCanonical(url))
    restores.push(setMeta('property', 'og:url', url))
  }
  if (noindex) {
    restores.push(setMeta('name', 'robots', 'noindex, nofollow'))
    restores.push(setCanonical(null))
  }
  if (lang) {
    const root = document.documentElement
    const prev = root.getAttribute('lang')
    root.setAttribute('lang', lang)
    restores.push(() => {
      if (prev === null) root.removeAttribute('lang')
      else root.setAttribute('lang', prev)
    })
    restores.push(setMeta('property', 'og:locale', OG_LOCALE[lang]))
  }
  return () => {
    for (const r of restores.reverse()) r()
  }
}

/** Per-page SEO meta; restored on unmount or when values change. */
export function usePageMeta({ title, description, path, noindex, lang }: PageMeta): void {
  useEffect(
    () => applyPageMeta({ title, description, path, noindex, lang }),
    [title, description, path, noindex, lang],
  )
}
