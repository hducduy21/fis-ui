export type ProjectType =
  | 'WEBSITE' | 'TOOLS' | 'BOT' | 'SHEET_APP' | 'MOBILE_APP' | 'OTHER'

export type ProjectDomain =
  | 'HEALTHCARE' | 'FINANCE' | 'EDUCATION' | 'RETAIL' | 'TECHNOLOGY'
  | 'REAL_ESTATE' | 'FOOD_BEVERAGE' | 'ENTERTAINMENT' | 'LOGISTICS' | 'OTHER'

export type ProjectMarket = 'B2B' | 'B2C' | 'B2B2C' | 'D2C' | 'INTERNAL'
export type ProjectComplexity = 'SIMPLE' | 'MODERATE' | 'COMPLEX' | 'ENTERPRISE'
export type ProjectTimeline = 'URGENT' | 'FLEX' | 'LONG_TERM'
export type ProjectContractType = 'FIXED_PRICE' | 'TIME_MATERIAL' | 'RETAINER'

export type ProjectStage = 'REQUIREMENTS' | 'SIGN_OFF' | 'BUILD' | 'HANDOVER'
export type ProjectStatus = 'ACTIVE' | 'COMPLETED' | 'CANCELLED'
export type ProjectFeature =
  | 'CONTACT' | 'BLOG' | 'CMS' | 'FAQ' | 'GALLERY' | 'TESTIMONIALS' | 'COUNTDOWN' | 'SEARCH' | 'NEWSLETTER'
  | 'SHOP' | 'BOOKING' | 'PAYMENT' | 'SUBSCRIPTION' | 'WISHLIST' | 'COMPARISON' | 'LOYALTY' | 'AFFILIATE'
  | 'AUTH' | 'SOCIAL_LOGIN' | 'DASHBOARD' | 'FORUM' | 'REVIEWS' | 'LIVE_CHAT' | 'CHAT'
  | 'VIDEO' | 'MAP' | 'DARK_MODE' | 'PWA' | 'ACCESSIBILITY'
  | 'ANALYTICS' | 'PUSH_NOTIFICATION' | 'FILE_UPLOAD' | 'API_INTEGRATION' | 'I18N' | 'CAREERS'

export type ProposalStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REVISION_REQUESTED'
export type InvoiceKind = 'DEPOSIT' | 'FINAL_BALANCE'
export type InvoiceStatus = 'PENDING' | 'PAID' | 'OVERDUE'
export type NotificationKind = 'BUILD' | 'PAYMENT' | 'UPLOAD' | 'GENERAL'
export type UserRole = 'ADMIN' | 'CUSTOMER'

export interface ApiResult<T> {
  success: boolean
  message: string
  data: T | null
}

export interface UserProfileResponse {
  id: number
  email: string
  fullName: string
  phone: string | null
  companyName: string | null
  displayTitle: string | null
  role: UserRole
  avatarHue: number
  createdAt: string
  privacyPolicyAccepted: boolean | null
}

export interface NotificationPreferenceResponse {
  proposalReady: boolean
  proposalReadyEmail: boolean
  stageChanges: boolean
  stageChangesEmail: boolean
  paymentReceipts: boolean
  paymentReceiptsEmail: boolean
  teamMessages: boolean
  productUpdates: boolean
  productUpdatesEmail: boolean
}

export interface ProjectSummaryResponse {
  id: number
  code: string
  name: string
  type: ProjectType
  domain?: ProjectDomain
  market?: ProjectMarket
  stage: ProjectStage
  status: ProjectStatus
  progress: number
  budget: number | null
  price: number | null
  paid: number
  dueDate: string | null
  leadName: string | null
  customerName: string
  createdAt: string
}

export interface ProjectReferenceResponse {
  id: number
  name: string
  kind: string
  fileSize: string | null
  url: string
}

export interface ProjectActivityResponse {
  id: number
  actorName: string
  action: string
  createdAt: string
}

export interface ProjectDetailResponse extends ProjectSummaryResponse {
  description: string
  targetLaunch: string | null
  audience: string | null
  features: ProjectFeature[]
  targetCountries?: string[]
  inspirationUrl?: string | null
  currentWebsiteUrl?: string | null
  complexity?: ProjectComplexity
  references?: ProjectReferenceResponse[]
  recentActivity: ProjectActivityResponse[]
  designLink?: string | null
  documentsLink?: string | null
  repoLink?: string | null
  meetingLink?: string | null
}

export interface UpdateProjectLinksRequest {
  designLink?: string | null
  documentsLink?: string | null
  repoLink?: string | null
  meetingLink?: string | null
}

export interface ProposalResponse {
  id: number
  version: number
  status: ProposalStatus
  previewUrl: string | null
  note: string | null
  uploadedByName: string
  createdAt: string
}

export interface ProposalCommentResponse {
  id: number
  authorName: string
  authorRole: UserRole
  text: string
  createdAt: string
}

export interface InvoiceResponse {
  id: number
  invoiceNumber: string
  projectName: string
  projectCode: string
  kind: InvoiceKind
  amount: number
  status: InvoiceStatus
  paymentMethod: string | null
  paidAt: string | null
  dueAt: string | null
  createdAt: string
}

export interface InvoiceStatsResponse {
  totalPaid: number
  upcomingAmount: number
  totalInvoices: number
  upcomingCount: number
}

export interface NotificationResponse {
  id: number
  title: string
  body: string
  kind: NotificationKind
  projectName: string | null
  read: boolean
  createdAt: string
}

export interface CreateProjectRequest {
  name: string
  type: ProjectType
  domain?: ProjectDomain
  market?: ProjectMarket
  description: string
  budget?: number
  targetLaunch?: string
  audience?: string
  features?: ProjectFeature[]
  targetCountries?: string[]
  inspirationUrl?: string
  currentWebsiteUrl?: string
  complexity?: ProjectComplexity
  // Entity info
  entityType?: string
  entityName?: string
  entityAddress?: string
  entityPhone?: string
  entityEmail?: string
  entityTaxId?: string
  entityTimezone?: string
  // Project details
  timeline?: ProjectTimeline
  budgetCurrency?: string
  styleDescription?: string
  styleReferenceUrl?: string
  expectedUsers?: string
  // Collab
  contractType?: ProjectContractType
  nda?: boolean
}

export interface UpdateProfileRequest {
  fullName?: string
  phone?: string
  companyName?: string
  displayTitle?: string
}

export interface NotificationPreferenceRequest {
  proposalReady?: boolean
  proposalReadyEmail?: boolean
  stageChanges?: boolean
  stageChangesEmail?: boolean
  paymentReceipts?: boolean
  paymentReceiptsEmail?: boolean
  teamMessages?: boolean
  productUpdates?: boolean
  productUpdatesEmail?: boolean
}
