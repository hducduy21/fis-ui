const v2Css = Object.values(
  import.meta.glob('./v2.css', { query: '?raw', import: 'default', eager: true }),
)[0] as string
import { describe, expect, it } from 'vitest'

/** Every rule of v2.css must be scoped under .v2 (admin and the old-look login must not change). */
describe('v2.css scope', () => {
  const css = v2Css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/@theme(?:\s+inline)?\s*\{[\s\S]*?\n\}/, '')
    .replace(/@keyframes[^{]+\{(?:[^{}]*\{[^}]*\})*[^}]*\}/g, '')
    .replace(/@media[^{]+\{([\s\S]*?\n)\}/g, '$1')

  it('has no unscoped selector', () => {
    const selectors = [...css.matchAll(/([^{}]+)\{[^{}]*\}/g)].map((m) => m[1].trim())
    expect(selectors.length).toBeGreaterThan(20)
    const bad = selectors
      .flatMap((s) => s.split(/,(?![^(]*\))/))
      .map((s) => s.trim())
      .filter((s) => !s.startsWith('.v2'))
    expect(bad).toEqual([])
  })

  it('declares the design tokens inside .v2 only', () => {
    expect(css).toMatch(/\.v2 \{[^}]*--v2-surface:\s*#fff/)
    expect(css).toMatch(/\.v2\.v2-dark \{[^}]*--v2-surface/)
    expect(css).not.toMatch(/:root/)
  })
})
