import type { LandingCopy } from './landingCopy'

/** Globe of lit dots, built once (latitude rings of longitude steps). */
function buildDots() {
  const dots: { t: string; o: string }[] = []
  for (let lat = -75; lat <= 75; lat += 15) {
    const n = Math.max(4, Math.round(18 * Math.cos((lat * Math.PI) / 180)))
    for (let k = 0; k < n; k++) {
      const lon = (360 / n) * k + (lat % 30 === 0 ? 0 : 180 / n)
      dots.push({
        t: `rotateY(${lon.toFixed(1)}deg) rotateX(${lat}deg) translateZ(250px)`,
        o: (0.45 + 0.55 * Math.cos((lat * Math.PI) / 180)).toFixed(2),
      })
    }
  }
  return dots
}

const DOTS = buildDots()

const ringStyle = (extra: React.CSSProperties = {}): React.CSSProperties => ({
  position: 'absolute',
  left: -250,
  top: -250,
  width: 500,
  height: 500,
  borderRadius: '50%',
  border: '1px solid rgba(92,130,255,.22)',
  ...extra,
})

/** Decorative 3D hero: dot globe around a tilted phone showing the project portal. Not interactive. */
export function HeroVisual({ c }: { c: LandingCopy }) {
  const p = c.phone
  const chip = (s: React.CSSProperties): React.CSSProperties => ({
    position: 'absolute',
    whiteSpace: 'nowrap',
    ...s,
  })
  return (
    <div role="img" aria-label={c.hero.visualAlt} className="hero-visual">
      <div
        className="p3"
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 0,
          height: 0,
          transform: 'rotateX(-16deg) rotateZ(10deg)',
        }}
      >
        <div className="p3 globe-in" style={{ position: 'absolute', left: 0, top: 0 }}>
          {DOTS.map((d, i) => (
            <div key={i} className="dot" style={{ transform: d.t, opacity: d.o }} />
          ))}
          <div
            style={ringStyle({
              border: '1px solid rgba(92,130,255,.35)',
              transform: 'rotateX(90deg)',
            })}
          />
          <div style={ringStyle()} />
          <div style={ringStyle({ transform: 'rotateY(60deg)' })} />
          <div style={ringStyle({ transform: 'rotateY(120deg)' })} />
        </div>
      </div>
      <div
        className="bob p3"
        style={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          width: 250,
          height: 510,
          margin: '-255px 0 0 -125px',
        }}
      >
        <div className="phone p3" style={{ position: 'absolute', inset: 0 }}>
          <div
            className="f"
            style={{
              inset: 0,
              borderRadius: 40,
              background: '#0b0f1c',
              padding: 10,
              transform: 'translateZ(8px)',
              boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,.14), 0 60px 120px rgba(0,0,0,.55)',
            }}
          >
            <div
              style={{
                height: '100%',
                borderRadius: 31,
                background: '#f9fafb',
                overflow: 'hidden',
                color: '#111827',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  height: 26,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <div style={{ width: 80, height: 18, borderRadius: 10, background: '#0b0f1c' }} />
              </div>
              <div
                style={{
                  padding: '8px 16px 0',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: '-0.02em' }}>
                  {p.title}
                </div>
                <div
                  style={{
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: '#dbe5ff',
                    color: '#0a4acc',
                    fontSize: 11,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  MN
                </div>
              </div>
              <div
                style={{
                  margin: '12px 14px 0',
                  padding: 14,
                  borderRadius: 16,
                  background: '#fff',
                  boxShadow: '0 1px 0 #e5e7eb, 0 8px 20px rgba(17,24,39,.06)',
                }}
              >
                <div
                  style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <div style={{ fontSize: 13, fontWeight: 700 }}>{p.project}</div>
                  <div
                    style={{
                      fontSize: 10,
                      fontWeight: 700,
                      padding: '3px 8px',
                      borderRadius: 999,
                      background: '#dbe5ff',
                      color: '#0a4acc',
                    }}
                  >
                    {p.stage}
                  </div>
                </div>
                <div style={{ marginTop: 10, height: 6, borderRadius: 3, background: '#e5e7eb' }}>
                  <div
                    style={{ width: '75%', height: 6, borderRadius: 3, background: '#0b5fff' }}
                  />
                </div>
                <div
                  style={{
                    marginTop: 6,
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: 10,
                    color: '#4b5563',
                  }}
                >
                  <span>{p.loop}</span>
                  <span style={{ fontWeight: 700, color: '#111827' }}>75%</span>
                </div>
                <div style={{ marginTop: 10, display: 'flex', gap: 4 }}>
                  {['#8b5cf6', '#f59e0b', '#0b5fff', '#e5e7eb'].map((col) => (
                    <div
                      key={col}
                      style={{ flex: '1 1 0', height: 4, borderRadius: 2, background: col }}
                    />
                  ))}
                </div>
              </div>
              <div
                style={{
                  margin: '10px 14px 0',
                  padding: '11px 12px',
                  borderRadius: 14,
                  background: '#fef3c7',
                  fontSize: 11,
                  color: '#78350f',
                }}
              >
                <div style={{ fontWeight: 700 }}>{p.cr}</div>
                <div style={{ marginTop: 2 }}>{p.crSub}</div>
              </div>
              {[
                [p.deposit, p.depositSub, p.paid, '#047857'],
                [p.balance, p.balanceSub, p.held, '#4b5563'],
              ].map(([a, b, s, col]) => (
                <div
                  key={a}
                  style={{
                    margin: '8px 14px 0',
                    padding: '11px 12px',
                    borderRadius: 14,
                    background: '#fff',
                    boxShadow: '0 1px 0 #e5e7eb',
                    fontSize: 11,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>{a}</div>
                    <div style={{ color: '#4b5563', marginTop: 2 }}>{b}</div>
                  </div>
                  <div style={{ fontWeight: 700, color: col }}>{s}</div>
                </div>
              ))}
              <div
                style={{
                  margin: 'auto 14px 16px',
                  height: 42,
                  borderRadius: 14,
                  background: 'linear-gradient(180deg,#2e5cff,#0b5fff)',
                  color: '#fff',
                  fontSize: 13,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {p.msg}
              </div>
            </div>
          </div>
          <div
            className="f"
            style={{
              inset: 0,
              borderRadius: 40,
              background: 'linear-gradient(140deg,#2e5cff,#062b73)',
              transform: 'rotateY(180deg) translateZ(8px)',
            }}
          />
          <div
            className="f"
            style={{
              top: 20,
              bottom: 20,
              left: 117,
              width: 16,
              borderRadius: 8,
              background: 'linear-gradient(180deg,#374151,#111827)',
              transform: 'rotateY(90deg) translateZ(125px)',
            }}
          />
          <div
            className="f"
            style={{
              top: 20,
              bottom: 20,
              left: 117,
              width: 16,
              borderRadius: 8,
              background: 'linear-gradient(180deg,#4b5563,#1f2937)',
              transform: 'rotateY(-90deg) translateZ(125px)',
            }}
          />
          <div
            className="f"
            style={{
              left: 20,
              right: 20,
              top: 247,
              height: 16,
              borderRadius: 8,
              background: '#4b5563',
              transform: 'rotateX(90deg) translateZ(255px)',
            }}
          />
          <div
            className="f"
            style={{
              left: 20,
              right: 20,
              top: 247,
              height: 16,
              borderRadius: 8,
              background: '#111827',
              transform: 'rotateX(-90deg) translateZ(255px)',
            }}
          />
          <div
            style={chip({
              left: -150,
              top: 70,
              transform: 'translateZ(110px)',
              padding: '12px 16px',
              borderRadius: 14,
              background: 'rgba(15,20,38,.82)',
              border: '1px solid rgba(255,255,255,.14)',
              backdropFilter: 'blur(8px)',
              boxShadow: '0 20px 40px rgba(0,0,0,.4)',
            })}
          >
            <div className="orivo-mono" style={{ fontSize: 11, color: '#84cc16' }}>
              {c.chipsFloat.loop}
            </div>
            <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 2 }}>
              {c.chipsFloat.loopSub}
            </div>
          </div>
          <div
            style={chip({
              right: -170,
              top: 200,
              transform: 'translateZ(160px)',
              padding: '14px 18px',
              borderRadius: 16,
              background: '#fff',
              color: '#111827',
              boxShadow: '0 24px 50px rgba(0,0,0,.45)',
            })}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                letterSpacing: '.06em',
                textTransform: 'uppercase',
                color: '#6b7280',
              }}
            >
              {c.chipsFloat.quote}
            </div>
            <div
              className="orivo-display"
              style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', marginTop: 2 }}
            >
              {c.chipsFloat.quoteVal}
            </div>
          </div>
          <div
            style={chip({
              left: -110,
              bottom: 60,
              transform: 'translateZ(70px)',
              padding: '12px 16px',
              borderRadius: 14,
              background: 'rgba(16,185,129,.16)',
              border: '1px solid rgba(16,185,129,.55)',
            })}
          >
            <div style={{ fontSize: 12, fontWeight: 700, color: '#6ee7b7' }}>
              {c.chipsFloat.deployed}
            </div>
            <div style={{ fontSize: 12, color: '#d1fae5', marginTop: 2 }}>
              {c.chipsFloat.deployedSub}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
