import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { Lang } from '../data/copy'
import { LandingPage } from './LandingPage'
import { LANDING_COPY } from './landingCopy'

afterEach(cleanup)

const PRIMARY: Record<Lang, RegExp> = {
  vi: /thuê đội ngũ ai phát triển phần mềm/i,
  en: /hire an ai software development team/i,
}

const SECONDARY: Record<Lang, string[]> = {
  vi: ['thuê dev ai', 'xây dựng ứng dụng web bằng ai'],
  en: ['ai developers for hire', 'build web apps with ai'],
}

function renderLanding(lang: Lang) {
  return render(
    <MemoryRouter>
      <LandingPage lang={lang} setLang={vi.fn()} onOpenApp={vi.fn()} />
    </MemoryRouter>,
  )
}

describe.each(['vi', 'en'] as const)('landing SEO structure (%s)', (lang) => {
  it('has exactly one H1 carrying the primary keyword', () => {
    const { container } = renderLanding(lang)
    const h1s = container.querySelectorAll('h1')
    expect(h1s).toHaveLength(1)
    expect(h1s[0].textContent ?? '').toMatch(PRIMARY[lang])
  })

  it('never skips a heading level', () => {
    const { container } = renderLanding(lang)
    const levels = Array.from(container.querySelectorAll('h1,h2,h3,h4,h5,h6')).map((h) =>
      Number(h.tagName[1]),
    )
    expect(levels[0]).toBe(1)
    for (let i = 1; i < levels.length; i++) {
      expect(levels[i] - levels[i - 1]).toBeLessThanOrEqual(1)
    }
  })

  it('gives every <img> a non-empty alt (or an explicit decorative alt="")', () => {
    const { container } = renderLanding(lang)
    for (const img of Array.from(container.querySelectorAll('img'))) {
      expect(img.hasAttribute('alt')).toBe(true)
    }
    const meaningful = Array.from(container.querySelectorAll('img')).filter(
      (img) => !img.closest('[aria-hidden="true"]') && img.getAttribute('alt') !== '',
    )
    for (const img of meaningful) expect(img.getAttribute('alt')?.trim()).toBeTruthy()
  })

  it('describes role="img" visuals and has no empty links', () => {
    const { container } = renderLanding(lang)
    for (const el of Array.from(container.querySelectorAll('[role="img"]'))) {
      expect(el.getAttribute('aria-label')?.trim()).toBeTruthy()
    }
    for (const a of Array.from(container.querySelectorAll('a'))) {
      const name = a.getAttribute('aria-label') ?? a.textContent ?? ''
      expect(name.trim()).not.toBe('')
    }
  })

  it('repeats the primary keyword at most 3 times per section of copy', () => {
    const c = LANDING_COPY[lang]
    const text = [c.hero.sub, c.process.title, c.portal.title, c.products.title, c.pricing.title]
      .join(' ')
      .toLowerCase()
    const matches = text.match(new RegExp(PRIMARY[lang].source, 'gi'))
    expect((matches ?? []).length).toBeLessThanOrEqual(3)
  })

  it('contains each approved secondary keyword literally (BUG-147)', () => {
    const { container } = renderLanding(lang)
    const text = (container.textContent ?? '').toLowerCase()
    for (const kw of SECONDARY[lang]) expect(text).toContain(kw)
  })
})
