import type { Lang } from '../data/copy'

/** Landing title/description per language (approved in epics/epic-9-landing-seo.md). Title <= 60, description <= 160. */
export const LANDING_META: Record<Lang, { title: string; description: string }> = {
  vi: {
    title: 'Orivo - Thuê đội ngũ AI phát triển phần mềm theo yêu cầu',
    description:
      'Orivo giúp bạn thuê đội ngũ AI xây dựng website, ứng dụng web theo yêu cầu: báo giá rõ ràng, ký hợp đồng trực tuyến, theo dõi tiến độ minh bạch.',
  },
  en: {
    title: 'Orivo - Hire an AI Team for Custom Software Development',
    description:
      'Orivo lets you hire an AI team to build custom websites and web apps: clear quotes, online contract signing and transparent progress tracking.',
  },
}
