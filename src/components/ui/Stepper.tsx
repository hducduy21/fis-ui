import { Fragment } from 'react'

/** Stage stepper (4 steps by default). `current` is the 0-based active step; earlier steps are done. */
export function Stepper({
  steps,
  current,
  label,
}: {
  steps: string[]
  current: number
  label: string
}) {
  return (
    <ol className="v2-steps" aria-label={label}>
      {steps.map((s, i) => {
        const state = i < current ? 'done' : i === current ? 'current' : 'todo'
        return (
          <Fragment key={s}>
            <li
              className={`v2-step-${state}`}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              <span className="v2-step-dot" aria-hidden="true">
                {state === 'done' ? '✓' : i + 1}
              </span>
              <span>{s}</span>
              {i < steps.length - 1 && (
                <span
                  className={`v2-step-line ${state === 'done' ? 'v2-step-line-done' : ''}`}
                  aria-hidden="true"
                />
              )}
            </li>
          </Fragment>
        )
      })}
    </ol>
  )
}
