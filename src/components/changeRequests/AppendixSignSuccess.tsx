import type { ChangeRequestDetail } from '../../api/types'
import type { TFn } from '../../data/i18n'
import { formatMoney } from '../../data/money'

/**
 * Shown after the owner signed the appendix (BUG-127): same pattern as the main-contract
 * `sign/SignSuccessPanel` (check icon, title, next step), with appendix wording.
 */
export function AppendixSignSuccess({ cr, t }: { cr: ChangeRequestDetail; t: TFn }) {
  const next =
    cr.deposit != null && cr.deposit > 0
      ? t('cr.sign.successNext', { amount: formatMoney(cr.deposit, cr.currency) })
      : t('cr.sign.successNextNoAmount')
  return (
    <div role="status" data-testid="appendix-sign-success" className="flex flex-col items-start gap-3.5">
      <span
        aria-hidden="true"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-[#10b981] text-v2-solid"
      >
        <svg
          viewBox="0 0 24 24"
          width="28"
          height="28"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </span>
      <h2 className="m-0 text-[22px] leading-[1.3] font-bold tracking-[-0.02em] text-v2-ink">
        {t('cr.sign.successTitle')}
      </h2>
      <p className="m-0 text-v2-ink2">{next}</p>
    </div>
  )
}
