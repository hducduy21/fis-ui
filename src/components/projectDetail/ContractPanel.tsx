import type { ReactNode } from 'react'
import type { ProjectDetailResponse } from '../../api/types'
import type { TFn } from '../../data/i18n'
import { ContractSummary } from '../ContractSummary'
import { DownloadContractButton } from '../DownloadContractButton'
import { Card } from '../shared'
import { ContractWorkspace } from './ContractWorkspace'

interface Props {
  project: ProjectDetailResponse
  /** The customer owner gets the signer and signing panel. */
  isOwner: boolean
  t: TFn
  onChanged: () => void
  /** Admin actions of the contract steps. */
  children?: ReactNode
}

/** The Contract tab: number, actions, download and the PDF. */
export function ContractPanel({ project, isOwner, t, onChanged, children }: Props) {
  const hasPdf =
    project.contractAvailable || project.step === 'CONFIRM_CONTRACT_AWAITING_CUSTOMER_SIGN'

  return (
    <div className="flex flex-col gap-4">
      <Card pad={20}>
        <div className="flex flex-col items-start gap-4 empty:hidden">
          <ContractSummary contract={project.contract} t={t} />
          {children}
          {project.contractAvailable && (
            <DownloadContractButton
              projectId={project.id}
              contractNumber={project.contract?.number}
              t={t}
            />
          )}
        </div>
        {!hasPdf && (
          <p className="m-0 mt-3 text-center text-[13px] text-(--app-ink3)">
            {t(
              project.step === 'CONFIRM_CONTRACT_GENERATING'
                ? 'projectTabs.contractGenerating'
                : 'projectTabs.contractEmpty',
            )}
          </p>
        )}
      </Card>
      {hasPdf && (
        <ContractWorkspace
          // An admin action rewrites the PDF; the owner's panel reloads it itself and keeps its input.
          key={isOwner ? 'owner' : `${project.step}|${project.contractAvailable}`}
          projectId={project.id}
          project={project}
          isOwner={isOwner}
          t={t}
          onChanged={onChanged}
        />
      )}
    </div>
  )
}
