import { useState } from 'react'
import { changeRequestsApi } from '../../api/changeRequests'
import type { ChangeRequestAttachment } from '../../api/types'
import { codeFromErrorBody } from '../../data/contractDownload'
import { errorCodeOf } from '../../data/authRules'
import type { TFn } from '../../data/i18n'
import { Card } from '../shared'
import { Card as V2Card } from '../ui'

/** The only types a blob URL may carry: it runs in this origin, so nothing scriptable. */
const SAFE_TYPES = ['image/png', 'image/jpeg', 'application/pdf']
const KNOWN_CODES = ['CHANGE_REQUEST_ATTACHMENT_NOT_FOUND', 'STORAGE_OBJECT_NOT_FOUND']
const BUTTON =
  'inline-flex min-h-11 cursor-pointer items-center rounded-[7px] border border-(--app-border) bg-transparent px-3 py-1.5 font-[inherit] text-[12.5px] font-semibold text-(--blue-600) disabled:cursor-default disabled:opacity-60'

function sizeText(bytes: number): string {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** Attachments are fetched with the Authorization header and handed over as blob URLs. */
export function ChangeRequestAttachments({
  crId,
  attachments,
  t,
  v2 = false,
}: {
  v2?: boolean
  crId: string
  attachments: ChangeRequestAttachment[]
  t: TFn
}) {
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function fetchFile(file: ChangeRequestAttachment, mode: 'open' | 'download') {
    setBusy(file.id)
    setError('')
    // Opened during the click: a tab opened after the request would be blocked as a popup.
    const tab = mode === 'open' ? window.open('', '_blank') : null
    if (tab) tab.opener = null
    try {
      const data = await changeRequestsApi.attachment(crId, file.id)
      const type = SAFE_TYPES.includes(file.contentType)
        ? file.contentType
        : 'application/octet-stream'
      const url = URL.createObjectURL(new Blob([data], { type }))
      if (tab) {
        tab.location.href = url
      } else {
        // Also the fallback when the browser refused the tab.
        const a = document.createElement('a')
        a.href = url
        a.download = file.name
        document.body.appendChild(a)
        a.click()
        a.remove()
      }
      // Long enough for the new tab to have read it.
      setTimeout(() => URL.revokeObjectURL(url), 60_000)
    } catch (err) {
      tab?.close()
      const blobBody = (err as { response?: { data?: unknown } }).response?.data
      const code = (await codeFromErrorBody(blobBody)) ?? errorCodeOf(err)
      setError(t(`cr.attachments.errors.${code && KNOWN_CODES.includes(code) ? code : 'generic'}`))
    } finally {
      setBusy(null)
    }
  }

  const body = (
    <>
      <h2
        className={
          v2
            ? 'm-0 mb-3.5 text-lg font-bold tracking-[-0.02em]'
            : 'mt-0 mb-3 text-sm font-semibold text-(--app-ink)'
        }
      >
        {t('cr.attachments.title')}
      </h2>
      {attachments.length === 0 ? (
        <p className="m-0 text-[13px] text-(--app-ink3)">{t('cr.attachments.empty')}</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {attachments.map((file) => (
            <li
              key={file.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-(--app-border) px-3 py-2"
            >
              <span className="min-w-0 flex-1 basis-40">
                <span className="block text-[13px] font-medium wrap-anywhere text-(--app-ink)">
                  {file.name}
                </span>
                <span className="text-[11.5px] text-(--app-ink2)">{sizeText(file.fileSize)}</span>
              </span>
              <span className="flex gap-2">
                <button
                  type="button"
                  className={BUTTON}
                  disabled={busy !== null}
                  onClick={() => void fetchFile(file, 'open')}
                  aria-label={t('cr.attachments.openFile', { name: file.name })}
                >
                  {t('cr.attachments.open')}
                </button>
                <button
                  type="button"
                  className={BUTTON}
                  disabled={busy !== null}
                  onClick={() => void fetchFile(file, 'download')}
                  aria-label={t('cr.attachments.downloadFile', { name: file.name })}
                >
                  {t('cr.attachments.download')}
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {error && (
        <div role="alert" className="mt-2 text-[12.5px] text-red-600">
          {error}
        </div>
      )}
    </>
  )
  return v2 ? <V2Card padded>{body}</V2Card> : <Card pad={20}>{body}</Card>
}
