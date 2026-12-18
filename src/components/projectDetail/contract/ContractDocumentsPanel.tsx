import { useState, type ReactNode } from 'react'
import { projectsApi } from '../../../api/projects'
import type { ProjectDetailResponse } from '../../../api/types'
import { documentKey, selectedDocument } from '../../../data/contractDocuments'
import type { TFn } from '../../../data/i18n'
import { useAsync } from '../../../hooks/useAsync'
import { LoadError } from '../../LoadError'
import { Card } from '../../shared'
import { ContractPanel } from '../ContractPanel'
import { AppendixDocumentPane } from './AppendixDocumentPane'
import { ContractDocumentList } from './ContractDocumentList'

interface Props {
  project: ProjectDetailResponse
  /** The customer owner gets the signer and signing panel. */
  isOwner: boolean
  t: TFn
  onChanged: () => void
  /** Admin actions of the contract steps (shown with the main contract). */
  children?: ReactNode
}

/** The Contract tab (US-61): every contract document with its signing status, and the one chosen. */
export function ContractDocumentsPanel({ project, isOwner, t, onChanged, children }: Props) {
  const { data, loading, error, refetch } = useAsync(
    () => projectsApi.contractDocuments(project.id),
    // Another step or signature changes the statuses.
    [project.id, project.step, project.contractAvailable, project.identityVerifiedAt],
  )
  const [chosen, setChosen] = useState<string | null>(null)
  const contract = (
    <ContractPanel project={project} isOwner={isOwner} t={t} onChanged={onChanged}>
      {children}
    </ContractPanel>
  )

  if (loading && !data) {
    return (
      <Card pad={24}>
        <div role="status" className="text-center text-[13px] text-(--app-ink3)">
          {t('common.loading')}
        </div>
      </Card>
    )
  }
  if (error || !data) {
    return (
      <Card pad={0}>
        <LoadError t={t} message={t('contractDocs.loadError')} onRetry={refetch} />
      </Card>
    )
  }
  // No document yet: the empty and generating states, and the admin generate action.
  if (data.length === 0) return contract

  const doc = selectedDocument(data, chosen)
  if (!doc) return contract
  const key = documentKey(doc)
  const changed = () => {
    refetch()
    onChanged()
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {project.step === 'CONFIRM_CONTRACT_GENERATING' && (
        <div
          role="status"
          className="rounded-lg border border-(--app-border) bg-(--app-surface) px-4 py-3 text-[13px] text-(--app-ink)"
        >
          {t('projectTabs.contractGenerating')}
        </div>
      )}
      <div className="grid items-start gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
        <ContractDocumentList docs={data} selected={key} onSelect={setChosen} t={t} />
        <div className="min-w-0" data-testid="contract-document">
          {doc.type === 'CONTRACT' ? (
            contract
          ) : doc.changeRequestId ? (
            <AppendixDocumentPane
              key={doc.changeRequestId}
              crId={doc.changeRequestId}
              projectId={project.id}
              area={isOwner ? 'app' : 'admin'}
              t={t}
              onChanged={changed}
            />
          ) : null}
        </div>
      </div>
    </div>
  )
}
