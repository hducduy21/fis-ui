import axios from 'axios'
import { adminApi } from '../api/admin'
import type { ProjectDetailResponse } from '../api/types'
import {
  fisSignEnabled,
  fisSignErrorText,
  isStaleFisSignCode,
  showFisSignPanel,
} from '../data/fisSign'
import type { TFn } from '../data/i18n'
import { FisSigning } from './FisSigning'

interface Props {
  project: ProjectDetailResponse
  t: TFn
  /** Called with the refreshed project after a successful sign, or with nothing when the project may be stale. */
  onUpdated: (project?: ProjectDetailResponse) => void
}

/** Admin panel: draw the FIS signature and sign the contract (US-23). Nothing is stored between signings. */
export function FisSignPanel({ project, t, onUpdated }: Props) {
  if (!showFisSignPanel(project)) return null

  async function sign(signatureImage: string) {
    try {
      const result = await adminApi.fisSign(project.id, { signatureImage })
      if (!result.success || !result.data) return fisSignErrorText(undefined, t)
      onUpdated(result.data)
      return null
    } catch (err) {
      const code = axios.isAxiosError<{ code?: string }>(err) ? err.response?.data?.code : undefined
      if (isStaleFisSignCode(code)) onUpdated()
      return fisSignErrorText(code, t)
    }
  }

  return <FisSigning t={t} verified={fisSignEnabled(project)} onSign={sign} />
}
