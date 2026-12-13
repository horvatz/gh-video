// Bump the version if the provider, purpose or scope of consent changes.
export const policyVersion = 1
export const preferenceKey = 'ghv.youtube'
export const lifetimeDays = 180
const lifetime = lifetimeDays * 86400000

export type Choice = 'allow' | 'deny'
export type Preference = {
  version: number
  youtube: Choice
  decidedAt: number
}

export function expiresAt(preference: Preference) {
  return preference.decidedAt + lifetime
}

export function parsePreference(raw: string | null, now: number): Preference | null {
  if (!raw) return null
  try {
    const value = JSON.parse(raw)
    if (
      value?.version === policyVersion &&
      (value.youtube === 'allow' || value.youtube === 'deny') &&
      Number.isSafeInteger(value.decidedAt) &&
      value.decidedAt > 0 &&
      value.decidedAt <= now &&
      now < expiresAt(value)
    )
      return value
  } catch {
    // Invalid browser data never grants permission.
  }
  return null
}

export function readPreference() {
  try {
    const raw = localStorage.getItem(preferenceKey)
    const preference = parsePreference(raw, Date.now())
    if (raw !== null && !preference) localStorage.removeItem(preferenceKey)
    return preference
  } catch {
    return null
  }
}

export function savePreference(youtube: Choice) {
  const preference = { version: policyVersion, youtube, decidedAt: Date.now() }
  try {
    localStorage.setItem(preferenceKey, JSON.stringify(preference))
    return preference
  } catch {
    // Avoid leaving an earlier grant behind if replacement failed (e.g. quota).
    try {
      localStorage.removeItem(preferenceKey)
    } catch {
      /* Storage is disabled. */
    }
    return null
  }
}
