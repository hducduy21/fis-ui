import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { makeT } from '../data/i18n'
import { EntitySummary } from './EntitySummary'

const t = makeT('en')

describe('EntitySummary', () => {
  afterEach(cleanup)

  it('shows the position', () => {
    render(<EntitySummary project={{ entityName: 'Acme', entityUserPosition: 'Director' }} t={t} />)
    expect(screen.getByText('Director')).toBeTruthy()
  })

  it('shows a dash for projects without a position', () => {
    render(<EntitySummary project={{ entityName: 'Acme', entityUserPosition: null }} t={t} />)
    expect(screen.getByText('—')).toBeTruthy()
  })

  it('hides the position for an individual', () => {
    render(<EntitySummary project={{ entityName: 'An', entityType: 'individual', entityUserPosition: 'x' }} t={t} />)
    expect(screen.queryByText(t('newp_extra.entityPositionLabel'))).toBeNull()
  })
})
