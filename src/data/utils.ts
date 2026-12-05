import type { ProjectStage, ProjectStatus, ProjectType, ProjectSummaryResponse } from '../api/types'
import { STAGES } from './mock'
import type { TFn } from './i18n'

export const STAGE_ORDER: ProjectStage[] = [
  'REQUIREMENTS', 'CONFIRM', 'BUILD', 'HANDOVER',
]

export function stageIndex(stage: ProjectStage): number {
  return STAGE_ORDER.indexOf(stage)
}

export const COVER_BY_TYPE: Record<ProjectType, string> = {
  WEBSITE: 'linear-gradient(135deg, #8B5CF6, #06B6D4)',
  TOOLS: 'linear-gradient(135deg, #0B5FFF, #06B6D4)',
  BOT: 'linear-gradient(135deg, #10B981, #0B5FFF)',
  SHEET_APP: 'linear-gradient(135deg, #16A34A, #059669)',
  MOBILE_APP: 'linear-gradient(135deg, #F59E0B, #F43F5E)',
  OTHER: 'linear-gradient(135deg, #6B7280, #374151)',
}

export const TYPE_LABELS: Record<ProjectType, string> = {
  WEBSITE: 'Website',
  TOOLS: 'Tools',
  BOT: 'Bot',
  SHEET_APP: 'Sheet App',
  MOBILE_APP: 'Mobile App',
  OTHER: 'Other',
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
    WEBSITE: t('newp.types.website.l'),
    TOOLS: t('newp.types.tools.l'),
    BOT: t('newp.types.bot.l'),
    SHEET_APP: t('newp.types.sheet_app.l'),
    MOBILE_APP: t('newp.types.mobile_app.l'),
    OTHER: t('newp.types.other.l'),
  }
  return map[type] ?? type
}

/** 9–12 digits; an optional leading `+` and spaces, dots, dashes or parentheses are ignored. */
export function isValidPhone(phone: string): boolean {
  return /^\+?\d{9,12}$/.test(phone.replace(/[\s.\-()]/g, ''))
}

const VND_GROUPING = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 })

/** All money in the app is VND, e.g. `1.000.000 VND`. */
export function formatVND(amount: number): string {
  return `${VND_GROUPING.format(amount)} VND`
}

/** For money inputs: keeps only digits and groups them with dots while typing, e.g. `1000000` → `1.000.000`. */
export function formatAmountInput(raw: string): string {
  const digits = raw.replace(/\D/g, '')
  return digits ? VND_GROUPING.format(Number(digits)) : ''
}

/** Turns a money input value back into the plain number sent to the API, e.g. `1.000.000` → `1000000`. */
export function parseAmountInput(value: string): number | undefined {
  const digits = value.replace(/\D/g, '')
  return digits ? Number(digits) : undefined
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/** For date-only values (`YYYY-MM-DD`): includes the year and never shifts with the time zone. */
export function formatCalendarDate(date: string | null | undefined): string {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

const EXTENSION_MIME_TYPES: Record<string, string> = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif',
  webp: 'image/webp', svg: 'image/svg+xml', pdf: 'application/pdf',
}

// `kind` from the backend is a coarse bucket (image / pdf / file), not a real MIME type.
export function mimeTypeForReference(kind: string, name: string): string {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  if (EXTENSION_MIME_TYPES[ext]) return EXTENSION_MIME_TYPES[ext]
  if (kind === 'pdf') return 'application/pdf'
  if (kind === 'image') return 'image/png'
  return 'application/octet-stream'
}

export function base64ToBlob(base64: string, mimeType: string): Blob {
  const byteChars = atob(base64)
  const bytes = new Uint8Array(byteChars.length)
  for (let i = 0; i < byteChars.length; i++) bytes[i] = byteChars.charCodeAt(i)
  return new Blob([bytes], { type: mimeType })
}

export type AdminFlag = 'unpriced' | 'overdue' | 'unpaid'

/** Best-effort attention flag derived from fields already on `ProjectSummaryResponse` — the backend has no dedicated flag field. */
export function adminProjectFlag(p: ProjectSummaryResponse): AdminFlag | null {
  if (p.price == null) return 'unpriced'
  if (p.dueDate && new Date(p.dueDate) < new Date() && p.stage !== 'HANDOVER') return 'overdue'
  if (p.paid < p.price) return 'unpaid'
  return null
}

/** Colour for a project: cancelled/completed override the stage colour so finished projects stand out. */
export function projectColor(stage: number, status?: ProjectStatus | null): string {
  if (status === 'CANCELLED') return 'var(--status-cancelled)'
  if (status === 'COMPLETED') return 'var(--status-completed)'
  return STAGES[stage].color
}
