import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import type { ProjectSummaryResponse } from '../../api/types'
import type { ActionItem } from '../../data/dashboardActions'
import { makeT } from '../../data/i18n'
import { ActionList } from './ActionList'
import { DashboardHeader } from './DashboardHeader'
import { FeaturedProject } from './FeaturedProject'

const t = makeT('vi')

afterEach(cleanup)

const project = {
  id: 'p1',
  name: 'Shop',
  type: 'WEBSITE',
  step: 'BUILD',
  status: 'ACTIVE',
  progress: 75,
  price: 1000000,
  paid: 0,
  currency: 'VND',
  dueDate: '2027-01-01',
} as unknown as ProjectSummaryResponse

describe('FeaturedProject', () => {
  it('shows progress, the 4-step stepper and opens the project; no loop text or handover date', () => {
    render(
      <MemoryRouter>
        <FeaturedProject t={t} project={project} />
      </MemoryRouter>,
    )
    expect(screen.getByText('75%')).toBeTruthy()
    expect(screen.getAllByRole('listitem')).toHaveLength(4)
    expect(screen.getByRole('listitem', { current: 'step' }).textContent).toContain('Phát triển')
    expect(screen.getByRole('link', { name: t('common.openProject') }).getAttribute('href')).toBe(
      '/app/projects/p1',
    )
    expect(screen.queryByText(/vòng lặp/i)).toBeNull()
    expect(screen.queryByText(/bàn giao dự kiến|dự kiến/i)).toBeNull()
  })
})

describe('ActionList', () => {
  const items: ActionItem[] = [
    {
      id: 's',
      kind: 'sign',
      projectId: 'p1',
      projectName: 'Shop',
      to: '/app/projects/p1/contract',
      source: null,
    },
  ]

  it('renders nothing without items', () => {
    const { container } = render(
      <MemoryRouter>
        <ActionList t={t} items={[]} />
      </MemoryRouter>,
    )
    expect(container.firstChild).toBeNull()
  })

  it('links each item to its target', () => {
    render(
      <MemoryRouter>
        <ActionList t={t} items={items} />
      </MemoryRouter>,
    )
    expect(screen.getByText('Ký hợp đồng Shop')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Ký hợp đồng' }).getAttribute('href')).toBe(
      '/app/projects/p1/contract',
    )
  })
})

describe('DashboardHeader', () => {
  it('greets by time of day and only counts from loaded data', () => {
    render(
      <MemoryRouter>
        <DashboardHeader
          t={t}
          name="Ann"
          actionCount={2}
          activeCount={1}
          totalCount={3}
          now={new Date(2026, 11, 18, 9)}
        />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Chào buổi sáng, Ann.' })).toBeTruthy()
    expect(screen.getByText(/Có 2 việc đang chờ bạn/)).toBeTruthy()
    expect(screen.getByRole('link', { name: /Dự án mới/ }).getAttribute('href')).toBe(
      '/app/projects/new',
    )
  })
})
