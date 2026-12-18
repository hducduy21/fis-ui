import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'
import { makeT } from '../data/i18n'
import { FeaturePicker } from './FeaturePicker'

const t = makeT('en')

function Harness() {
  const [value, setValue] = useState<string[]>([])
  return <FeaturePicker value={value} onChange={setValue} t={t} inputId="f" />
}

afterEach(cleanup)

describe('FeaturePicker (BUG-126)', () => {
  it('exposes the chip selection with aria-pressed', () => {
    render(<Harness />)
    const chip = screen.getAllByRole('button').find((b) => b.hasAttribute('aria-pressed'))
    expect(chip).toBeTruthy()
    expect(chip?.getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(chip as HTMLElement)
    expect(chip?.getAttribute('aria-pressed')).toBe('true')
  })
})
