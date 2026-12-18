import { describe, expect, it } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { CustomerRail } from '../../app/shell/CustomerRail'
import { makeT } from '../../data/i18n'
import { Switch } from './Toggles'

const raw = (g: Record<string, unknown>) => Object.values(g)[0] as string
const v2Css = raw(import.meta.glob('./v2.css', { query: '?raw', import: 'default', eager: true }))
const indexCss = raw(import.meta.glob('../../index.css', { query: '?raw', import: 'default', eager: true }))
const tsx = import.meta.glob('../../**/*.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>

describe('UI v2 bug fixes (BUG-099..105)', () => {
  it('BUG-100: the compact variant is max-width 820px and no source uses max-[820px] (width < 820px)', () => {
    expect(indexCss).toMatch(/@custom-variant compact \(@media \(max-width: 820px\)\)/)
    const offenders = Object.entries(tsx)
      .filter(([f]) => !f.endsWith('.test.tsx') && /max-\[820px\]:/.test(tsx[f]))
      .map(([f]) => f)
    expect(offenders).toEqual([])
  })

  it('BUG-099: the table wrapper is positioned so sr-only cells cannot widen the page', () => {
    expect(v2Css).toMatch(/\.v2 \.v2-table-wrap \{[^}]*position: relative/)
  })

  it('BUG-103: the switch input is a 44x44 target and out-specifies the checkbox size rule', () => {
    expect(v2Css).toMatch(/\.v2 \.v2-check input\.v2-switch \{[^}]*width: 44px;[^}]*height: 44px/)
    render(<Switch label="x" aria-label="sw" onChange={() => {}} checked={false} />)
    expect(screen.getByRole('switch').className).toContain('v2-switch')
    cleanup()
  })

  it('BUG-104: the button colour reset sits in the base layer and text-v2-blueink exists', () => {
    expect(v2Css).toMatch(/@layer base \{\s*\.v2 :is\(button, input, select, textarea\) \{[^}]*color: inherit/)
    expect(v2Css).toContain('--color-v2-blueink: var(--v2-blueink)')
  })

  it('BUG-104: the active rail item uses the blueink colour only, inactive ones ink2', () => {
    render(
      <MemoryRouter initialEntries={['/app/payments']}>
        <CustomerRail t={makeT('vi')} unread={0} userName="A" avatarSrc={null} onNewProject={() => {}} onSignOut={() => {}} />
      </MemoryRouter>,
    )
    const on = screen.getByRole('link', { name: /Thanh toán/ })
    expect(on.className).toContain('text-v2-blueink')
    expect(on.className).not.toContain('text-v2-ink2')
    const off = screen.getByRole('link', { name: /Tổng quan/ })
    expect(off.className).toContain('text-v2-ink2')
    cleanup()
  })

  it('BUG-105: project name and code cells wrap long unbroken text', () => {
    const src = tsx['../../app/screens/ProjectsList.tsx']
    expect(src.match(/wrap-anywhere/g)?.length).toBeGreaterThanOrEqual(2)
  })

  it('BUG-106: below 480px the stepper stacks the dot above the label instead of clipping', () => {
    expect(v2Css).toMatch(/@media \(max-width: 480px\) \{[^@]*\.v2 \.v2-steps > li,[^}]*flex: 1 1 0;[^}]*flex-direction: column/)
    expect(v2Css).toMatch(/@media \(max-width: 480px\) \{[^@]*\.v2 \.v2-steps \{[^}]*overflow-x: visible/)
  })

  it('BUG-129: the checkbox input is itself a 44x44 target and the stepper line can shrink (BUG-140)', () => {
    expect(v2Css).toMatch(/\.v2 \.v2-check input:not\(\.v2-switch\) \{[^}]*width: 44px;[^}]*height: 44px/)
    expect(v2Css).toMatch(/\.v2 \.v2-step-line \{[^}]*min-width: 8px/)
  })
})
