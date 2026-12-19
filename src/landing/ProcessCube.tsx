import { useRef, useState } from 'react'
import { OrivoMark } from '../components/shared'
import type { LandingCopy } from './landingCopy'

const OFF = -25
const COLORS = ['#8b5cf6', '#f59e0b', '#2e5cff', '#10b981']
const COLORS2 = ['#4c1d95', '#92400e', '#062b73', '#065f46']
const FACES = [
  'translateZ(150px)',
  'rotateY(90deg) translateZ(150px)',
  'rotateY(180deg) translateZ(150px)',
  'rotateY(270deg) translateZ(150px)',
]

const navBtn: React.CSSProperties = {
  width: 44,
  height: 44,
  borderRadius: '50%',
  border: '1px solid rgba(255,255,255,.18)',
  background: 'rgba(255,255,255,.06)',
  color: '#fff',
  fontSize: 20,
  cursor: 'pointer',
}

/** Four-faced cube, one stage per face. Drag sideways, use the arrows or the numbered buttons. */
export function ProcessCube({ c }: { c: LandingCopy['process'] }) {
  const [rot, setRot] = useState(OFF)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; r: number } | null>(null)
  const k = Math.round((OFF - rot) / 90)
  const active = ((k % 4) + 4) % 4

  const goTo = (i: number) => () => {
    let d = (((i - active) % 4) + 4) % 4
    if (d === 3) d = -1
    setDragging(false)
    setRot(OFF - 90 * (k + d))
  }

  return (
    <div
      style={{
        flex: '1 1 460px',
        minWidth: 0,
        minHeight: 560,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 28,
      }}
    >
      <div
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, r: rot }
          e.currentTarget.setPointerCapture?.(e.pointerId)
          setDragging(true)
        }}
        onPointerMove={(e) => {
          if (drag.current) setRot(drag.current.r + (e.clientX - drag.current.x) * 0.6)
        }}
        onPointerUp={() => {
          if (!drag.current) return
          drag.current = null
          setDragging(false)
          setRot(OFF - 90 * Math.round((OFF - rot) / 90))
        }}
        onPointerCancel={() => {
          drag.current = null
          setDragging(false)
        }}
        style={{
          position: 'relative',
          width: '100%',
          height: 420,
          perspective: 1300,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: dragging ? 'grabbing' : 'grab',
          touchAction: 'pan-y',
          userSelect: 'none',
        }}
      >
        <div
          className="p3"
          role="img"
          aria-label={`${c.title} ${c.stages.map((s) => s.t).join(', ')}`}
          style={{
            position: 'relative',
            width: 300,
            height: 300,
            transform: `rotateX(-16deg) rotateY(${rot.toFixed(1)}deg)`,
            transition: dragging ? 'none' : 'transform .6s cubic-bezier(.2,.8,.2,1)',
          }}
        >
          {c.stages.map((s, i) => (
            <div
              key={s.t}
              className="f"
              style={{
                inset: 0,
                borderRadius: 12,
                padding: 32,
                transform: FACES[i],
                background: `linear-gradient(145deg, ${COLORS[i]}, ${COLORS2[i]})`,
                border: '1px solid rgba(255,255,255,.25)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,.35)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                color: '#fff',
              }}
            >
              <div className="orivo-mono" style={{ fontSize: 13, opacity: 0.85 }}>
                {c.face} 0{i + 1}
              </div>
              <div>
                <div
                  className="orivo-display"
                  style={{
                    fontSize: 120,
                    lineHeight: 0.8,
                    fontWeight: 800,
                    letterSpacing: '-0.06em',
                    textShadow: '0 12px 30px rgba(0,0,0,.3)',
                  }}
                >
                  {i + 1}
                </div>
                <div
                  className="orivo-display"
                  style={{ marginTop: 12, fontSize: 32, fontWeight: 800, letterSpacing: '-0.03em' }}
                >
                  {s.t}
                </div>
              </div>
            </div>
          ))}
          <div
            className="f"
            style={{
              inset: 0,
              borderRadius: 12,
              background: 'linear-gradient(145deg,#1f2937,#0a0e1a)',
              border: '1px solid rgba(255,255,255,.18)',
              transform: 'rotateX(90deg) translateZ(150px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <OrivoMark size={72} />
          </div>
          <div
            className="f"
            style={{
              inset: 0,
              borderRadius: 12,
              background: '#05070f',
              transform: 'rotateX(-90deg) translateZ(150px)',
            }}
          />
        </div>
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: 10,
            left: '50%',
            width: 320,
            height: 44,
            marginLeft: -160,
            borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(11,95,255,.45), transparent)',
          }}
        />
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <button type="button" onClick={goTo((active + 3) % 4)} aria-label={c.prev} style={navBtn}>
          ‹
        </button>
        {c.stages.map((s, i) => (
          <button
            key={s.t}
            type="button"
            onClick={goTo(i)}
            aria-label={`${c.view} ${i + 1}: ${s.t}`}
            aria-pressed={i === active}
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              border: `2px solid ${i === active ? '#fff' : COLORS[i]}`,
              background: i === active ? COLORS[i] : 'rgba(255,255,255,.06)',
              color: i === active && i === 1 ? '#0a0e1a' : '#fff',
              fontWeight: 800,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            {i + 1}
          </button>
        ))}
        <button type="button" onClick={goTo((active + 1) % 4)} aria-label={c.next} style={navBtn}>
          ›
        </button>
      </div>
      <div style={{ fontSize: 13, color: '#9ca3af' }}>{c.drag}</div>
    </div>
  )
}
