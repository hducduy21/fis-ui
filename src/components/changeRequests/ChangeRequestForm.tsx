import { useRef, useState, type FormEvent } from 'react'
import { changeRequestsApi } from '../../api/changeRequests'
import {
  CR_DESCRIPTION_MAX,
  CR_FILE_ACCEPT,
  CR_TITLE_MAX,
  changeRequestFilesError,
  changeRequestSubmitErrors,
  textLength,
  validateChangeRequestText,
  type ChangeRequestSubmitErrors,
} from '../../data/changeRequest'
import type { TFn } from '../../data/i18n'
import { Button, Card } from '../shared'

interface Props {
  projectId: string
  t: TFn
  onCreated: (crId: string) => void
  onCancel: () => void
}

const INPUT =
  'box-border w-full rounded-lg border border-(--app-border) bg-(--app-bg) px-3 py-2 font-[inherit] text-[14px] text-(--app-ink)'
const LABEL = 'mb-1.5 block text-[12px] font-semibold text-(--app-ink2)'
const ERROR = 'mt-1 text-[12.5px] text-red-600'

export function ChangeRequestForm({ projectId, t, onCreated, onCancel }: Props) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<ChangeRequestSubmitErrors>({})
  const [busy, setBusy] = useState(false)
  // A rejected pick blocks sending until it is resolved, so files are never dropped unnoticed (BUG-088).
  const [pickError, setPickError] = useState<string | null>(null)
  const inFlight = useRef(false)
  const filesInput = useRef<HTMLInputElement>(null)
  const filesError = pickError ?? errors.files

  function addFiles(list: FileList | null) {
    if (!list?.length) return
    const incoming = Array.from(list)
    // A rejected pick leaves the files already chosen as they are.
    const problem = changeRequestFilesError([...files, ...incoming], t)
    if (!problem) setFiles([...files, ...incoming])
    setPickError(problem)
    setErrors((prev) => ({ ...prev, files: undefined }))
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (inFlight.current) return
    const invalid = validateChangeRequestText(title, description, t)
    setErrors(invalid)
    if (invalid.title || invalid.description) return
    if (pickError) {
      filesInput.current?.focus()
      return
    }
    inFlight.current = true
    setBusy(true)
    try {
      const result = await changeRequestsApi.create(projectId, {
        title: title.trim(),
        description: description.trim(),
        files,
      })
      if (result.success && result.data) onCreated(result.data.id)
      else setErrors({ form: t('cr.errors.generic') })
    } catch (err) {
      setErrors(changeRequestSubmitErrors(err, t))
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  return (
    <Card pad={24}>
      <form onSubmit={(e) => void submit(e)} noValidate className="flex flex-col gap-4">
        <p className="m-0 text-[13px] text-(--app-ink2)">{t('cr.form.intro')}</p>
        <div>
          <label htmlFor="cr-title" className={LABEL}>
            {t('cr.form.title')} *
          </label>
          <input
            id="cr-title"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              setErrors((prev) => ({ ...prev, title: undefined }))
            }}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? 'cr-title-error' : undefined}
            className={INPUT}
          />
          <div className="mt-1 flex justify-between gap-3">
            <span id="cr-title-error" className="text-[12.5px] text-red-600">
              {errors.title}
            </span>
            <span className="text-[11.5px] text-(--app-ink3) tabular-nums">
              {textLength(title)}/{CR_TITLE_MAX}
            </span>
          </div>
        </div>
        <div>
          <label htmlFor="cr-description" className={LABEL}>
            {t('cr.form.description')} *
          </label>
          <textarea
            id="cr-description"
            required
            rows={8}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value)
              setErrors((prev) => ({ ...prev, description: undefined }))
            }}
            aria-invalid={errors.description ? true : undefined}
            aria-describedby={errors.description ? 'cr-description-error' : undefined}
            className={`${INPUT} resize-y`}
          />
          <div className="mt-1 flex justify-between gap-3">
            <span id="cr-description-error" className="text-[12.5px] text-red-600">
              {errors.description}
            </span>
            <span className="text-[11.5px] text-(--app-ink3) tabular-nums">
              {textLength(description)}/{CR_DESCRIPTION_MAX}
            </span>
          </div>
        </div>
        <div>
          <label htmlFor="cr-files" className={LABEL}>
            {t('cr.form.files')}
          </label>
          <input
            id="cr-files"
            ref={filesInput}
            type="file"
            multiple
            accept={CR_FILE_ACCEPT}
            disabled={busy}
            onChange={(e) => {
              addFiles(e.target.files)
              e.target.value = ''
            }}
            aria-invalid={filesError ? true : undefined}
            aria-describedby={filesError ? 'cr-files-hint cr-files-error' : 'cr-files-hint'}
            className="block max-w-full text-[13px] text-(--app-ink2)"
          />
          <div id="cr-files-hint" className="mt-1 text-[11.5px] text-(--app-ink3)">
            {t('cr.form.filesHint')}
          </div>
          {filesError && (
            <div id="cr-files-error" role="alert" className={ERROR}>
              {filesError}
            </div>
          )}
          {pickError && (
            <div className="mt-1 flex flex-wrap items-center gap-2 text-[12.5px] text-(--app-ink2)">
              <span>{t('cr.form.pickRejected')}</span>
              <button
                type="button"
                disabled={busy}
                onClick={() => setPickError(null)}
                className="cursor-pointer border-none bg-transparent p-0 font-[inherit] text-[12.5px] font-semibold text-(--blue-600)"
              >
                {t('cr.form.dismissPick')}
              </button>
            </div>
          )}
          {files.length > 0 && (
            <ul className="m-0 mt-2 flex list-none flex-col gap-1.5 p-0">
              {files.map((file, index) => (
                <li
                  key={`${index}-${file.name}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-(--app-border) px-3 py-1.5 text-[13px] text-(--app-ink)"
                >
                  <span className="min-w-0 wrap-anywhere">{file.name}</span>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setFiles(files.filter((_, i) => i !== index))
                      setPickError(null)
                      setErrors((prev) => ({ ...prev, files: undefined }))
                    }}
                    aria-label={t('cr.form.removeFile', { name: file.name })}
                    className="cursor-pointer border-none bg-transparent font-[inherit] text-[12.5px] font-semibold text-(--blue-600)"
                  >
                    {t('cr.form.remove')}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {errors.form && (
          <div role="alert" className={ERROR}>
            {errors.form}
          </div>
        )}
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" kind="secondary" size="sm" onClick={onCancel} disabled={busy}>
            {t('cr.form.cancel')}
          </Button>
          <Button type="submit" size="sm" disabled={busy}>
            {busy ? t('cr.form.submitting') : t('cr.form.submit')}
          </Button>
        </div>
      </form>
    </Card>
  )
}
