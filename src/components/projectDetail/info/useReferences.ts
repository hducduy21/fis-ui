import { useCallback, useEffect, useRef, useState } from 'react'
import { projectsApi } from '../../../api/projects'
import type { ProjectReferenceResponse } from '../../../api/types'
import type { TFn } from '../../../data/i18n'
import { referenceUploadErrorMessage } from '../../../data/uploadErrors'
import { base64ToBlob, mimeTypeForReference } from '../../../data/utils'
import { useAsync } from '../../../hooks/useAsync'

const ALLOWED_REF_TYPES = ['image/png', 'image/jpeg', 'application/pdf']
const MAX_REF_FILE_SIZE = 20 * 1024 * 1024
const MAX_REF_FILES = 6

export interface References {
  list: ProjectReferenceResponse[] | null
  loading: boolean
  opening: Set<string>
  uploading: boolean
  uploadError: string
  open: (refId: string) => Promise<void>
  add: (files: FileList | null) => Promise<void>
}

/** Reference files of a project: list, open in a new tab, upload (US-79; moved out of the screen). */
export function useReferences(projectId: string, t: TFn): References {
  const { data, loading, refetch } = useAsync(() => projectsApi.references(projectId), [projectId])
  const [opening, setOpening] = useState<Set<string>>(new Set())
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  const open = useCallback(
    async (refId: string) => {
      setOpening((prev) => new Set(prev).add(refId))
      try {
        const result = await projectsApi.reference(projectId, refId)
        const ref = result.data
        if (result.success && ref?.content) {
          const blob = base64ToBlob(ref.content, mimeTypeForReference(ref.kind, ref.name))
          const blobUrl = URL.createObjectURL(blob)
          window.open(blobUrl, '_blank', 'noreferrer')
          setTimeout(() => URL.revokeObjectURL(blobUrl), 10000)
        }
      } finally {
        setOpening((prev) => {
          const next = new Set(prev)
          next.delete(refId)
          return next
        })
      }
    },
    [projectId],
  )

  const add = useCallback(
    async (incoming: FileList | null) => {
      if (!incoming || incoming.length === 0) return
      setUploadError('')
      const files = Array.from(incoming)
      if (files.length > MAX_REF_FILES) {
        setUploadError(t('newp_extra.fileMaxError', { n: MAX_REF_FILES }))
        return
      }
      for (const file of files) {
        if (file.size === 0) return setUploadError(t('newp_extra.fileEmptyError'))
        if (!ALLOWED_REF_TYPES.includes(file.type))
          return setUploadError(t('newp_extra.fileTypeError'))
        if (file.size > MAX_REF_FILE_SIZE) return setUploadError(t('newp_extra.fileSizeError'))
      }
      setUploading(true)
      try {
        const result = await projectsApi.addReferences(projectId, files)
        if (result.success) refetch()
        else setUploadError(t('uploadErrors.reference.generic'))
      } catch (err) {
        setUploadError(referenceUploadErrorMessage(err, t))
      } finally {
        setUploading(false)
      }
    },
    [projectId, refetch, t],
  )

  return { list: data, loading, opening, uploading, uploadError, open, add }
}

/** Keeps an error message in view: the files card sits below the fold on a tall page (BUG-077). */
export function useScrollIntoView(active: string) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (active) ref.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' })
  }, [active])
  return ref
}
