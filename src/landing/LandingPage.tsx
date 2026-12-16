import { useState, useEffect, type JSX } from 'react'
import { FIS_COPY, type Lang } from '../data/copy'
import { Pill, Button, Avatar, TechLogo, Ico, LangSwitch, StagePipeline } from '../components/shared'
import { BuildMock } from './BuildMock'
import { makeT, type AppLang } from '../data/i18n'
import { STAGES } from '../data/mock'
import founderImg from '../assets/founder.png'

// Team section is temporarily hidden (flip to show it again).
const SHOW_TEAM_SECTION: boolean = false

export function LandingPage({ lang, setLang, dark, onOpenApp }: { lang: Lang; setLang: (l: AppLang) => void; dark: boolean; onOpenApp: () => void }) {
  const t = FIS_COPY[lang]
  const v = t.v2
  const ink = dark ? '#fff' : 'var(--ink-900)'
  const ink2 = dark ? 'rgba(255,255,255,.7)' : 'var(--ink-600)'
  const surface = dark ? 'var(--ink-950)' : '#fff'
  const surface2 = dark ? '#0F1426' : 'var(--ink-50)'
  const border = dark ? 'rgba(255,255,255,.10)' : 'var(--ink-200)'

  const appT = makeT(lang as AppLang)
  const [step, setStep] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setStep((s) => (s + 1) % 4), 2400)
    return () => clearInterval(id)
  }, [])

  return (
    <div style={{ background: surface, fontFamily: 'var(--font-sans)', color: ink, lineHeight: 1.5 }}>
      {/* NAV */}
      <nav className="lp-nav" style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '18px 56px', borderBottom: `1px solid ${border}`,
        background: dark ? 'rgba(10,14,26,.85)' : 'rgba(255,255,255,.85)',
        backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 10, gap: 12,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <img src="/logo/fis-icon-blue.png" alt="FIS" width={30} height={30} style={{ display: 'block', objectFit: 'contain' }} />
          <span style={{ fontWeight: 700, fontSize: 18, letterSpacing: '-0.02em', color: ink }}>FIS</span>
          <Pill style={{ marginLeft: 8, fontSize: 11, padding: '3px 8px' }}>{t.badgeShort}</Pill>
        </div>
        <div className="lp-nav-links" style={{ alignItems: 'center', gap: 28, fontSize: 14, fontWeight: 500, color: ink2 }}>
          <a href="#process" style={{ color: 'inherit', textDecoration: 'none' }}>{t.nav.process}</a>
          <a href="#pricing" style={{ color: 'inherit', textDecoration: 'none' }}>{t.nav.pricing}</a>
          <a href="#team" style={{ color: 'inherit', textDecoration: 'none' }}>{t.nav.team}</a>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <LangSwitch lang={lang as AppLang} setLang={setLang} dark={dark} />
          <Button kind="ghost" size="sm" dark={dark} onClick={onOpenApp}>{t.nav.signin}</Button>
          <Button kind="primary" size="sm" onClick={onOpenApp}>{t.nav.cta}</Button>
        </div>
      </nav>

      {/* HERO */}
      <section className="lp-section" style={{
        padding: '80px 56px 100px',
        background: dark ? 'var(--ink-950)' : 'linear-gradient(180deg, #FCFCFE 0%, #fff 100%)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: -100, right: -100, width: 500, height: 500, borderRadius: 250, background: 'radial-gradient(circle, rgba(11,95,255,.10), transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ maxWidth: 1280, margin: '0 auto', position: 'relative' }}>
        <div className="lp-hero">
          <div>
            <Pill dark={dark} dot style={{ marginBottom: 24 }}>{v.eyebrow}</Pill>
            <h1 className="fis-display lp-h1" style={{ fontSize: 78, fontWeight: 700, lineHeight: 0.98, color: ink, margin: '0 0 24px', letterSpacing: '-0.045em' }}>
              {v.h1a} <span style={{ color: 'var(--blue-600)' }}>{v.h1b}</span>
              <br />{v.h1c}
            </h1>
            <p style={{ fontSize: 19, lineHeight: 1.55, color: ink2, maxWidth: 520, margin: '0 0 32px' }}>{v.sub}</p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 28 }}>
              <Button kind="primary" size="lg" onClick={onOpenApp} icon={<Ico.arrow />}>{v.cta1}</Button>
              <Button kind="secondary" size="lg" dark={dark}>{v.cta2}</Button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ display: 'flex' }}>
                {[200, 260, 160].map((h, i) => (
                  <div key={i} style={{ marginLeft: i ? -10 : 0, border: `2px solid ${surface}`, borderRadius: '50%' }}>
                    <Avatar name={['Jane Doe', 'Tan Le', 'Mai N'][i]} size={36} hue={h} />
                  </div>
                ))}
              </div>
              <div>
                <div style={{ display: 'flex', gap: 2, color: 'var(--accent-amber)', fontSize: 14 }}>
                  {[0, 1, 2, 3, 4].map((i) => <Ico.star key={i} />)}
                </div>
                <div style={{ fontSize: 13, color: ink2, marginTop: 2 }}>
                  {lang === 'vi' ? '4.9/5 từ 18 khách hàng pilot' : '4.9/5 from 18 pilot customers'}
                </div>
              </div>
            </div>
          </div>
          <div className="lp-hero-mock">
            <BuildMock step={step} dark={dark} lang={lang} />
          </div>
        </div>
        </div>
      </section>

      {/* WHY */}
      <section className="lp-section" style={{ padding: '80px 64px', background: surface2 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ maxWidth: 680, marginBottom: 48 }}>
            <Pill dark={dark} style={{ marginBottom: 14 }}>Why FIS</Pill>
            <h2 className="fis-display lp-h2" style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.05, color: ink, margin: '0 0 12px', letterSpacing: '-0.035em' }}>{t.why.title}</h2>
            <p style={{ fontSize: 17, color: ink2, margin: 0 }}>{t.why.sub}</p>
          </div>
          <div className="lp-3col" style={{ gap: 1, background: border, borderRadius: 18, overflow: 'hidden', border: `1px solid ${border}` }}>
            {t.why.items.map((it, i) => {
              const icons = [<Ico.bolt />, <Ico.spark />, <Ico.shield />]
              return (
                <div key={i} style={{ padding: 36, background: dark ? '#0B0F1F' : '#fff' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--blue-50)', color: 'var(--blue-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>
                      {icons[i]}
                    </div>
                    <span className="fis-mono" style={{ fontSize: 12, color: ink2, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      {String(i + 1).padStart(2, '0')} · {it.tag}
                    </span>
                  </div>
                  <h3 className="fis-display" style={{ fontSize: 22, fontWeight: 700, color: ink, margin: '0 0 10px', letterSpacing: '-0.02em' }}>{it.t}</h3>
                  <p style={{ fontSize: 14.5, color: ink2, margin: 0, lineHeight: 1.55 }}>{it.d}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* PLATFORMS */}
      <section className="lp-section" style={{ padding: '80px 64px', background: surface }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48, maxWidth: 680, marginInline: 'auto' }}>
            <Pill dark={dark} style={{ marginBottom: 14 }}>{lang === 'vi' ? 'Chúng tôi xây gì' : 'What we build'}</Pill>
            <h2 className="fis-display lp-h2" style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.05, color: ink, margin: '0 0 12px', letterSpacing: '-0.035em' }}>{t.platforms.title}</h2>
            <p style={{ fontSize: 17, color: ink2, margin: 0 }}>{t.platforms.sub}</p>
          </div>
          <div className="lp-3col" style={{ gap: 16 }}>
            {t.platforms.items.map((item, i) => {
              const platformIcons: Record<string, JSX.Element> = {
                globe: <Ico.globe />, mobile: <Ico.mobile />, cog: <Ico.cog />,
                grid: <Ico.grid />, bag: <Ico.bag />, bolt: <Ico.bolt />,
              }
              const accentColors = ['var(--blue-600)', '#7C3AED', '#0891B2', '#059669', '#DC2626', '#D97706']
              const accent = accentColors[i]
              return (
                <div key={i} style={{
                  padding: '28px 28px', borderRadius: 18,
                  background: dark ? '#0F1426' : '#fff',
                  border: `1px solid ${border}`,
                  boxShadow: dark ? 'none' : '0 1px 4px rgba(11,17,47,.05)',
                  transition: 'transform .15s, box-shadow .15s',
                }}>
                  <div style={{
                    width: 42, height: 42, borderRadius: 12, marginBottom: 18,
                    background: `color-mix(in oklab, ${accent} 12%, transparent)`,
                    color: accent,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
                    border: `1px solid color-mix(in oklab, ${accent} 20%, transparent)`,
                  }}>
                    {platformIcons[item.icon]}
                  </div>
                  <h3 className="fis-display" style={{ fontSize: 18, fontWeight: 700, color: ink, margin: '0 0 8px', letterSpacing: '-0.02em' }}>{item.t}</h3>
                  <p style={{ fontSize: 14, color: ink2, margin: 0, lineHeight: 1.6 }}>{item.d}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* AUDIENCE */}
      <section className="lp-section" style={{ padding: '80px 64px', background: surface2 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ maxWidth: 680, marginBottom: 48 }}>
            <Pill dark={dark} style={{ marginBottom: 14 }}>{lang === 'vi' ? 'Dành cho ai' : 'Who we serve'}</Pill>
            <h2 className="fis-display lp-h2" style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.05, color: ink, margin: '0 0 12px', letterSpacing: '-0.035em' }}>{t.audience.title}</h2>
            <p style={{ fontSize: 17, color: ink2, margin: 0 }}>{t.audience.sub}</p>
          </div>
          <div className="lp-4col" style={{ gap: 14 }}>
            {t.audience.items.map((item, i) => {
              const audienceIcons: Record<string, JSX.Element> = {
                user: <Ico.user />, bag: <Ico.bag />, building: <Ico.building />, users: <Ico.users />,
              }
              const scales = [
                { label: lang === 'vi' ? 'Cá nhân' : 'Solo', color: '#7C3AED' },
                { label: lang === 'vi' ? 'Cửa hàng' : 'Shop', color: '#0891B2' },
                { label: lang === 'vi' ? 'SME' : 'SME', color: '#059669' },
                { label: lang === 'vi' ? 'Enterprise' : 'Enterprise', color: 'var(--blue-600)' },
              ]
              const s = scales[i]
              return (
                <div key={i} style={{
                  padding: '28px 24px', borderRadius: 18,
                  background: dark ? '#0B0F1F' : '#fff',
                  border: `1px solid ${border}`,
                  position: 'relative', overflow: 'hidden',
                }}>
                  <div style={{
                    position: 'absolute', top: 0, left: 0, right: 0, height: 3,
                    background: s.color, borderRadius: '18px 18px 0 0',
                  }} />
                  <div style={{
                    width: 42, height: 42, borderRadius: 12, marginBottom: 16,
                    background: `color-mix(in oklab, ${s.color} 10%, transparent)`,
                    color: s.color,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
                  }}>
                    {audienceIcons[item.icon]}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                    <h3 className="fis-display" style={{ fontSize: 17, fontWeight: 700, color: ink, margin: 0, letterSpacing: '-0.02em' }}>{item.t}</h3>
                  </div>
                  <p style={{ fontSize: 13.5, color: ink2, margin: 0, lineHeight: 1.6 }}>{item.d}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* PROCESS */}
      <section id="process" className="lp-section" style={{ padding: '100px 64px', background: surface }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56 }}>
            <Pill dark={dark} style={{ marginBottom: 14 }}>Process</Pill>
            <h2 className="fis-display lp-h2" style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.05, color: ink, margin: '0 0 12px', letterSpacing: '-0.035em' }}>{t.process.title}</h2>
            <p style={{ fontSize: 17, color: ink2, margin: 0 }}>{t.process.sub}</p>
          </div>

          {/* Visual pipeline card */}
          <div style={{
            background: dark ? '#0F1426' : '#F4F7FF',
            border: `1px solid ${border}`,
            borderRadius: 20,
            padding: '32px 48px 40px',
            marginBottom: 20,
          }}>
            <div style={{
              fontSize: 11, fontWeight: 700, color: ink2, textTransform: 'uppercase',
              letterSpacing: '.1em', textAlign: 'center', marginBottom: 28,
            }}>
              {lang === 'vi' ? 'Vòng đời dự án' : 'Project lifecycle'}
            </div>
            <StagePipeline stage={2} t={appT} />
          </div>

          {/* Stage description cards */}
          <div className="lp-4col" style={{ gap: 14 }}>
            {t.process.stages.map((s, i) => {
              const stageColor = STAGES[i]?.color ?? 'var(--blue-600)'
              return (
                <div key={i} style={{
                  padding: '22px 22px',
                  borderRadius: 14,
                  background: dark ? '#0F1426' : '#fff',
                  border: `1px solid ${border}`,
                  boxShadow: dark ? 'none' : '0 1px 3px rgba(11,17,47,.04)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 12 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                      background: stageColor, color: '#fff',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700,
                    }}>{i + 1}</div>
                    <span style={{ fontSize: 14, fontWeight: 700, color: stageColor, letterSpacing: '-0.01em' }}>{s.t}</span>
                  </div>
                  <p style={{ fontSize: 13.5, color: ink2, margin: 0, lineHeight: 1.6 }}>{s.d}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="lp-section" style={{ padding: '100px 64px', background: surface2 }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48, maxWidth: 620, marginInline: 'auto' }}>
            <Pill dark={dark} style={{ marginBottom: 14 }}>Pricing</Pill>
            <h2 className="fis-display lp-h2" style={{ fontSize: 46, fontWeight: 700, lineHeight: 1.05, color: ink, margin: '0 0 16px', letterSpacing: '-0.035em' }}>{t.pricing.title}</h2>
            <p style={{ fontSize: 17, color: ink2, margin: 0, lineHeight: 1.6 }}>{t.pricing.sub}</p>
          </div>

          {/* Pricing factors */}
          <div className="lp-3col" style={{ gap: 16, marginBottom: 28 }}>
            {t.pricing.factors.map((f, i) => {
              const icons = [<Ico.spark />, <Ico.bolt />, <Ico.shield />]
              return (
                <div key={i} style={{
                  padding: '28px 26px', borderRadius: 18,
                  background: dark ? '#0B0F1F' : '#fff',
                  border: `1px solid ${border}`,
                }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, marginBottom: 16,
                    background: 'var(--blue-50)', color: 'var(--blue-600)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17,
                  }}>
                    {icons[i]}
                  </div>
                  <div className="fis-display" style={{ fontSize: 16, fontWeight: 700, color: ink, marginBottom: 8, letterSpacing: '-0.01em' }}>{f.label}</div>
                  <p style={{ fontSize: 14, color: ink2, margin: 0, lineHeight: 1.6 }}>{f.desc}</p>
                </div>
              )
            })}
          </div>

          {/* CTA card */}
          <div style={{
            padding: '36px 40px', borderRadius: 18, textAlign: 'center',
            background: dark ? 'linear-gradient(135deg, #142658, #0A2256)' : 'linear-gradient(135deg, var(--ink-950), #0B5FFF)',
            marginBottom: 16,
          }}>
            <p style={{ fontSize: 15, color: 'rgba(255,255,255,.75)', margin: '0 0 20px' }}>{t.pricing.ctaSub}</p>
            <Button kind="primary" size="lg" onClick={onOpenApp} icon={<Ico.arrow />} style={{ background: '#fff', color: 'var(--blue-700)' }}>{t.pricing.cta}</Button>
          </div>

          {/* Note */}
          <div style={{
            textAlign: 'center', fontSize: 13.5, color: ink2,
            padding: '14px 24px', borderRadius: 10,
            background: dark ? 'rgba(255,255,255,.04)' : 'rgba(11,17,47,.04)',
            border: `1px solid ${border}`,
          }}>
            {t.pricing.note}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="lp-section" style={{ padding: '100px 64px', background: surface }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48, maxWidth: 680, marginInline: 'auto' }}>
            <Pill dark={dark} style={{ marginBottom: 14 }}>{lang === 'vi' ? 'Phản hồi' : 'Testimonials'}</Pill>
            <h2 className="fis-display lp-h2" style={{ fontSize: 42, fontWeight: 700, lineHeight: 1.1, color: ink, margin: '0 0 12px', letterSpacing: '-0.03em' }}>{t.testimonials.title}</h2>
            <p style={{ fontSize: 17, color: ink2, margin: 0 }}>{t.testimonials.sub}</p>
          </div>
          <div className="lp-3col" style={{ gap: 18 }}>
            {t.testimonials.items.map((q, i) => (
              <figure key={i} style={{ margin: 0, padding: 28, borderRadius: 18, background: dark ? '#0F1426' : 'var(--ink-50)', border: `1px solid ${border}`, display: 'flex', flexDirection: 'column', gap: 24 }}>
                <div style={{ display: 'flex', gap: 2, color: 'var(--accent-amber)', fontSize: 14 }}>
                  {[0, 1, 2, 3, 4].map((s) => <Ico.star key={s} />)}
                </div>
                <blockquote className="fis-display" style={{ margin: 0, fontSize: 18, lineHeight: 1.4, color: ink, letterSpacing: '-0.015em', fontWeight: 500 }}>
                  "{q.q}"
                </blockquote>
                <figcaption style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 'auto' }}>
                  <Avatar name={q.name} size={40} hue={q.hue} />
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: ink, letterSpacing: '-0.01em' }}>{q.name}</div>
                    <div style={{ fontSize: 12.5, color: ink2 }}>{q.role}</div>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES + TRUST */}
      <section className="lp-section" style={{ padding: '80px 64px', background: surface }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div className="lp-2col" style={{ gap: 64, marginBottom: 64, alignItems: 'center' }}>
            <div>
              <Pill dark={dark} style={{ marginBottom: 14 }}>Add-ons</Pill>
              <h2 className="fis-display" style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.1, color: ink, margin: '0 0 12px', letterSpacing: '-0.03em' }}>{t.services.title}</h2>
              <p style={{ fontSize: 16, color: ink2, margin: 0 }}>{t.services.sub}</p>
            </div>
            <div style={{ display: 'grid', gap: 12 }}>
              {t.services.items.map((s, i) => {
                const icons: Record<string, JSX.Element> = { cloud: <Ico.cloud />, wrench: <Ico.wrench />, spark: <Ico.spark /> }
                return (
                  <div key={i} style={{ padding: 20, borderRadius: 14, background: dark ? '#0F1426' : 'var(--ink-50)', border: `1px solid ${border}`, display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                    <div style={{ width: 40, height: 40, borderRadius: 10, flexShrink: 0, background: '#fff', color: 'var(--blue-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: '0 2px 6px rgba(11,17,47,.06)' }}>
                      {icons[s.icon]}
                    </div>
                    <div>
                      <h4 style={{ fontSize: 15, fontWeight: 600, color: ink, margin: '0 0 3px' }}>{s.t}</h4>
                      <p style={{ fontSize: 13.5, color: ink2, margin: 0, lineHeight: 1.45 }}>{s.d}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
          <div style={{ paddingTop: 48, borderTop: `1px solid ${border}` }}>
            <div style={{ textAlign: 'center', marginBottom: 32 }}>
              <p style={{ fontSize: 12.5, fontWeight: 600, color: ink2, textTransform: 'uppercase', letterSpacing: '0.12em', margin: 0 }}>{t.trust.title}</p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 36, justifyContent: 'center', opacity: 0.85 }}>
              {['Next.js', 'React', 'Vercel', 'Tailwind', 'Supabase', 'Stripe', 'Postgres'].map((n) => (
                <TechLogo key={n} name={n} mono={dark} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TEAM — tạm ẩn */}
      {SHOW_TEAM_SECTION && <section id="team" style={{ padding: '100px 64px', background: surface2 }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 56, maxWidth: 640, marginInline: 'auto' }}>
            <Pill dark={dark} style={{ marginBottom: 14 }}>Team</Pill>
            <h2 className="fis-display" style={{ fontSize: 38, fontWeight: 700, lineHeight: 1.15, color: ink, margin: 0, letterSpacing: '-0.03em' }}>{t.team.title}</h2>
            {t.team.sub && <p style={{ fontSize: 16, color: ink2, margin: '14px 0 0', lineHeight: 1.6 }}>{t.team.sub}</p>}
          </div>
          {t.team.members.map((m, i) => (
            <div key={i} style={{
              borderRadius: 24, background: dark ? '#0B0F1F' : '#fff',
              border: `1px solid ${border}`, overflow: 'hidden',
              display: 'grid', gridTemplateColumns: '280px 1fr',
            }}>
              {/* Photo column */}
              <div style={{ position: 'relative', background: dark ? '#0F1426' : 'var(--ink-100)' }}>
                <img
                  src={founderImg} alt={m.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block', minHeight: 320 }}
                />
                <div style={{
                  position: 'absolute', inset: 0,
                  background: 'linear-gradient(to top, rgba(0,0,0,.55) 0%, transparent 50%)',
                }} />
                <div style={{ position: 'absolute', bottom: 20, left: 20, right: 20 }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: '#fff', letterSpacing: '-0.02em', lineHeight: 1.2 }}>{m.name}</div>
                  <div style={{ fontSize: 12.5, fontWeight: 500, color: 'rgba(255,255,255,.75)', marginTop: 3 }}>{m.role}</div>
                </div>
              </div>

              {/* Content column */}
              <div style={{ padding: '36px 40px', display: 'flex', flexDirection: 'column', gap: 28 }}>
                <p style={{ fontSize: 15.5, color: ink2, margin: 0, lineHeight: 1.65 }}>{m.bio}</p>

                {/* Stats */}
                <div style={{ display: 'flex', gap: 0, borderRadius: 14, overflow: 'hidden', border: `1px solid ${border}` }}>
                  {m.stats.map((s, si) => (
                    <div key={si} style={{
                      flex: 1, padding: '16px 20px', textAlign: 'center',
                      borderRight: si < m.stats.length - 1 ? `1px solid ${border}` : 'none',
                      background: dark ? '#0F1426' : 'var(--ink-50)',
                    }}>
                      <div className="fis-display" style={{ fontSize: 26, fontWeight: 700, color: 'var(--blue-600)', letterSpacing: '-0.03em', lineHeight: 1 }}>{s.value}</div>
                      <div style={{ fontSize: 12, color: ink2, marginTop: 4, fontWeight: 500 }}>{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Skills */}
                <div>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: ink2, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>Stack & skills</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {m.skills.map((skill) => (
                      <span key={skill} style={{
                        fontSize: 12.5, fontWeight: 600, padding: '5px 12px', borderRadius: 99,
                        background: dark ? 'rgba(11,95,255,.15)' : 'rgba(11,95,255,.08)',
                        color: 'var(--blue-600)', border: '1px solid rgba(11,95,255,.2)',
                      }}>{skill}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>}

      {/* FINAL CTA */}
      <section className="lp-section" style={{ padding: '80px 64px', background: surface }}>
        <div style={{
          maxWidth: 1100, margin: '0 auto', padding: '56px 64px',
          background: dark ? 'linear-gradient(135deg, #142658, #0A2256)' : 'linear-gradient(135deg, var(--ink-950) 0%, #0B5FFF 100%)',
          borderRadius: 28, color: '#fff', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', right: -80, top: -80, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,.4), transparent 70%)', pointerEvents: 'none' }} />
          <div className="lp-cta-inner" style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 48 }}>
            <div>
              <h2 className="fis-display" style={{ fontSize: 48, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.035em', margin: '0 0 12px' }}>{t.finalCta.title}</h2>
              <p style={{ fontSize: 17, opacity: 0.85, margin: 0, maxWidth: 480 }}>{t.finalCta.sub}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end' }}>
              <Button size="lg" style={{ background: '#fff', color: 'var(--blue-700)' }} onClick={onOpenApp} icon={<Ico.arrow />}>{t.finalCta.cta1}</Button>
              <div style={{ fontSize: 12.5, opacity: 0.7 }}>{t.finalCta.note}</div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="lp-nav" style={{ padding: '40px 56px', borderTop: `1px solid ${border}`, background: dark ? 'var(--ink-950)' : '#fff', color: ink2 }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <img src="/logo/fis-icon-blue.png" alt="FIS" width={26} height={26} style={{ display: 'block', objectFit: 'contain' }} />
            <span style={{ fontWeight: 700, color: ink }}>FIS</span>
            <span style={{ fontSize: 13, opacity: 0.6, marginLeft: 12 }}>{t.footer.tag}</span>
          </div>
          <div style={{ display: 'flex', gap: 24, fontSize: 13 }}>
            {t.footer.cols.flatMap((c) => c.items).slice(0, 6).map((it, j) => (
              <a key={j} href="#" style={{ color: 'inherit', textDecoration: 'none' }}>{it}</a>
            ))}
          </div>
          <div style={{ fontSize: 13, opacity: 0.6 }}>{t.footer.copyright}</div>
        </div>
      </footer>
    </div>
  )
}
