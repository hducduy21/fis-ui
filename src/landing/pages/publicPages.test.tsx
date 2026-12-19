import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { ReactElement } from 'react'
import { AboutPage } from './AboutPage'
import { CareersPage } from './CareersPage'
import { TeamPage } from './TeamPage'
import { TEAM } from './teamData'
import { sortedTimeline } from './aboutData'
import { LandingFooter } from '../LandingFooter'
import { COMPANY_PAGES, PUBLIC_PATH } from './publicRoutes'

afterEach(cleanup)
const setLang = vi.fn()
const renderPage = (ui: ReactElement) => render(<MemoryRouter>{ui}</MemoryRouter>)

describe('LandingFooter', () => {
  it('has Company and Legal groups, links to every page and no contact', () => {
    renderPage(<LandingFooter lang="en" />)
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    for (const id of COMPANY_PAGES) expect(hrefs).toContain(PUBLIC_PATH[id])
    expect(screen.queryByText(/contact|liên hệ/i)).toBeNull()
    expect(screen.queryByText('Legal')).toBeNull()
  })
  it('uses Vietnamese labels', () => {
    renderPage(<LandingFooter lang="vi" />)
    expect(screen.getByRole('heading', { name: 'Công ty' })).toBeTruthy()
    expect(screen.queryByText(/liên hệ/i)).toBeNull()
  })
})

describe('AboutPage', () => {
  it('renders the single 2027 entry', () => {
    renderPage(<AboutPage lang="vi" setLang={setLang} />)
    expect(screen.getByText('2027')).toBeTruthy()
    expect(screen.getByText('Chúng tôi bắt đầu tại đây')).toBeTruthy()
  })
  it('sorts entries ascending and renders new ones from data', () => {
    const e = (year: string) => ({ year, title: { vi: `v${year}`, en: `e${year}` } })
    expect(sortedTimeline([e('2029'), e('2027'), e('2028')]).map((x) => x.year)).toEqual([
      '2027',
      '2028',
      '2029',
    ])
    renderPage(<AboutPage lang="en" setLang={setLang} entries={[e('2028'), e('2027')]} />)
    const list = screen.getByRole('list', { name: 'About' })
    expect(
      within(list)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual(['2027e2027', '2028e2028'])
  })
})

describe('CareersPage', () => {
  it('shows empty state and no form/contact', () => {
    renderPage(<CareersPage lang="en" setLang={setLang} />)
    expect(screen.getByText('No open positions yet')).toBeTruthy()
    expect(document.querySelector('form, input[type=file]')).toBeNull()
  })
})

describe('TeamPage', () => {
  it('shows 11 members in order with avatar path and initials fallback', () => {
    expect(TEAM).toHaveLength(11)
    renderPage(<TeamPage lang="en" setLang={setLang} />)
    const names = within(document.querySelector('.tm-grid') as HTMLElement)
      .getAllByRole('heading', { level: 2 })
      .map((h) => h.textContent)
    expect(names).toEqual([
      'Sam',
      'Priya',
      'Lukas',
      'Aiko',
      'Viktor',
      'Amara',
      'Minh',
      'Diego',
      'Linh',
      'Oliver',
      'Chloé',
    ])
    expect(screen.getByText(/AI agent/)).toBeTruthy()
    const img = screen.getByAltText('Chloé, Scribe') as HTMLImageElement
    expect(img.getAttribute('src')).toBe('/team/chloe.png')
    expect(screen.getAllByText('S').length).toBeGreaterThan(0)
    fireEvent.error(img)
    expect(screen.queryByAltText('Chloé, Scribe')).toBeNull()
  })
  it('drops initials once the image loads', () => {
    renderPage(<TeamPage lang="en" setLang={setLang} />)
    fireEvent.load(screen.getByAltText('Sam, Scrum Master / Orchestrator'))
    expect(screen.queryByText('S', { selector: '.tm-initial' })).toBeNull()
  })
})
