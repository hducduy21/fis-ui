import type { Lang } from '../data/copy'

export function BuildMock({ step, dark, lang }: { step: number; dark: boolean; lang: Lang }) {
  const labels =
    lang === 'vi'
      ? ['Phân tích yêu cầu', 'Dựng layout', 'Sinh nội dung', 'Triển khai']
      : ['Reading requirements', 'Drafting layout', 'Writing content', 'Deploying']
  const lines =
    lang === 'vi'
      ? ['→ Tiệm bánh Mai – website 5 trang', '→ Mục tiêu: nhận đặt bánh online', '→ Phong cách: ấm, tin cậy', '✓ Hoàn thành']
      : ["→ Mai's Bakery – 5-page site", '→ Goal: take cake orders online', '→ Style: warm, trustworthy', '✓ Done']

  const border = dark ? 'rgba(255,255,255,.08)' : 'var(--ink-200)'

  return (
    <div style={{
      borderRadius: 20, overflow: 'hidden',
      background: dark ? '#06091A' : '#fff',
      boxShadow: dark
        ? '0 30px 80px rgba(0,0,0,.5), inset 0 0 0 1px rgba(255,255,255,.08)'
        : '0 30px 80px rgba(11,17,47,.16), 0 8px 16px rgba(11,17,47,.06)',
      border: `1px solid ${border}`,
    }}>
      {/* Window chrome */}
      <div style={{
        height: 36, background: dark ? '#0F1426' : 'var(--ink-50)',
        borderBottom: `1px solid ${border}`,
        display: 'flex', alignItems: 'center', padding: '0 12px', gap: 6,
      }}>
        {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
          <span key={c} style={{ width: 11, height: 11, borderRadius: 6, background: c }} />
        ))}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
          <div className="orivo-mono" style={{
            fontSize: 12, padding: '4px 14px', borderRadius: 6,
            background: dark ? 'rgba(255,255,255,.04)' : '#fff',
            color: dark ? 'rgba(255,255,255,.55)' : 'var(--ink-500)',
            border: `1px solid ${border}`,
          }}>orivo.studio/build/mai-bakery</div>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{
        padding: '18px 22px',
        background: dark ? '#0B0F1F' : '#FAFBFE',
        borderBottom: `1px solid ${border}`,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 12.5, fontWeight: 600 }}>
          <span className="orivo-mono" style={{ color: dark ? '#5C82FF' : 'var(--blue-600)' }}>● {labels[step]}</span>
          <span style={{ color: dark ? 'rgba(255,255,255,.5)' : 'var(--ink-500)', fontFamily: 'var(--font-mono)' }}>
            {Math.round(((step + 1) / 4) * 100)}%
          </span>
        </div>
        <div style={{ height: 5, borderRadius: 3, background: dark ? 'rgba(255,255,255,.06)' : 'var(--ink-200)', overflow: 'hidden' }}>
          <div style={{
            height: '100%', width: `${((step + 1) / 4) * 100}%`,
            background: 'linear-gradient(90deg, #2E5CFF, #06B6D4)',
            transition: 'width .8s cubic-bezier(.2,.7,.3,1)', borderRadius: 3,
          }} />
        </div>
      </div>

      {/* Mock canvas */}
      <div style={{ padding: 24, background: dark ? '#06091A' : '#fff', minHeight: 340, display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16 }}>
        {/* Log panel */}
        <div style={{
          padding: 16, borderRadius: 10,
          background: dark ? '#0F1426' : '#0A0E1A',
          color: 'rgba(255,255,255,.85)', fontFamily: 'var(--font-mono)', fontSize: 11.5, lineHeight: 1.7,
        }}>
          {lines.slice(0, step + 1).map((l, i) => (
            <div key={i} style={{
              opacity: i === step ? 1 : 0.55,
              color: l.startsWith('✓') ? '#84CC16' : (i === step ? '#5C82FF' : 'rgba(255,255,255,.7)'),
              animation: i === step ? 'orivo-fade .4s ease' : 'none',
            }}>{l}</div>
          ))}
          {step < 3 && (
            <div style={{
              display: 'inline-block', width: 7, height: 13, background: '#5C82FF',
              animation: 'orivo-blink 1s steps(2) infinite', verticalAlign: '-2px', marginTop: 4,
            }} />
          )}
        </div>

        {/* Preview panel */}
        <div style={{
          borderRadius: 10, overflow: 'hidden',
          background: dark ? '#0F1426' : 'var(--ink-50)',
          border: `1px solid ${border}`,
          padding: 14,
          opacity: step >= 1 ? 1 : 0.4,
          transition: 'opacity .4s',
        }}>
          <div style={{ height: 6, width: 30, borderRadius: 3, background: 'var(--blue-600)', marginBottom: 10 }} />
          <div style={{ height: 8, borderRadius: 4, background: dark ? 'rgba(255,255,255,.18)' : 'var(--ink-300)', marginBottom: 6, width: '90%' }} />
          <div style={{ height: 8, borderRadius: 4, background: dark ? 'rgba(255,255,255,.14)' : 'var(--ink-200)', marginBottom: 14, width: '70%' }} />
          {step >= 2 && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 6, marginBottom: 8, animation: 'orivo-fade .5s ease' }}>
                <div style={{ height: 34, borderRadius: 6, background: 'linear-gradient(135deg, #DBE5FF, #B8CBFF)' }} />
                <div style={{ height: 34, borderRadius: 6, background: 'linear-gradient(135deg, #B8CBFF, #8AA8FF)' }} />
              </div>
              <div style={{ height: 5, borderRadius: 3, background: dark ? 'rgba(255,255,255,.10)' : 'var(--ink-200)', marginBottom: 4, width: '85%' }} />
              <div style={{ height: 5, borderRadius: 3, background: dark ? 'rgba(255,255,255,.10)' : 'var(--ink-200)', marginBottom: 4, width: '70%' }} />
              <div style={{ height: 5, borderRadius: 3, background: dark ? 'rgba(255,255,255,.10)' : 'var(--ink-200)', width: '90%' }} />
            </>
          )}
          {step >= 3 && (
            <div style={{
              marginTop: 12, display: 'inline-block',
              padding: '6px 12px', fontSize: 10, fontWeight: 600,
              background: 'var(--accent-lime)', color: '#1a3a00',
              borderRadius: 5, animation: 'orivo-fade .4s ease',
            }}>● LIVE</div>
          )}
        </div>
      </div>
    </div>
  )
}
