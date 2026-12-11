import { Link, useSearchParams } from 'react-router-dom'
import type { TFn } from '../../data/i18n'
import { PayOsReturnLayout, payOsBodyClass, payOsButtonClass } from './PayOsReturnLayout'

export function PayOsCancel({ t }: { t: TFn }) {
  const [params] = useSearchParams()
  const orderCode = params.get('orderCode')
  return (
    <PayOsReturnLayout
      tone="danger"
      title={t('pay.return_cancelTitle')}
      orderLine={orderCode ? t('pay.return_order', { n: orderCode }) : null}
    >
      <p className={payOsBodyClass}>{t('pay.return_cancelBody')}</p>
      <Link to="/app/payments" replace className={payOsButtonClass}>
        {t('pay.return_backToPayments')}
      </Link>
    </PayOsReturnLayout>
  )
}
