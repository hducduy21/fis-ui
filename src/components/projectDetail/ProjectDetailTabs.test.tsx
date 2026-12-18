import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { makeT } from '../../data/i18n'
import { ProjectDetailTabs } from './ProjectDetailTabs'

const t = makeT('en')
const panels = {
  info: <p>info panel</p>,
  contract: <p>contract panel</p>,
  progress: <p>progress panel</p>,
  'change-requests': <p>cr panel</p>,
}

afterEach(cleanup)

describe('ProjectDetailTabs v2 (US-79)', () => {
  it('renders a tablist with counts on contract and change requests', () => {
    render(
      <ProjectDetailTabs
        v2
        active="info"
        onSelect={vi.fn()}
        t={t}
        panels={panels}
        counts={{ contract: 3, 'change-requests': 2 }}
      />,
    )
    expect(screen.getByRole('tablist').className).toContain('v2-tabs')
    expect(screen.getAllByRole('tab').map((tab) => tab.textContent)).toEqual([
      'Info',
      'Contract3',
      'Progress',
      'Change requests2',
    ])
    expect(screen.getByRole('tab', { selected: true }).getAttribute('tabindex')).toBe('0')
  })

  it('moves with the arrow keys, Home and End', () => {
    const onSelect = vi.fn()
    render(<ProjectDetailTabs v2 active="info" onSelect={onSelect} t={t} panels={panels} />)
    const tabs = screen.getAllByRole('tab')
    fireEvent.keyDown(tabs[0], { key: 'ArrowRight' })
    expect(onSelect).toHaveBeenLastCalledWith('contract')
    fireEvent.keyDown(tabs[0], { key: 'ArrowLeft' })
    expect(onSelect).toHaveBeenLastCalledWith('change-requests')
    fireEvent.keyDown(tabs[0], { key: 'End' })
    expect(onSelect).toHaveBeenLastCalledWith('change-requests')
    fireEvent.keyDown(tabs[0], { key: 'Home' })
    expect(onSelect).toHaveBeenLastCalledWith('info')
  })

  it('mounts a panel on its first visit and only hides it afterwards', () => {
    const { rerender } = render(
      <ProjectDetailTabs v2 active="info" onSelect={vi.fn()} t={t} panels={panels} />,
    )
    expect(screen.queryByText('progress panel')).toBeNull()
    rerender(<ProjectDetailTabs v2 active="progress" onSelect={vi.fn()} t={t} panels={panels} />)
    expect(screen.getByText('progress panel')).toBeTruthy()
    expect(screen.getByText('info panel').parentElement?.hasAttribute('hidden')).toBe(true)
  })
})
