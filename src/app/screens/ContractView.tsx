import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { projectsApi } from '../../api/projects'
import { userApi } from '../../api/user'
import { useAuth } from '../../auth/AuthContext'
import { AccessDenied } from '../../components/AccessDenied'
import { ContractSummary } from '../../components/ContractSummary'
import { LoadError } from '../../components/LoadError'
import { SignerInfoPanel } from '../../components/SignerInfoPanel'
import { VerifyIdentityAction } from '../../components/VerifyIdentityAction'
import { SigningControls } from '../../components/SigningControls'
import { isAccessDenied } from '../../data/accessDenied'
import type { TFn } from '../../data/i18n'
import { prefillSigner } from '../../data/signerInfo'
import { useAsync } from '../../hooks/useAsync'
import { useContractPdf } from '../../hooks/useContractPdf'
import type { ContractInfo } from '../../api/types'

type Props = { t: TFn; basePath?: '/app' | '/admin' }

/** Contract PDF of a project; the owner also gets the signer and signing panel while a signature is awaited. */
export function ScreenContractView({ t, basePath = '/app' }: Props) {
  const { id = '' } = useParams()
  return <ContractView key={id} projectId={id} t={t} basePath={basePath} />
}

function ContractView({ projectId, t, basePath }: Required<Props> & { projectId: string }) {
  const { session } = useAuth()
  const project = useAsync(() => projectsApi.get(projectId), [projectId])
  const { pdf, reload } = useContractPdf(projectId)
  const [stale, setStale] = useState('')

  const p = project.data
  // Only the owner or an ADMIN can load the project, so a customer here is the owner.
  const showPanel =
    session?.role === 'CUSTOMER' &&
    p?.status === 'ACTIVE' &&
    p.step === 'CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN' &&
    pdf.status !== 'notFound'

  if (isAccessDenied(project.errorCause)) return <AccessDenied t={t} />

  return (
    <div className="rsp-page">
      <Link
        to={`${basePath}/projects/${projectId}`}
        className="mb-4 inline-block text-[13px] font-semibold text-(--blue-600) no-underline"
      >
        {t('contractView.back')}
      </Link>
      <h1 className="m-0 mb-3 text-2xl font-bold text-(--app-ink)">{t('contractView.title')}</h1>
      <ContractSummary contract={p?.contract} t={t} className="mb-4" />
      {stale && (
        <div role="alert" className="mb-4 text-[13px] text-red-600">
          {stale}
        </div>
      )}
      {session?.role === 'CUSTOMER' && p && (
        <VerifyIdentityAction project={p} t={t} onUpdated={() => project.refetch()} />
      )}
      {session?.role === 'CUSTOMER' &&
        p?.status === 'ACTIVE' &&
        p.step === 'CONFIRM_CONTRACT_AWAITING_IDENTITY_VERIFICATION' && (
          <div
            role="status"
            className="mb-4 rounded-lg border border-(--app-border) bg-(--app-bg) px-4 py-3 text-sm font-semibold text-(--app-ink)"
          >
            {t(`step.${p.step}`)}
          </div>
        )}
      {!p && project.error && (
        <LoadError t={t} message={t('contractView.projectError')} onRetry={project.refetch} />
      )}
      <div
        className={`grid items-start gap-[18px] ${showPanel ? 'lg:grid-cols-[minmax(0,1fr)_340px]' : ''}`}
      >
        <section aria-label={t('contractView.title')} className="min-w-0">
          {pdf.status === 'loading' && (
            <div role="status" className="p-10 text-center text-sm text-(--app-ink2)">
              {t('common.loading')}
            </div>
          )}
          {pdf.status === 'notFound' && (
            <div role="status" className="p-10 text-center text-sm text-(--app-ink2)">
              {t('contractView.notFound')}
            </div>
          )}
          {pdf.status === 'error' && (
            <LoadError t={t} message={t('contractView.pdfError')} onRetry={reload} />
          )}
          {pdf.status === 'ready' && (
            <>
              {/* BUG-031: phone browsers cannot show a PDF usably in a frame, so below `sm` it opens in the native viewer. */}
              <p className="mt-0 mb-3 text-sm text-(--app-ink2) sm:hidden">
                {t('contractView.mobileHint')}
              </p>
              <a
                href={pdf.url}
                target="_blank"
                rel="noreferrer"
                className="mb-2 block rounded-xl bg-(--blue-600) px-4 py-3 text-center text-sm font-semibold text-white no-underline sm:inline-block sm:bg-transparent sm:p-0 sm:text-[13px] sm:text-(--blue-600)"
              >
                {t('contractView.openNewTab')}
              </a>
              <a
                href={pdf.url}
                download="contract.pdf"
                className="mb-2 block py-2 text-center text-sm font-semibold text-(--blue-600) sm:hidden"
              >
                {t('contractView.download')}
              </a>
              <iframe
                src={pdf.url}
                title={t('contractView.title')}
                className="box-border hidden h-[75vh] w-full sm:block rounded-xl border border-(--app-border) bg-(--app-surface)"
              />
            </>
          )}
        </section>
        {showPanel && (
          <OwnerPanel
            projectId={projectId}
            contract={p.contract}
            t={t}
            onRegenerated={() => {
              setStale('')
              reload()
              project.refetch()
            }}
            onSigned={() => {
              setStale('')
              reload()
              project.refetch()
            }}
            onStale={(message) => {
              setStale(message)
              reload()
              project.refetch()
            }}
          />
        )}
      </div>
    </div>
  )
}

type OwnerPanelProps = {
  projectId: string
  contract: ContractInfo | null | undefined
  t: TFn
  onRegenerated: () => void
  onSigned: () => void
  onStale: (message: string) => void
}

/** Loads the own profile first, so the form is prefilled once and never overwritten. */
function OwnerPanel({ onSigned, ...props }: OwnerPanelProps) {
  const profile = useAsync(userApi.profile)
  if (profile.data)
    return (
      <SignerInfoPanel {...props} initial={prefillSigner(profile.data)}>
        {(ready) => (
          <SigningControls
            projectId={props.projectId}
            ready={ready}
            t={props.t}
            onSigned={onSigned}
            onStale={props.onStale}
          />
        )}
      </SignerInfoPanel>
    )
  if (profile.error)
    return (
      <LoadError
        t={props.t}
        message={props.t('contractView.profileError')}
        onRetry={profile.refetch}
      />
    )
  return (
    <div role="status" className="p-5 text-sm text-(--app-ink2)">
      {props.t('common.loading')}
    </div>
  )
}
