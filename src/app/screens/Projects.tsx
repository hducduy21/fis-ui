import { useState } from 'react'
import { useParams, Navigate } from 'react-router-dom'
import axios from 'axios'
import { useAsync } from '../../hooks/useAsync'
import { AccessDenied } from '../../components/AccessDenied'
import { isAccessDenied } from '../../data/accessDenied'
import { projectsApi } from '../../api/projects'
import { changeRequestsApi } from '../../api/changeRequests'
import { useChatWidget } from '../../components/ChatWidgetContext'
import { ActionBanner } from '../../components/projectDetail/header/ActionBanner'
import { PriceDecisionDialog } from '../../components/projectDetail/header/PriceDecisionDialog'
import { ProjectHeader } from '../../components/projectDetail/header/ProjectHeader'
import { StageCard } from '../../components/projectDetail/header/StageCard'
import { useBannerData } from '../../components/projectDetail/header/useBannerData'
import { appendicesToSign, bannerFor, payableInvoice } from '../../data/projectBanner'
import type { BannerAction } from '../../data/projectBanner'
import { ChangeRequestsPanel } from '../../components/projectDetail/ChangeRequestsPanel'
import { ContractDocumentsPanel } from '../../components/projectDetail/contract/ContractDocumentsPanel'
import { InfoTab } from '../../components/projectDetail/info/InfoTab'
import { useReferences } from '../../components/projectDetail/info/useReferences'
import { ProgressPanel } from '../../components/projectDetail/ProgressPanel'
import { ProjectDetailTabs } from '../../components/projectDetail/ProjectDetailTabs'
import { useProjectTab } from '../../components/projectDetail/useProjectTab'
import { formatMoney } from '../../data/money'
import type { TFn } from '../../data/i18n'

function Spinner({ t }: { t: TFn }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 80, color: 'var(--app-ink3)' }}>
      {t('common.loading')}
    </div>
  )
}

export { ScreenProjects } from './ProjectsList'

/** Serves `projects/:id` and `projects/:projectId/change-requests/:crId`. */
export function ScreenProjectDetail({ t }: { t: TFn }) {
  const params = useParams()
  const projectId = params.id ?? params.projectId ?? ''
  return <ProjectDetail key={projectId} projectId={projectId} crId={params.crId} t={t} />
}

function ProjectDetail({ projectId, crId, t }: { projectId: string; crId?: string; t: TFn }) {

  const { data: project, loading, error, errorCause, refetch: refetchProject } = useAsync(() => projectsApi.get(projectId), [projectId])
  const refs = useReferences(projectId, t)
  const { openProjectChat } = useChatWidget()

  const [submittingPrice, setSubmittingPrice] = useState(false)
  const [priceError, setPriceError] = useState('')
  const [decision, setDecision] = useState<'CONFIRMED' | 'RE_ESTIMATE' | null>(null)
  const { tab, select, openCrId } = useProjectTab({
    base: `/app/projects/${projectId}`,
    step: project?.step,
    crId,
  })

  const { documents, invoices } = useBannerData(projectId, project?.step, project?.status === 'ACTIVE')
  // Only the count of the CR tab; the tab loads its own list as before.
  const crList = useAsync(
    () => Promise.resolve().then(() => changeRequestsApi.list(projectId)),
    [projectId],
  )

  if (loading && !project) return <Spinner t={t} />
  if (isAccessDenied(errorCause)) return <AccessDenied t={t} />
  if (error || !project) return <Navigate to="/app/projects" replace />

  const p = project

  async function handlePriceDecision(status: 'CONFIRMED' | 'RE_ESTIMATE') {
    setDecision(null)
    setPriceError('')
    setSubmittingPrice(true)
    try {
      const result = await projectsApi.submitPriceDecision(p.id, status)
      if (result.success) {
        refetchProject()
        if (status === 'CONFIRMED') select('contract')
      } else setPriceError(result.message || t('common.saveFailed'))
    } catch (err) {
      setPriceError(axios.isAxiosError(err) ? (err.response?.data as { message?: string })?.message ?? t('common.saveFailed') : t('common.saveFailed'))
      // 409: the step moved on elsewhere (e.g. another tab), so reload it.
      if (axios.isAxiosError(err) && err.response?.status === 409) refetchProject()
    } finally {
      setSubmittingPrice(false)
    }
  }
  const appendices = appendicesToSign(documents)
  const banner = p.status === 'ACTIVE'
    ? bannerFor(p.step, appendices, payableInvoice(p.step, p.code, invoices))
    : null
  const bannerTitle = banner
    ? t(`projectDetail.banner.${banner.key}.${banner.key === 'APPENDICES' && appendices > 1 ? 'titleMany' : 'title'}`, {
        price: p.price != null ? formatMoney(p.price, p.currency) : '—',
        n: appendices,
      })
    : ''
  const bannerDesc = banner
    ? t(`projectDetail.banner.${banner.key}.${banner.key === 'CONFIRM_PRICE_WAITING_CONFIRMATION' && p.developmentDays == null ? 'descNoDays' : 'desc'}`, {
        days: p.developmentDays ?? 0,
      })
    : ''
  function onBannerAction(a: BannerAction) {
    if (a === 'confirmPrice') setDecision('CONFIRMED')
    else if (a === 'reEstimate') setDecision('RE_ESTIMATE')
    else select('contract')
  }
  return (
    <div className="rsp-page">
      <ProjectHeader t={t} project={p} onMessage={() => openProjectChat(p.id)} />

      <StageCard t={t} project={p} documents={documents}>
        {banner && (
          <ActionBanner
            t={t}
            banner={banner}
            title={bannerTitle}
            desc={bannerDesc}
            busy={submittingPrice}
            onAction={onBannerAction}
          />
        )}
        {priceError && <div role="alert" className="text-[12.5px] text-red-600">{priceError}</div>}
      </StageCard>
      <PriceDecisionDialog
        t={t}
        kind={decision}
        price={p.price != null ? formatMoney(p.price, p.currency) : '—'}
        busy={submittingPrice}
        onConfirm={() => decision && handlePriceDecision(decision)}
        onClose={() => setDecision(null)}
      />

      <ProjectDetailTabs
        active={tab}
        onSelect={select}
        t={t}
        v2
        counts={{ contract: documents?.length, 'change-requests': crList.data?.length }}
        panels={{
          info: <InfoTab project={p} refs={refs} t={t} />,
          contract: <ContractDocumentsPanel v2 project={p} isOwner t={t} onChanged={refetchProject} />,
          progress: <ProgressPanel v2 projectId={p.id} t={t} />,
          'change-requests': <ChangeRequestsPanel v2 project={p} area="app" crId={openCrId} t={t} />,
        }}
      />
    </div>
  )
}
