import { createHash, timingSafeEqual } from 'node:crypto'

export function passwordsMatch(candidate: string, expected: string) {
  const candidateHash = createHash('sha256').update(candidate).digest()
  const expectedHash = createHash('sha256').update(expected).digest()
  return timingSafeEqual(candidateHash, expectedHash)
}

export function requireAdminPassword() {
  const password = useRuntimeConfig().adminPassword

  if (!password) {
    throw createError({
      status: 503,
      statusText: 'Admin login is not configured.',
    })
  }

  return password
}
