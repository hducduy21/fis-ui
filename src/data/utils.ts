import type { ProjectStage, ProjectType, PackageType } from '../api/types'
import type { TFn } from './i18n'

export const STAGE_ORDER: ProjectStage[] = [
  'REQUIREMENTS', 'DESIGN', 'SIGN_OFF', 'BUILD', 'HANDOVER',
]

export function stageIndex(stage: ProjectStage): number {
  return STAGE_ORDER.indexOf(stage)
}

export const COVER_BY_TYPE: Record<ProjectType, string> = {
  MARKETING: 'linear-gradient(135deg, #8B5CF6, #06B6D4)',
  ECOMMERCE: 'linear-gradient(135deg, #F59E0B, #F43F5E)',
  WEBAPP: 'linear-gradient(135deg, #0B5FFF, #06B6D4)',
  OTHER: 'linear-gradient(135deg, #6B7280, #374151)',
}

export const TYPE_LABELS: Record<ProjectType, string> = {
  MARKETING: 'Marketing website',
  ECOMMERCE: 'E-commerce',
  WEBAPP: 'Web app',
  OTHER: 'Custom',
}

export const PKG_LABELS: Record<PackageType, string> = {
  STARTER: 'Starter',
  STANDARD: 'Standard',
  PREMIUM: 'Premium',
}

export function nameHue(name: string): number {
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) & 0xffff
  return h % 360
}

export function relativeTime(iso: string, t?: TFn): string {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1) return t ? t('time.justNow') : 'Just now'
  if (m < 60) return t ? t('time.minAgo', { n: m }) : `${m} min ago`
  const h = Math.floor(m / 60)
  if (h < 24) return t ? t('time.hAgo', { n: h }) : `${h}h ago`
  const d = Math.floor(h / 24)
  if (d === 1) return t ? t('time.yesterday') : 'Yesterday'
  if (d < 7) return t ? t('time.daysAgo', { n: d }) : `${d} days ago`
  return new Date(iso).toLocaleDateString()
}

export function getTypeLabel(type: ProjectType, t: TFn): string {
  const map: Record<ProjectType, string> = {
    MARKETING: t('newp.types.marketing.l'),
    ECOMMERCE: t('newp.types.ecom.l'),
    WEBAPP: t('newp.types.webapp.l'),
    OTHER: t('newp.types.other.l'),
  }
  return map[type] ?? type
}

export function getPkgLabel(pkg: PackageType, t: TFn): string {
  const map: Record<PackageType, string> = {
    STARTER: t('newp.pkgs.starter.l'),
    STANDARD: t('newp.pkgs.standard.l'),
    PREMIUM: t('newp.pkgs.premium.l'),
  }
  return map[pkg] ?? pkg
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
