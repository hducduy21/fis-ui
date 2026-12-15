import type { TFn } from './i18n'

/** Filename from a `Content-Disposition` header (RFC 5987 `filename*` first), or the fallback. */
export function filenameFromDisposition(header: string | null | undefined, fallback: string): string {
  if (!header) return fallback
  const star = /filename\*\s*=\s*(?:UTF-8|utf-8)''([^;]+)/i.exec(header)
  if (star) {
    try {
      const name = decodeURIComponent(star[1].trim())
      if (name) return sanitize(name, fallback)
    } catch {
      /* fall through to the plain filename */
    }
  }
  const quoted = /filename\s*=\s*"([^"]+)"/i.exec(header)
  const plain = quoted ?? /filename\s*=\s*([^;]+)/i.exec(header)
  const name = plain?.[1]?.trim()
  return name ? sanitize(name, fallback) : fallback
}

/** Drops path parts so a header cannot choose a directory. */
function sanitize(name: string, fallback: string): string {
  const base = name.split(/[\\/]/).pop()?.trim()
  return base || fallback
}

/** Error `code` of a JSON error body that arrived as a blob (responseType: 'blob'). */
export async function codeFromErrorBody(data: unknown): Promise<string | undefined> {
  try {
    const text = data instanceof Blob ? await data.text() : typeof data === 'string' ? data : ''
    const parsed: unknown = JSON.parse(text)
    if (parsed && typeof parsed === 'object' && 'code' in parsed) {
      const code = (parsed as { code?: unknown }).code
      return typeof code === 'string' ? code : undefined
    }
  } catch {
    /* not JSON */
  }
  return undefined
}

const KNOWN_CODES = ['CONTRACT_NOT_FOUND', 'FORBIDDEN_ACCESS']

export function downloadErrorText(code: string | undefined, t: TFn): string {
  const known = code && KNOWN_CODES.includes(code) ? code : 'generic'
  return t(`contractView.downloadFile.errors.${known}`)
}
