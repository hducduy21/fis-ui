import { projectsApi } from '../api/projects'
import { downloadErrorText } from '../data/contractDownload'
import type { TFn } from '../data/i18n'
import { DownloadPdfButton } from './DownloadPdfButton'

interface Props {
  projectId: string
  /** Fallback filename base (`{number}.pdf`). */
  contractNumber?: string | null
  t: TFn
  className?: string
}

export function DownloadContractButton({ projectId, contractNumber, t, className }: Props) {
  return (
    <DownloadPdfButton
      load={() => projectsApi.downloadContract(projectId)}
      fallbackName={`${contractNumber || 'contract'}.pdf`}
      label={t('contractView.downloadFile.button')}
      loadingLabel={t('contractView.downloadFile.loading')}
      errorText={(code) => downloadErrorText(code, t)}
      className={className}
    />
  )
}
