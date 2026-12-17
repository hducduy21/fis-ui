import { Link } from 'react-router-dom'
import type { ChangeRequestDetail } from '../../api/types'
import type { TFn } from '../../data/i18n'
import { formatMoney } from '../../data/money'
import { parseServerDate } from '../../data/serverDate'
import { formatUiDate } from '../../data/utils'
import { MarkAsPaidButton } from '../invoices/MarkAsPaidButton'

type Props = {
  cr: ChangeRequestDetail
  t: TFn
  area: 'app' | 'admin'
  onInvoicePaid: () => void
}

const STATUS_KEYS = { PENDING: 'statusPending', PAID: 'statusPaid', OVERDUE: 'statusOverdue' }

/** The fully signed state of an appendix and its deposit invoice, if one was issued (US-30). */
export function AppendixSignedInfo({ cr, t, area, onInvoicePaid }: Props) {
  if (!cr.orivoSignedAt) return null
  const date = (iso: string) => formatUiDate(parseServerDate(iso), t)
  const invoice = cr.depositInvoice

  return (
    <div
      role="status"
      className="rounded-lg border border-(--app-border) bg-(--app-surface) px-4 py-3 text-sm text-(--app-ink)"
    >
      <div className="font-semibold">
        {t('cr.orivoSign.signed', { date: date(cr.orivoSignedAt) })}
      </div>
      {invoice && (
        <dl className="mt-2.5 mb-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13.5px] tabular-nums">
          <dt className="text-(--app-ink2)">{t('cr.orivoSign.invoice')}</dt>
          <dd className="m-0 text-right font-mono">{invoice.invoiceNumber}</dd>
          <dt className="text-(--app-ink2)">{t('cr.deposit')}</dt>
          <dd className="m-0 text-right font-semibold">
            {formatMoney(invoice.amount, cr.currency)}
          </dd>
          {invoice.dueAt && (
            <>
              <dt className="text-(--app-ink2)">{t('cr.orivoSign.due')}</dt>
              <dd className="m-0 text-right">{date(invoice.dueAt)}</dd>
            </>
          )}
          <dt className="text-(--app-ink2)">{t('cr.orivoSign.status')}</dt>
          <dd className="m-0 text-right">{t(`pay.${STATUS_KEYS[invoice.status]}`)}</dd>
        </dl>
      )}
      {invoice && area === 'admin' && invoice.status !== 'PAID' && (
        <div className="mt-2.5">
          <MarkAsPaidButton
            invoice={invoice}
            currency={cr.currency}
            project={`${cr.projectCode} "${cr.projectName}" · ${cr.code}`}
            onChanged={onInvoicePaid}
            t={t}
          />
        </div>
      )}
      {invoice && (
        <Link
          to={`/${area}/payments`}
          className="mt-2.5 inline-block text-[13px] font-semibold text-(--blue-600)"
        >
          {t('cr.orivoSign.payments')}
        </Link>
      )}
    </div>
  )
}
