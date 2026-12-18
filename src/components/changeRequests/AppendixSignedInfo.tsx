import type { ChangeRequestDetail } from '../../api/types'
import type { TFn } from '../../data/i18n'
import { parseServerDate } from '../../data/serverDate'
import { formatUiDate } from '../../data/utils'
import { CrInvoiceCard } from './CrInvoiceCard'

type Props = {
  cr: ChangeRequestDetail
  t: TFn
  area: 'app' | 'admin'
  onInvoicePaid: () => void
}

/** The fully signed state of an appendix and the CR's invoices (US-30, US-65). */
export function AppendixSignedInfo({ cr, t, area, onInvoicePaid }: Props) {
  if (!cr.orivoSignedAt) return null
  const card = { cr, t, area, onPaid: onInvoicePaid }

  return (
    <>
      <div
        role="status"
        className="rounded-lg border border-(--app-border) bg-(--app-surface) px-4 py-3 text-sm font-semibold text-(--app-ink)"
      >
        {t('cr.orivoSign.signed', {
          date: formatUiDate(parseServerDate(cr.orivoSignedAt), t),
        })}
      </div>
      {cr.depositInvoice && <CrInvoiceCard invoice={cr.depositInvoice} kind="deposit" {...card} />}
      {cr.balanceInvoice && <CrInvoiceCard invoice={cr.balanceInvoice} kind="balance" {...card} />}
    </>
  )
}
