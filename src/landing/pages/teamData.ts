import type { Lang } from '../../data/copy'

export interface TeamMember {
  name: string
  slug: string
  role: string
  agent?: string
  flag: string
  country: Record<Lang, string>
}

/** Single source for the Team page. Avatars live at /team/{slug}.png (supplied later). */
export const TEAM: TeamMember[] = [
  {
    name: 'Sam',
    slug: 'sam',
    role: 'Scrum Master / Orchestrator',
    agent: 'main session',
    flag: '🇨🇦',
    country: { vi: 'Canada', en: 'Canada' },
  },
  {
    name: 'Priya',
    slug: 'priya',
    role: 'Business Analyst',
    agent: 'd3d-ba',
    flag: '🇮🇳',
    country: { vi: 'Ấn Độ', en: 'India' },
  },
  {
    name: 'Lukas',
    slug: 'lukas',
    role: 'System Designer',
    agent: 'd3d-system-design',
    flag: '🇩🇪',
    country: { vi: 'Đức', en: 'Germany' },
  },
  {
    name: 'Aiko',
    slug: 'aiko',
    role: 'UI Designer',
    agent: 'd3d-ui-designer',
    flag: '🇯🇵',
    country: { vi: 'Nhật Bản', en: 'Japan' },
  },
  {
    name: 'Viktor',
    slug: 'viktor',
    role: 'Backend Engineer',
    agent: 'd3d-backend',
    flag: '🇵🇱',
    country: { vi: 'Ba Lan', en: 'Poland' },
  },
  {
    name: 'Amara',
    slug: 'amara',
    role: 'Backend Test Engineer',
    agent: 'd3d-backend-test',
    flag: '🇳🇬',
    country: { vi: 'Nigeria', en: 'Nigeria' },
  },
  {
    name: 'Minh',
    slug: 'minh',
    role: 'Frontend Engineer',
    agent: 'd3d-frontend',
    flag: '🇻🇳',
    country: { vi: 'Việt Nam', en: 'Vietnam' },
  },
  {
    name: 'Diego',
    slug: 'diego',
    role: 'DevOps Engineer',
    agent: 'd3d-devops',
    flag: '🇧🇷',
    country: { vi: 'Brazil', en: 'Brazil' },
  },
  {
    name: 'Linh',
    slug: 'linh',
    role: 'QA Analyst',
    agent: 'd3d-qa-testcase',
    flag: '🇻🇳',
    country: { vi: 'Việt Nam', en: 'Vietnam' },
  },
  {
    name: 'Oliver',
    slug: 'oliver',
    role: 'QA Tester',
    agent: 'd3d-qa-tester',
    flag: '🇬🇧',
    country: { vi: 'Vương quốc Anh', en: 'United Kingdom' },
  },
  {
    name: 'Chloé',
    slug: 'chloe',
    role: 'Scribe',
    agent: 'd3d-scribe',
    flag: '🇫🇷',
    country: { vi: 'Pháp', en: 'France' },
  },
  {
    name: 'Mai',
    slug: 'mai',
    role: 'Sales Executive',
    flag: '🇻🇳',
    country: { vi: 'Việt Nam', en: 'Vietnam' },
  },
]

export function initialOf(name: string): string {
  return name.trim().charAt(0).toLocaleUpperCase('vi')
}
