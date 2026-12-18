import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import {
  Avatar,
  Button,
  Card,
  Checkbox,
  Input,
  Pill,
  ProgressBar,
  Select,
  Switch,
  Textarea,
  V2Root,
} from '.'

afterEach(cleanup)

describe('v2 atoms', () => {
  it('Button renders variants, defaults to type=button and supports disabled', () => {
    render(
      <>
        <Button>Go</Button>
        <Button variant="secondary" disabled>
          No
        </Button>
        <Button variant="solid">S</Button>
      </>,
    )
    const go = screen.getByRole('button', { name: 'Go' })
    expect(go.getAttribute('type')).toBe('button')
    expect(go.className).toContain('v2-btn-primary')
    const no = screen.getByRole<HTMLButtonElement>('button', { name: 'No' })
    expect(no.disabled).toBe(true)
    expect(no.className).toContain('v2-btn-secondary')
    expect(screen.getByRole('button', { name: 'S' }).className).toContain('v2-btn-solid')
  })

  it('Pill tones map to classes', () => {
    render(<Pill tone="green">OK</Pill>)
    expect(screen.getByText('OK').className).toContain('v2-pill-green')
  })

  it('Card pads on request', () => {
    render(<Card padded data-testid="c" />)
    expect(screen.getByTestId('c').className).toContain('v2-card-pad')
  })

  it('Input/Select/Textarea link label, error and hint; mark invalid', () => {
    render(
      <>
        <Input label="Name" error="Required" hint="Hint" />
        <Select label="Kind" disabled>
          <option>a</option>
        </Select>
        <Textarea label="Notes" />
      </>,
    )
    const name = screen.getByLabelText('Name')
    expect(name.getAttribute('aria-invalid')).toBe('true')
    const described = name.getAttribute('aria-describedby') ?? ''
    expect(described.split(' ')).toHaveLength(2)
    expect(screen.getByRole('alert').textContent).toBe('Required')
    expect((screen.getByLabelText('Kind') as HTMLSelectElement).disabled).toBe(true)
    expect(screen.getByLabelText('Notes').tagName).toBe('TEXTAREA')
    expect(screen.getByLabelText('Notes').getAttribute('aria-invalid')).toBeNull()
  })

  it('Checkbox and Switch expose roles and disabled', () => {
    render(
      <>
        <Checkbox label="Agree" defaultChecked />
        <Switch label="Email" disabled />
      </>,
    )
    expect((screen.getByRole('checkbox', { name: 'Agree' }) as HTMLInputElement).checked).toBe(true)
    const sw = screen.getByRole<HTMLInputElement>('switch', { name: 'Email' })
    expect(sw.disabled).toBe(true)
    expect(sw.className).toContain('v2-switch')
  })

  it('ProgressBar clamps the value', () => {
    render(<ProgressBar value={140} label="Progress" />)
    expect(
      screen.getByRole('progressbar', { name: 'Progress' }).getAttribute('aria-valuenow'),
    ).toBe('100')
  })

  it('Avatar shows initials or image', () => {
    render(<Avatar name="Nguyen Van An" />)
    expect(screen.getByRole('img', { name: 'Nguyen Van An' }).textContent).toBe('NA')
  })

  it('V2Root adds the scope class (and dark-ready class only on request)', () => {
    render(<V2Root data-testid="r" />)
    const root = screen.getByTestId('r')
    expect(root.classList.contains('v2')).toBe(true)
    expect(root.classList.contains('v2-dark')).toBe(false)
  })
})
