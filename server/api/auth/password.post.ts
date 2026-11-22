import { passwordLoginSchema } from '../../../shared/schemas/auth'

const attempts = new Map<string, { count: number; resetAt: number }>()
const windowMs = 10 * 60 * 1_000
const maxAttempts = 5

function consumeAttempt(key: string) {
  const now = Date.now()
  const current = attempts.get(key)

  if (!current || current.resetAt <= now) {
    attempts.set(key, { count: 1, resetAt: now + windowMs })
    return 1
  }

  current.count += 1
  return current.count
}

function cleanupAttempts() {
  const now = Date.now()
  for (const [key, value] of attempts) {
    if (value.resetAt <= now) {
      attempts.delete(key)
    }
  }
}

export default defineEventHandler(async (event) => {
  const { password } = await readValidatedBody(event, passwordLoginSchema.parse)
  const expected = requireAdminPassword()
  const remoteAddress =
    getRequestIP(event, { xForwardedFor: true }) || 'unknown'

  cleanupAttempts()
  if (!passwordsMatch(password, expected)) {
    const count = consumeAttempt(remoteAddress)
    if (count >= maxAttempts) {
      throw createError({
        status: 429,
        statusText: 'Too many login attempts. Try again later.',
      })
    }

    throw createError({
      status: 401,
      statusText: 'Incorrect admin password.',
    })
  }

  attempts.delete(remoteAddress)
  await replaceUserSession(event, {
    user: {
      id: 'password-admin',
      name: 'Admin',
      isAdmin: true,
    },
    loggedInAt: new Date().toISOString(),
  })

  return { ok: true }
})
