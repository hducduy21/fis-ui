import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ActionDialog } from './ActionDialog'

describe('ActionDialog keyboard handling (BUG-087)', () => {
  afterEach(cleanup)

  function setup() {
    const onDismiss = vi.fn()
    render(
      <>
        <button type="button">outside</button>
        <ActionDialog title="Reject" onDismiss={onDismiss}>
          <textarea aria-label="reason" />
          <button type="button">cancel</button>
          <button type="button">confirm</button>
        </ActionDialog>
      </>,
    )
    const get = (name: string) => screen.getByRole('button', { name })
    return { onDismiss, reason: screen.getByRole('textbox'), confirm: get('confirm'), get }
  }

  it('wraps Tab and Shift+Tab inside the dialog', () => {
    const { reason, confirm, get } = setup()
    expect(document.activeElement).toBe(reason)
    fireEvent.keyDown(reason, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(confirm)
    fireEvent.keyDown(confirm, { key: 'Tab' })
    expect(document.activeElement).toBe(reason)

    get('outside').focus()
    fireEvent.keyDown(document.activeElement!, { key: 'Tab' })
    expect(document.activeElement).toBe(reason)
  })

  it('dismisses on Escape even when focus is on the page body', () => {
    const { onDismiss, reason } = setup()
    reason.blur()
    fireEvent.keyDown(document.body, { key: 'Escape' })
    expect(onDismiss).toHaveBeenCalledTimes(1)
  })
})
