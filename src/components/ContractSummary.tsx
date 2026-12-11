import type { ContractInfo } from '../api/types'
import type { TFn } from '../data/i18n'
import { formatCalendarDate } from '../data/utils'

interface Props {
  contract: ContractInfo | null | undefined
  t: TFn
  className?: string
}

/** Contract number and sign date; renders nothing until a contract record exists. */
export function ContractSummary({ contract, t, className = '' }: Props) {
  if (!contract) return null

  return (
    <dl className={`m-0 flex flex-wrap gap-x-8 gap-y-2 ${className}`}>
      <div>
        <dt className="text-[11.5px] font-semibold tracking-wider text-(--app-ink2) uppercase">
          {t('detail.contractInfo.number')}
        </dt>
        <dd className="m-0 text-sm font-semibold break-all text-(--app-ink)">{contract.number}</dd>
      </div>
      <div>
        <dt className="text-[11.5px] font-semibold tracking-wider text-(--app-ink2) uppercase">
          {t('detail.contractInfo.signDate')}
        </dt>
        <dd className="m-0 text-sm text-(--app-ink)">{formatCalendarDate(contract.signDate)}</dd>
      </div>
    </dl>
  )
}
