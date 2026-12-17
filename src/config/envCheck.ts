/**
 * Build-time check of required VITE_* variables (BUG-070).
 * Used by vite.config.ts: `vite build` fails, `vite` dev only warns.
 * Pure function so it can be unit-tested without Vite.
 */
export const REQUIRED_ENV_VARS = ['VITE_API_BASE_URL', 'VITE_GOOGLE_CLIENT_ID'] as const

/** Unfilled template placeholders such as `<your-google-client-id>` count as missing. */
const PLACEHOLDER = /^<.*>$/

export function findMissingEnvVars(
  env: Record<string, string | undefined>,
  required: readonly string[] = REQUIRED_ENV_VARS,
): string[] {
  return required.filter((name) => {
    const value = env[name]?.trim() ?? ''
    return value === '' || PLACEHOLDER.test(value)
  })
}

export function formatMissingEnvMessage(missing: readonly string[]): string {
  return (
    `Missing or empty required env var(s): ${missing.join(', ')}. ` +
    'Set them in orivo-ui/.env (cp .env.example .env) or pass them as environment/build args.'
  )
}

/**
 * Throws in build mode, warns in dev mode. Returns the missing names.
 */
export function checkRequiredEnv(
  env: Record<string, string | undefined>,
  command: 'build' | 'serve',
  warn: (message: string) => void = console.warn,
): string[] {
  const missing = findMissingEnvVars(env)
  if (missing.length === 0) return missing
  const message = formatMissingEnvMessage(missing)
  if (command === 'build') throw new Error(`[env-check] ${message}`)
  warn(`[env-check] WARNING: ${message} The app will not work correctly.`)
  return missing
}
