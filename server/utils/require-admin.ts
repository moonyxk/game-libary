import type { H3Event } from 'h3'

export async function requireAdmin(event: H3Event) {
  const session = await requireUserSession(event)

  if (session.user?.isAdmin !== true) {
    throw createError({
      status: 403,
      statusText: 'Administrator access is required.',
    })
  }

  return session
}
