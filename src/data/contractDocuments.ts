import type { ContractDocument, ContractDocumentStatus } from '../api/types'

export const DOCUMENT_STATUS_ICON: Record<ContractDocumentStatus, string> = {
  AWAITING_CUSTOMER_SIGNATURE: '○',
  AWAITING_IDENTITY_VERIFICATION: '○',
  AWAITING_ORIVO_SIGNATURE: '◐',
  FULLY_SIGNED: '✓',
  CANCELLED: '✕',
}

export const DOCUMENT_STATUS_COLOR: Record<ContractDocumentStatus, string> = {
  AWAITING_CUSTOMER_SIGNATURE: 'var(--accent-amber)',
  AWAITING_IDENTITY_VERIFICATION: 'var(--accent-amber)',
  AWAITING_ORIVO_SIGNATURE: 'var(--blue-600)',
  FULLY_SIGNED: 'var(--status-completed)',
  CANCELLED: 'var(--app-ink3)',
}

/** Stable id of a document: the contract is unique, an appendix is its CR. */
export function documentKey(doc: Pick<ContractDocument, 'type' | 'changeRequestId'>): string {
  return doc.type === 'CONTRACT' ? 'contract' : `cr:${doc.changeRequestId}`
}

/** The chosen document if it is still listed, else the first (the main contract comes first). */
export function selectedDocument(
  docs: ContractDocument[],
  key: string | null,
): ContractDocument | null {
  return docs.find((d) => documentKey(d) === key) ?? docs[0] ?? null
}
