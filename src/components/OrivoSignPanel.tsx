import axios from 'axios'
import { adminApi } from '../api/admin'
import type { ProjectDetailResponse } from '../api/types'
import {
  orivoSignEnabled,
  orivoSignErrorText,
  isStaleOrivoSignCode,
  showOrivoSignPanel,
} from '../data/orivoSign'
import type { TFn } from '../data/i18n'
import { OrivoSigning } from './OrivoSigning'

interface Props {
  project: ProjectDetailResponse
  t: TFn
  /** Called with the refreshed project after a successful sign, or with nothing when the project may be stale. */
  onUpdated: (project?: ProjectDetailResponse) => void
}

/** Admin panel: draw the Orivo signature and sign the contract (US-23). Nothing is stored between signings. */
export function OrivoSignPanel({ project, t, onUpdated }: Props) {
  if (!showOrivoSignPanel(project)) return null

  async function sign(signatureImage: string) {
    try {
      const result = await adminApi.orivoSign(project.id, { signatureImage })
      if (!result.success || !result.data) return orivoSignErrorText(undefined, t)
      onUpdated(result.data)
      return null
    } catch (err) {
      const code = axios.isAxiosError<{ code?: string }>(err) ? err.response?.data?.code : undefined
      if (isStaleOrivoSignCode(code)) onUpdated()
      return orivoSignErrorText(code, t)
    }
  }

  return <OrivoSigning t={t} verified={orivoSignEnabled(project)} onSign={sign} />
}
