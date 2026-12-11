import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { AxiosError, type AxiosResponse } from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { adminApi } from '../api/admin'
import { makeT } from '../data/i18n'
import { ProjectSpecList } from './ProjectSpecList'

vi.mock('../api/admin', () => ({ adminApi: { updateProject: vi.fn() } }))

const t = makeT('en')
const entries = [
  { name: 'Đăng nhập', description: 'Dòng 1\n  Dòng 2\n', acceptance: null },
  { name: 'Search', description: null, acceptance: 'Fast' },
]

function show(list: object[] = entries, editable = true) {
  const onSaved = vi.fn()
  render(
    <ProjectSpecList
      kind="featureSpecs"
      projectId="p1"
      entries={list}
      t={t}
      editable={editable}
      onSaved={onSaved}
    />,
  )
  return onSaved
}
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))
const entry = (n: number) => within(screen.getByRole('group', { name: `Feature ${n}` }))
const type = (n: number, label: RegExp, value: string) =>
  fireEvent.change(entry(n).getByLabelText(label), { target: { value } })

describe('ProjectSpecList', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    vi.mocked(adminApi.updateProject).mockResolvedValue({ success: true, message: '', data: null })
  })
  afterEach(cleanup)

  it('is read-only for the customer', () => {
    show(entries, false)
    expect(screen.getByText('Đăng nhập')).toBeTruthy()
    expect(screen.getByText(/Dòng 1/).textContent).toBe('Dòng 1\n  Dòng 2\n')
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('shows the empty state', () => {
    show([], false)
    expect(screen.getByText(t('specs.featureSpecs.empty'))).toBeTruthy()
  })

  it('adds, edits and removes, sending the whole list in order', async () => {
    const onSaved = show()
    click('Edit: Feature specifications')
    click('+ Add feature')
    type(3, /^Name/, ' Export ')
    type(2, /^Description/, 'a\nb')
    fireEvent.click(entry(1).getByRole('button', { name: 'Remove: Feature 1' }))
    click('Save: Feature specifications')
    await waitFor(() => expect(onSaved).toHaveBeenCalled())
    expect(adminApi.updateProject).toHaveBeenCalledWith('p1', {
      featureSpecs: [
        { name: 'Search', description: 'a\nb', acceptance: 'Fast' },
        { name: 'Export', description: null, acceptance: null },
      ],
    })
  })

  it('sends an empty list when everything is removed', async () => {
    show([entries[1]])
    click('Edit: Feature specifications')
    click('Remove: Feature 1')
    click('Save: Feature specifications')
    await waitFor(() =>
      expect(adminApi.updateProject).toHaveBeenCalledWith('p1', { featureSpecs: [] }),
    )
  })

  it('does not call the API when nothing changed', () => {
    show()
    click('Edit: Feature specifications')
    click('Save: Feature specifications')
    expect(adminApi.updateProject).not.toHaveBeenCalled()
    expect(screen.queryByRole('group')).toBeNull()
  })

  it('blocks a blank name and over-long values', () => {
    show()
    click('Edit: Feature specifications')
    type(1, /^Name/, '  ')
    type(2, /^Name/, 'a'.repeat(256))
    type(2, /^Description/, 'a'.repeat(5001))
    click('Save: Feature specifications')
    expect(entry(1).getByText(t('specs.required'))).toBeTruthy()
    expect(entry(2).getByText(t('specs.tooLong', { n: 255 }))).toBeTruthy()
    expect(entry(2).getByText(t('specs.tooLong', { n: 5000 }))).toBeTruthy()
    expect(adminApi.updateProject).not.toHaveBeenCalled()
  })

  it('stops adding at 50 entries', () => {
    show(Array.from({ length: 50 }, (_, i) => ({ name: `f${i}` })))
    click('Edit: Feature specifications')
    expect(
      (screen.getByRole('button', { name: '+ Add feature' }) as HTMLButtonElement).disabled,
    ).toBe(true)
  })

  it('maps server field errors and keeps the draft', async () => {
    vi.mocked(adminApi.updateProject).mockRejectedValue(
      new AxiosError('bad', '400', undefined, undefined, {
        status: 400,
        data: {
          success: false,
          message: 'Invalid specs',
          data: { fieldErrors: { 'featureSpecs[1].name': 'must not be blank' } },
        },
      } as AxiosResponse),
    )
    const onSaved = show()
    click('Edit: Feature specifications')
    type(2, /^Name/, 'Changed')
    click('Save: Feature specifications')
    expect(await screen.findByText('Invalid specs')).toBeTruthy()
    expect(entry(2).getByText('must not be blank')).toBeTruthy()
    expect((entry(2).getByLabelText(/^Name/) as HTMLInputElement).value).toBe('Changed')
    expect(onSaved).not.toHaveBeenCalled()
  })

  it('moves focus to a neighbouring entry or the add button after Remove', () => {
    show()
    click('Edit: Feature specifications')
    click('Remove: Feature 2')
    expect(document.activeElement).toBe(entry(1).getByLabelText(/^Name/))
    click('Remove: Feature 1')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: '+ Add feature' }))
  })

  it('returns focus to Edit after Save', async () => {
    show()
    click('Edit: Feature specifications')
    type(1, /^Name/, 'Changed')
    click('Save: Feature specifications')
    await waitFor(() =>
      expect(document.activeElement).toBe(
        screen.getByRole('button', { name: 'Edit: Feature specifications' }),
      ),
    )
  })

  it('renders non-functional fields', () => {
    render(
      <ProjectSpecList
        kind="nonFunctional"
        projectId="p1"
        t={t}
        entries={[{ item: 'Speed', requirement: '< 3s', testMethod: 'Lighthouse' }]}
      />,
    )
    expect(screen.getByText('Speed')).toBeTruthy()
    expect(screen.getByText('Lighthouse')).toBeTruthy()
  })
})
