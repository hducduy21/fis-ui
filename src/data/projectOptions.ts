import type { ProjectFeature } from '../api/types'

export const ENTITY_TYPE_KEYS = [
  'individual', 'shop', 'store', 'restaurant',
  'household', 'sole', 'small', 'medium', 'large',
] as const
export type EntityTypeKey = typeof ENTITY_TYPE_KEYS[number]

export const TIMELINE_KEYS = ['URGENT', 'FIS_ESTIMATE', 'LONG_TERM'] as const
export type TimelineKey = typeof TIMELINE_KEYS[number]

export const CONTRACT_KEYS = ['FIXED_PRICE', 'TIME_MATERIAL', 'RETAINER'] as const
export type ContractKey = typeof CONTRACT_KEYS[number]

export type FeatureGroup = { groupKey: string; features: ProjectFeature[] }
export const FEATURE_GROUPS: FeatureGroup[] = [
  { groupKey: 'content', features: ['CONTACT', 'BLOG', 'CMS', 'FAQ', 'GALLERY', 'TESTIMONIALS', 'COUNTDOWN', 'SEARCH', 'NEWSLETTER'] },
  { groupKey: 'commerce', features: ['SHOP', 'BOOKING', 'PAYMENT', 'SUBSCRIPTION', 'WISHLIST', 'COMPARISON', 'LOYALTY', 'AFFILIATE'] },
  { groupKey: 'users', features: ['AUTH', 'SOCIAL_LOGIN', 'DASHBOARD', 'FORUM', 'REVIEWS', 'LIVE_CHAT', 'CHAT'] },
  { groupKey: 'media', features: ['VIDEO', 'MAP', 'DARK_MODE', 'PWA', 'ACCESSIBILITY'] },
  { groupKey: 'ops', features: ['ANALYTICS', 'PUSH_NOTIFICATION', 'FILE_UPLOAD', 'API_INTEGRATION', 'I18N', 'CAREERS'] },
]

export const FEATURE_I18N_KEY: Record<ProjectFeature, string> = {
  CONTACT: 'contact', BLOG: 'blog', CMS: 'cms', FAQ: 'faq', GALLERY: 'gallery',
  TESTIMONIALS: 'testimonials', COUNTDOWN: 'countdown', SEARCH: 'search', NEWSLETTER: 'newsletter',
  SHOP: 'shop', BOOKING: 'booking', PAYMENT: 'payment', SUBSCRIPTION: 'subscription',
  WISHLIST: 'wishlist', COMPARISON: 'comparison', LOYALTY: 'loyalty', AFFILIATE: 'affiliate',
  AUTH: 'auth', SOCIAL_LOGIN: 'social_login', DASHBOARD: 'dashboard', FORUM: 'forum',
  REVIEWS: 'reviews', LIVE_CHAT: 'live_chat', CHAT: 'chat',
  VIDEO: 'video', MAP: 'map', DARK_MODE: 'dark_mode', PWA: 'pwa', ACCESSIBILITY: 'accessibility',
  ANALYTICS: 'analytics', PUSH_NOTIFICATION: 'push_notification', FILE_UPLOAD: 'file_upload',
  API_INTEGRATION: 'api_integration', I18N: 'i18n', CAREERS: 'careers',
}
