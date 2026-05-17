export const STAGES = [
  { key: 'requirements', label: 'Requirements', color: 'var(--stage-requirements)', short: 'REQ' },
  { key: 'design', label: 'Design', color: 'var(--stage-design)', short: 'DES' },
  { key: 'signoff', label: 'Sign-off', color: 'var(--stage-signoff)', short: 'SGN' },
  { key: 'build', label: 'Build', color: 'var(--stage-build)', short: 'BLD' },
  { key: 'handover', label: 'Handover', color: 'var(--stage-handover)', short: 'HND' },
]

export interface ActivityItem {
  who: string
  what: string
  when: string
  hue: number
  kind: string
}

export interface FileItem {
  name: string
  size: string
  kind: string
}

export interface Project {
  id: string
  name: string
  type: string
  stage: number
  progress: number
  pkg: string
  price: number
  paid: number
  dueDate: string
  ordered: string
  lead: { name: string; role: string; hue: number }
  cover: string
  activity?: ActivityItem[]
  files?: FileItem[]
}

export const MOCK = {
  user: {
    name: 'Linh Pham',
    email: 'linh@yumestudio.vn',
    role: 'Owner',
    org: 'Yume Studio',
    avatarHue: 280,
  },
  projects: [
    {
      id: 'P-2025-014',
      name: 'Yume Studio · Marketing site',
      type: 'Marketing website',
      stage: 3,
      progress: 68,
      pkg: 'Standard',
      price: 1490,
      paid: 745,
      dueDate: 'Nov 12',
      ordered: 'Oct 24',
      lead: { name: 'Tuan Anh Pham', role: 'Project lead', hue: 200 },
      cover: 'linear-gradient(135deg, #8B5CF6, #06B6D4)',
      activity: [
        { who: 'Tuan Anh', what: 'pushed homepage hero updates to staging', when: '12 min ago', hue: 200, kind: 'commit' },
        { who: 'You', what: 'approved the design proposal v3', when: '2h ago', hue: 280, kind: 'approve' },
        { who: 'Mai Le', what: 'uploaded 4 new product photos', when: 'Yesterday', hue: 340, kind: 'upload' },
        { who: 'Tuan Anh', what: 'requested approval for the design proposal v3', when: '2 days ago', hue: 200, kind: 'request' },
      ],
      files: [
        { name: 'brand-guide.pdf', size: '2.4 MB', kind: 'pdf' },
        { name: 'logo-vector.svg', size: '88 KB', kind: 'svg' },
        { name: 'product-photos.zip', size: '124 MB', kind: 'zip' },
        { name: 'reference-sites.fig', size: '12.1 MB', kind: 'fig' },
      ],
    },
    {
      id: 'P-2025-009',
      name: 'Loop Logistics · Quote portal',
      type: 'Web app',
      stage: 1,
      progress: 28,
      pkg: 'Premium',
      price: 4900,
      paid: 2450,
      dueDate: 'Dec 02',
      ordered: 'Oct 18',
      lead: { name: 'Khanh Vu', role: 'Project lead', hue: 200 },
      cover: 'linear-gradient(135deg, #0B5FFF, #06B6D4)',
    },
    {
      id: 'P-2024-098',
      name: 'Mai Bakery · Online ordering',
      type: 'E-commerce',
      stage: 4,
      progress: 100,
      pkg: 'Standard',
      price: 1490,
      paid: 1490,
      dueDate: 'Delivered Sep 30',
      ordered: 'Sep 12',
      lead: { name: 'Tuan Anh Pham', role: 'Project lead', hue: 200 },
      cover: 'linear-gradient(135deg, #F59E0B, #F43F5E)',
    },
  ] as Project[],
  notifications: [
    { id: 1, title: 'Your design proposal is ready for review', body: 'Tuan Anh shared design v3 of Yume Studio · Marketing site.', when: '12 min ago', read: false, kind: 'design', project: 'Yume Studio' },
    { id: 2, title: 'Deposit received', body: 'We received your deposit of $745. Your project moves to Design.', when: '2h ago', read: false, kind: 'payment', project: 'Yume Studio' },
    { id: 3, title: 'Mai uploaded 4 files', body: '4 product photos added to Yume Studio · Marketing site.', when: 'Yesterday', read: true, kind: 'upload', project: 'Yume Studio' },
    { id: 4, title: 'Welcome to FIS', body: 'Get started by creating your first project.', when: '3 days ago', read: true, kind: 'system', project: null },
  ],
}
