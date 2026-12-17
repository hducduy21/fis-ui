const KEY = 'orivo.googleConsent'

export const PRIVACY_POLICY_NOT_ACCEPTED = 'PRIVACY_POLICY_NOT_ACCEPTED'

/** Stores the sign-in page checkbox before the Google redirect (survives the OAuth round trip). */
export function saveGoogleConsent(accepted: boolean): void {
  sessionStorage.setItem(KEY, accepted ? '1' : '0')
}

/** Reads and clears the stored choice; absent means not accepted. */
export function takeGoogleConsent(): boolean {
  const accepted = sessionStorage.getItem(KEY) === '1'
  sessionStorage.removeItem(KEY)
  return accepted
}
