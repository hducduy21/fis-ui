import { useRef, type PointerEvent } from 'react'
import type { TFn } from '../data/i18n'

const WIDTH = 600
const HEIGHT = 200

type Props = {
  t: TFn
  disabled: boolean
  empty: boolean
  /** PNG data URL after each stroke; null after Clear. A tap without movement is not a signature. */
  onChange: (signature: string | null) => void
}

/** Canvas for a signature drawn with mouse, touchpad, pen or finger. */
export function SignaturePad({ t, disabled, empty, onChange }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stroke = useRef<{ pointerId: number; x: number; y: number; moved: boolean } | null>(null)

  /** Position in canvas pixels; the element is scaled to the available width. */
  function point(e: PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    return {
      x: (e.clientX - rect.left) * (rect.width ? WIDTH / rect.width : 1),
      y: (e.clientY - rect.top) * (rect.height ? HEIGHT / rect.height : 1),
    }
  }

  function start(e: PointerEvent<HTMLCanvasElement>) {
    if (disabled || stroke.current || e.button !== 0) return
    e.preventDefault()
    e.currentTarget.setPointerCapture?.(e.pointerId)
    stroke.current = { pointerId: e.pointerId, ...point(e), moved: false }
  }

  /** Draws a segment to the pointer position; false when there is nothing new to draw. */
  function drawTo(e: PointerEvent<HTMLCanvasElement>): boolean {
    const last = stroke.current
    if (!last || last.pointerId !== e.pointerId) return false
    const next = point(e)
    if (next.x === last.x && next.y === last.y) return false
    const ctx = e.currentTarget.getContext('2d')
    if (!ctx) return false
    // Black ink on a transparent image, as it is printed on the contract.
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 3
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(last.x, last.y)
    ctx.lineTo(next.x, next.y)
    ctx.stroke()
    stroke.current = { ...last, ...next, moved: true }
    return true
  }

  function move(e: PointerEvent<HTMLCanvasElement>) {
    if (disabled) return
    drawTo(e)
  }

  function end(e: PointerEvent<HTMLCanvasElement>) {
    const last = stroke.current
    if (!last || last.pointerId !== e.pointerId) return
    // Automated or coalesced input can release away from the last move: that segment still counts.
    if (!disabled) drawTo(e)
    const moved = stroke.current?.moved ?? false
    stroke.current = null
    if (moved) onChange(e.currentTarget.toDataURL('image/png'))
  }

  function clear() {
    stroke.current = null
    canvas.current?.getContext('2d')?.clearRect(0, 0, WIDTH, HEIGHT)
    onChange(null)
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <div
        className={`relative w-full overflow-hidden rounded-xl border-[1.5px] border-dashed border-(--v2-line2,var(--app-border)) bg-white ${disabled ? 'opacity-60' : ''}`}
      >
        <canvas
          ref={canvas}
          width={WIDTH}
          height={HEIGHT}
          role="img"
          aria-label={t('contractView.sign.canvas')}
          aria-disabled={disabled}
          className={`block h-auto w-full touch-none ${disabled ? 'cursor-not-allowed' : 'cursor-crosshair'}`}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
        />
        {empty && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-(--v2-ink3,var(--app-ink2))"
          >
            {t('sign.canvasHint')}
          </span>
        )}
      </div>
      <button
        type="button"
        onClick={clear}
        disabled={disabled || empty}
        className="min-h-11 cursor-pointer border-0 bg-transparent p-0 text-[13px] font-semibold text-(--v2-bluetext,var(--blue-600)) hover:underline disabled:cursor-not-allowed disabled:no-underline disabled:opacity-60"
      >
        {t('contractView.sign.clear')}
      </button>
    </div>
  )
}
