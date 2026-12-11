import { Link, useSearchParams } from 'react-router-dom'
import type { TFn } from '../../data/i18n'
import { invoiceIdForOrder } from '../../data/payosOrders'
import { usePayOsInvoiceStatus } from '../../hooks/usePayOsInvoiceStatus'
import { PayOsReturnLayout, payOsBodyClass, payOsButtonClass } from './PayOsReturnLayout'

/**
 * PayOS return page (BUG-067). The redirect query (`status=PAID`, `code=00`) is not trusted:
 * the invoice is polled via `GET /api/invoices` and "paid" is shown only when it is PAID.
 */
export function PayOsSuccess({ t }: { t: TFn }) {
  const [params] = useSearchParams()
  const orderCode = params.get('orderCode')
  const invoiceId = invoiceIdForOrder(orderCode)
  const { state, invoice } = usePayOsInvoiceStatus(invoiceId)
  const orderLine = orderCode ? t('pay.return_order', { n: orderCode }) : null

  if (state === 'paid') {
    return (
      <PayOsReturnLayout tone="success" title={t('pay.return_paidTitle')} orderLine={orderLine}>
        <p className={payOsBodyClass}>
          {invoice
            ? t('pay.return_paidBody', { n: invoice.invoiceNumber })
            : t('pay.return_paidBodyGeneric')}
        </p>
        <Link to="/app/payments" replace className={payOsButtonClass}>
          {t('pay.return_backToPayments')}
        </Link>
      </PayOsReturnLayout>
    )
  }

  if (state === 'checking') {
    return (
      <PayOsReturnLayout
        tone="info"
        title={t('pay.return_checkingTitle')}
        orderLine={orderLine}
        busy
      >
        <p className={payOsBodyClass}>{t('pay.return_checkingBody')}</p>
      </PayOsReturnLayout>
    )
  }

  const timeout = state === 'timeout'
  return (
    <PayOsReturnLayout
      tone="warning"
      title={t(timeout ? 'pay.return_timeoutTitle' : 'pay.return_unknownTitle')}
      orderLine={orderLine}
    >
      <p className={payOsBodyClass}>
        {t(timeout ? 'pay.return_timeoutBody' : 'pay.return_unknownBody')}
      </p>
      <Link to="/app/payments" replace className={payOsButtonClass}>
        {t('pay.return_viewInvoice')}
      </Link>
    </PayOsReturnLayout>
  )
}
