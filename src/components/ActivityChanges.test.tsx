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
})
