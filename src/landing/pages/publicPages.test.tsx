import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import type { ReactElement } from 'react'
import { AboutSection } from './AboutSection'
import { CareersSection } from './CareersSection'
import { TeamSection } from './TeamSection'
import { CompanyPage } from './CompanyPage'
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

describe('AboutSection', () => {
  it('renders the single 2027 entry', () => {
    renderPage(<AboutSection lang="vi" />)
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
    renderPage(<AboutSection lang="en" entries={[e('2028'), e('2027')]} />)
    const list = screen.getByRole('list', { name: 'About' })
    expect(
      within(list)
        .getAllByRole('listitem')
        .map((li) => li.textContent),
    ).toEqual(['2027e2027', '2028e2028'])
  })
})

describe('CareersSection', () => {
  it('shows empty state and no form/contact', () => {
    renderPage(<CareersSection lang="en" />)
    expect(screen.getByText('No open positions yet')).toBeTruthy()
    expect(document.querySelector('form, input[type=file]')).toBeNull()
  })
})

describe('TeamSection', () => {
  it('shows 12 members in order with avatar path and initials fallback', () => {
    expect(TEAM).toHaveLength(12)
    renderPage(<TeamSection lang="en" />)
    const names = within(document.querySelector('.tm-grid') as HTMLElement)
      .getAllByRole('heading', { level: 3 })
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
      'Mai',
    ])
    expect(screen.getByText(/AI agent/)).toBeTruthy()
    const img = screen.getByAltText('Chloé, Scribe') as HTMLImageElement
    expect(img.getAttribute('src')).toBe('/team/chloe.png')
    expect(screen.getAllByText('S').length).toBeGreaterThan(0)
    fireEvent.error(img)
    expect(screen.queryByAltText('Chloé, Scribe')).toBeNull()
  })
  it('drops initials once the image loads', () => {
    renderPage(<TeamSection lang="en" />)
    fireEvent.load(screen.getByAltText('Sam, Scrum Master / Orchestrator'))
    expect(screen.queryByText('S', { selector: '.tm-initial' })).toBeNull()
  })
})

describe('CompanyPage', () => {
  it('renders About, Team, Careers in order with anchors', () => {
    renderPage(<CompanyPage lang="en" setLang={setLang} />)
    const ids = Array.from(document.querySelectorAll('section.pg-anchor')).map((n) => n.id)
    expect(ids).toEqual(['about', 'team', 'careers'])
  })
  it('footer links point to the company anchors', () => {
    renderPage(<LandingFooter lang="en" />)
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual(expect.arrayContaining(['/company#about', '/company#team', '/company#careers']))
  })
})
