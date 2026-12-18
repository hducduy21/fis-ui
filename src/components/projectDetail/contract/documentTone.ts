import type { ContractDocument } from '../../../api/types'
import type { PillTone } from '../../ui'

/** Pill tone of a contract document's signing status (UI v2). */
export const DOCUMENT_STATUS_TONE: Record<ContractDocument['status'], PillTone> = {
  AWAITING_CUSTOMER_SIGNATURE: 'amber',
  AWAITING_IDENTITY_VERIFICATION: 'amber',
  AWAITING_ORIVO_SIGNATURE: 'blue',
  FULLY_SIGNED: 'green',
  CANCELLED: 'gray',
}
