import type { Lang } from '../../data/copy'

/** Public company/legal routes. A footer link is rendered only for a page listed here (no dead links). */
export type PublicPageId =
  | 'about'
  | 'careers'
  | 'team'
  | 'terms'
  | 'privacy'
  | 'payments'
  | 'cookies'

export const PUBLIC_PATH: Record<PublicPageId, string> = {
  about: '/about',
  careers: '/careers',
  team: '/team',
  terms: '/terms',
  privacy: '/privacy',
  payments: '/payments-policy',
  cookies: '/cookies',
}

export const COMPANY_PAGES: PublicPageId[] = ['about', 'careers', 'team']
export const LEGAL_PAGES: PublicPageId[] = ['terms', 'privacy', 'payments', 'cookies']

export const PAGE_LABEL: Record<Lang, Record<PublicPageId, string>> = {
  vi: {
    about: 'Giới thiệu',
    careers: 'Tuyển dụng',
    team: 'Đội ngũ',
    terms: 'Điều khoản dịch vụ',
    privacy: 'Quyền riêng tư',
    payments: 'Thanh toán và hoàn tiền',
    cookies: 'Cookie và lưu trữ cục bộ',
  },
  en: {
    about: 'About',
    careers: 'Careers',
    team: 'Team',
    terms: 'Terms of service',
    privacy: 'Privacy',
    payments: 'Payment and refunds',
    cookies: 'Cookies and local storage',
  },
}

export const GROUP_LABEL: Record<
  Lang,
  { company: string; legal: string; back: string; lastUpdated: string; toc: string }
> = {
  vi: {
    company: 'Công ty',
    legal: 'Pháp lý',
    back: 'Về trang chủ',
    lastUpdated: 'Cập nhật lần cuối',
    toc: 'Mục lục',
  },
  en: {
    company: 'Company',
    legal: 'Legal',
    back: 'Back to home',
    lastUpdated: 'Last updated',
    toc: 'Contents',
  },
}
