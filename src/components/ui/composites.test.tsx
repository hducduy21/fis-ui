import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Dialog, EmptyState, InlineError, Popover, Segmented, SkeletonBlock, Stepper, Table, Tabs, V2Root } from '.'
import { LoadError } from '../LoadError'

afterEach(cleanup)

function TabsHarness() {
  const [v, setV] = useState('a')
  return (
    <Tabs
      label="Sections"
      value={v}
      onChange={setV}
      items={[
        { id: 'a', label: 'A' },
        { id: 'b', label: 'B' },
        { id: 'c', label: 'C' },
      ]}
    />
  )
}

describe('Tabs', () => {
  it('uses roving tabindex and arrow/Home/End keys', () => {
    render(<TabsHarness />)
    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeTruthy()
    const [a, b, c] = screen.getAllByRole('tab')
    expect(a.getAttribute('aria-selected')).toBe('true')
    expect(b.getAttribute('tabindex')).toBe('-1')
    fireEvent.keyDown(a, { key: 'ArrowRight' })
    expect(b.getAttribute('aria-selected')).toBe('true')
    expect(document.activeElement).toBe(b)
    fireEvent.keyDown(b, { key: 'End' })
    expect(document.activeElement).toBe(c)
    fireEvent.keyDown(c, { key: 'ArrowRight' })
    expect(document.activeElement).toBe(a)
    fireEvent.keyDown(a, { key: 'ArrowLeft' })
    expect(document.activeElement).toBe(c)
  })
})

describe('Segmented', () => {
  it('selects with arrow keys and exposes radio semantics', () => {
    const onChange = vi.fn()
    render(
      <Segmented
        label="View"
        value="x"
        onChange={onChange}
        items={[
          { id: 'x', label: 'X' },
          { id: 'y', label: 'Y' },
        ]}
      />,
    )
    const [x] = screen.getAllByRole('radio')
    expect(x.getAttribute('aria-checked')).toBe('true')
    fireEvent.keyDown(x, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledWith('y')
  })
})

describe('Stepper', () => {
  it('marks the current step and completed steps', () => {
    render(<Stepper label="Stage" steps={['One', 'Two', 'Three', 'Four']} current={1} />)
    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(4)
    expect(items[1].getAttribute('aria-current')).toBe('step')
    expect(items[0].className).toContain('v2-step-done')
    expect(items[3].className).toContain('v2-step-todo')
  })
})

describe('Popover', () => {
  function Harness({ onClose }: { onClose: () => void }) {
    return (
      <div>
        <span>outside</span>
        <Popover open label="Menu" onClose={onClose} trigger={(p) => <button {...p}>Open</button>}>
          <button>inside</button>
        </Popover>
      </div>
    )
  }
  it('closes on outside pointer-down and Escape, not on inside click', () => {
    const onClose = vi.fn()
    render(<Harness onClose={onClose} />)
    fireEvent.mouseDown(screen.getByText('inside'))
    expect(onClose).not.toHaveBeenCalled()
    fireEvent.mouseDown(screen.getByText('outside'))
    expect(onClose).toHaveBeenCalledTimes(1)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(2)
    expect(document.activeElement).toBe(screen.getByText('Open'))
  })
  it('renders nothing when closed', () => {
    render(
      <Popover
        open={false}
        label="Menu"
        onClose={() => {}}
        trigger={(p) => <button {...p}>Open</button>}
      >
        <p>content</p>
      </Popover>,
    )
    expect(screen.queryByText('content')).toBeNull()
    expect(screen.getByText('Open').getAttribute('aria-expanded')).toBe('false')
  })
})

describe('Dialog', () => {
  function Harness() {
    const [open, setOpen] = useState(false)
    return (
      <>
        <button onClick={() => setOpen(true)}>launch</button>
        <Dialog open={open} onClose={() => setOpen(false)} title="Confirm">
          <button>first</button>
          <button>last</button>
        </Dialog>
      </>
    )
  }
  it('moves focus in, traps Tab, closes on Escape and returns focus', () => {
    render(<Harness />)
    const launch = screen.getByText('launch')
    launch.focus()
    fireEvent.click(launch)
    const dlg = screen.getByRole('dialog', { name: 'Confirm' })
    expect(dlg.getAttribute('aria-modal')).toBe('true')
    const first = screen.getByText('first')
    const last = screen.getByText('last')
    expect(document.activeElement).toBe(first)
    last.focus()
    fireEvent.keyDown(last, { key: 'Tab' })
    expect(document.activeElement).toBe(first)
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true })
    expect(document.activeElement).toBe(last)
    fireEvent.keyDown(last, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(launch)
  })
})

describe('Table, EmptyState, Skeleton', () => {
  it('render semantics', () => {
    render(
      <>
        <Table>
          <thead>
            <tr>
              <th scope="col">Name</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Row</td>
            </tr>
          </tbody>
        </Table>
        <EmptyState title="Nothing" description="Yet" />
        <SkeletonBlock label="Loading" />
      </>,
    )
    expect(screen.getByRole('columnheader', { name: 'Name' })).toBeTruthy()
    expect(screen.getByText('Nothing')).toBeTruthy()
    expect(screen.getByRole('status', { name: 'Loading' })).toBeTruthy()
  })
})

describe('InlineError and LoadError (US-91)', () => {
  it('InlineError announces the message and retries', () => {
    const onRetry = vi.fn()
    render(<InlineError message="Boom" retryLabel="Retry" onRetry={onRetry} />)
    expect(screen.getByRole('alert').textContent).toContain('Boom')
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onRetry).toHaveBeenCalled()
  })
  it('LoadError uses the v2 look inside V2Root only', () => {
    const t = ((k: string) => k) as never
    const { container } = render(
      <V2Root>
        <LoadError t={t} message="x" onRetry={() => {}} />
      </V2Root>,
    )
    expect(container.querySelector('.v2-empty')).not.toBeNull()
    cleanup()
    const plain = render(<LoadError t={t} message="x" onRetry={() => {}} />)
    expect(plain.container.querySelector('.v2-empty')).toBeNull()
  })
  it('Dialog mirrors the dark theme of the V2Root', () => {
    render(
      <V2Root dark>
        <Dialog open onClose={() => {}} title="T">
          <button>ok</button>
        </Dialog>
      </V2Root>,
    )
    expect(document.querySelector('.v2-overlay.v2-dark')).not.toBeNull()
  })
})

describe('Dialog labelling (BUG-113)', () => {
  it('uses aria-labelledby pointing at the heading when labelledBy is given', () => {
    render(
      <Dialog open onClose={() => {}} title="Fallback" labelledBy="d-title">
        <h2 id="d-title">Real heading</h2>
      </Dialog>,
    )
    const dialog = screen.getByRole('dialog')
    expect(dialog.getAttribute('aria-labelledby')).toBe('d-title')
    expect(dialog.hasAttribute('aria-label')).toBe(false)
    expect(screen.getByRole('dialog', { name: 'Real heading' })).toBe(dialog)
    cleanup()
  })

  it('falls back to aria-label without labelledBy', () => {
    render(<Dialog open onClose={() => {}} title="Plain"><p>x</p></Dialog>)
    expect(screen.getByRole('dialog').getAttribute('aria-label')).toBe('Plain')
    cleanup()
  })
})
