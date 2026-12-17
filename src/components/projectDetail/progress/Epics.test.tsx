import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { ProgressEpic, ProgressTask } from '../../../api/types'
import { makeT } from '../../../data/i18n'
import { Epics } from './Epics'
import { SafeMarkdown } from './SafeMarkdown'

const t = makeT('en')
const epics: ProgressEpic[] = [
  {
    id: 'E1',
    title: 'Payments',
    status: 'IN_PROGRESS',
    summary: 'Pay online',
    content: '# Scope\n\n- QR payment',
  },
  { id: 'E2', title: 'Reports' },
]
const tasks: ProgressTask[] = [{ id: 'T-1', title: 'Pay by QR', status: 'TODO', epicId: 'E1' }]

afterEach(cleanup)

describe('Epics (US-63)', () => {
  it('lists epics and opens one with its Markdown and tasks, then returns', () => {
    const onOpenTask = vi.fn()
    render(<Epics epics={epics} tasks={tasks} onOpenTask={onOpenTask} t={t} />)
    const row = screen.getByRole('button', { name: /Payments/ })
    expect(row.textContent).toContain('In progress')
    expect(row.textContent).toContain('Pay online')
    fireEvent.click(row)
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Payments' }))
    expect(screen.getByRole('heading', { name: 'Scope' })).toBeTruthy()
    expect(within(screen.getAllByRole('list')[0]).getByText('QR payment')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Pay by QR/ }))
    expect(onOpenTask).toHaveBeenCalledWith(tasks[0])
    fireEvent.click(screen.getByRole('button', { name: t('progressView.backToEpics') }))
    expect(document.activeElement).toBe(screen.getByRole('button', { name: /Payments/ }))
  })

  it('shows the empty states', () => {
    const { rerender } = render(<Epics epics={[]} tasks={[]} onOpenTask={vi.fn()} t={t} />)
    expect(screen.getByText(t('progressView.noEpics'))).toBeTruthy()
    rerender(<Epics epics={epics} tasks={[]} onOpenTask={vi.fn()} t={t} />)
    fireEvent.click(screen.getByRole('button', { name: /Reports/ }))
    expect(screen.getByText(t('progressView.noContent'))).toBeTruthy()
    expect(screen.getByText(t('progressView.noEpicTasks'))).toBeTruthy()
  })
})

describe('SafeMarkdown', () => {
  it('drops raw HTML, unsafe links and images', () => {
    const { container } = render(
      <SafeMarkdown
        content={[
          '<script>alert(1)</script>',
          '<img src="x" onerror="alert(2)">',
          '[bad](javascript:alert(3))',
          '[data](data:text/html,x)',
          '![logo](https://example.com/a.png)',
          '[good](https://example.com)',
        ].join('\n\n')}
      />,
    )
    expect(container.querySelector('script, img, [onerror]')).toBeNull()
    expect(container.innerHTML).not.toContain('alert(')
    expect(screen.queryByRole('link', { name: 'bad' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'data' })).toBeNull()
    expect(screen.getByText('logo')).toBeTruthy()
    const good = screen.getByRole('link', { name: 'good' })
    expect(good.getAttribute('rel')).toBe('noopener noreferrer')
  })
})
