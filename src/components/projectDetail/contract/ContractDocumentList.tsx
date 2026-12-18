import type { ContractDocument } from '../../../api/types'
import {
  DOCUMENT_STATUS_COLOR,
  DOCUMENT_STATUS_ICON,
  documentKey,
} from '../../../data/contractDocuments'
import type { TFn } from '../../../data/i18n'
import { parseServerDate } from '../../../data/serverDate'
import { formatUiDate } from '../../../data/utils'

interface Props {
  docs: ContractDocument[]
  selected: string
  onSelect: (key: string) => void
  t: TFn
}

/** Main contract first, then the appendices; the selected row is `aria-current`. */
export function ContractDocumentList({ docs, selected, onSelect, t }: Props) {
  return (
    <ul
      aria-label={t('contractDocs.list')}
      className="m-0 flex list-none flex-col gap-2 p-0 lg:max-h-[640px] lg:overflow-y-auto"
    >
      {docs.map((doc) => {
        const key = documentKey(doc)
        const color = DOCUMENT_STATUS_COLOR[doc.status]
        const on = key === selected
        return (
          <li key={key}>
            <button
              type="button"
              aria-current={on}
              onClick={() => onSelect(key)}
              className={`flex w-full cursor-pointer flex-col items-start gap-1 rounded-lg border border-solid px-3 py-2.5 text-left ${
                on
                  ? 'border-(--blue-600) bg-(--app-bg)'
                  : 'border-(--app-border) bg-(--app-surface)'
              }`}
            >
              <span className="text-[13.5px] font-semibold wrap-anywhere text-(--app-ink)">
                {doc.type === 'CONTRACT'
                  ? t('contractDocs.main')
                  : `${t('contractDocs.appendix')} ${doc.code ?? ''}${doc.title ? `: ${doc.title}` : ''}`}
              </span>
              {doc.type === 'CONTRACT' && doc.code && (
                <span className="font-mono text-[11.5px] text-(--app-ink3)">{doc.code}</span>
              )}
              {doc.generatedAt && (
                <span className="text-[12px] text-(--app-ink3)">
                  {formatUiDate(parseServerDate(doc.generatedAt), t)}
                </span>
              )}
              <span className="text-[12px] font-semibold" style={{ color }}>
                <span aria-hidden="true">{DOCUMENT_STATUS_ICON[doc.status]} </span>
                {t(`contractDocs.status.${doc.status}`)}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
