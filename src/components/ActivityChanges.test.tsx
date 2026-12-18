import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { makeT } from '../data/i18n'
import { ActivityChanges } from './ActivityChanges'

afterEach(cleanup)

describe('ActivityChanges', () => {
  it('shows translated stage and step values', () => {
    render(
      <ActivityChanges
        t={makeT('en')}
        changes={[
          { field: 'stage', oldValue: 'REQUIREMENTS', newValue: 'CONFIRM' },
          { field: 'step', oldValue: 'REQUIREMENT_ANALYSIS', newValue: 'CONFIRM_PRICE_ESTIMATING' },
        ]}
      />,
    )
    for (const text of ['Step:', 'Confirm', 'Requirement analysis', 'Estimating price']) {
      expect(screen.getByText(text)).toBeTruthy()
    }
  })

  it('BUG-139: struck-through old value uses the ink2 token (4.5:1 in light and dark)', () => {
    render(<ActivityChanges t={makeT('en')} changes={[{ field: 'step', oldValue: 'REQUIREMENT_ANALYSIS', newValue: 'CONFIRM_PRICE_ESTIMATING' }]} />)
    const old = screen.getByText('Requirement analysis')
    expect(old.style.color).toBe('var(--app-ink2)')
    expect(old.style.textDecoration).toBe('line-through')
  })
})
