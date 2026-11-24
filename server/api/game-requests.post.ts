import { createGameRequestSchema } from '../../shared/schemas/game-request'
import { parseProviderReference } from '../../shared/utils/provider-reference'
import {
  createGameRequest,
  hasGameReference,
} from '../repositories/game-requests'

const submissions = new Map<string, { count: number; resetAt: number }>()
const submissionWindowMs = 60 * 60 * 1_000
const maxSubmissions = 5

function consumeSubmission(remoteAddress: string) {
  const now = Date.now()
  const current = submissions.get(remoteAddress)

  if (!current || current.resetAt <= now) {
    submissions.set(remoteAddress, {
      count: 1,
      resetAt: now + submissionWindowMs,
    })
    return 1
  }

  current.count += 1
  return current.count
}

function cleanupSubmissions() {
  const now = Date.now()
  for (const [key, value] of submissions) {
    if (value.resetAt <= now) {
      submissions.delete(key)
    }
  }
}

export default defineEventHandler(async (event) => {
  const input = await readValidatedBody(event, createGameRequestSchema.parse)
  const parsed = (() => {
    try {
      return parseProviderReference(
        input.platform,
        input.reference,
        input.robloxIdType,
      )
    } catch (error) {
      throw createError({
        status: 422,
        statusText: error instanceof Error
          ? error.message
          : 'The game reference is invalid.',
      })
    }
  })()
  const remoteAddress =
    getRequestIP(event, { xForwardedFor: true }) || 'unknown'

  cleanupSubmissions()
  if (consumeSubmission(remoteAddress) > maxSubmissions) {
    throw createError({
      status: 429,
      statusText: 'Too many requests. Try again later.',
    })
  }

  try {
    if (await hasGameReference(input.platform, parsed.id)) {
      throw createError({
        status: 409,
        statusText: 'This game is already in the library.',
      })
    }
    const request = await createGameRequest(input, parsed.id)
    setResponseStatus(event, 201)
    return request
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw createError({
        status: 409,
        statusText: 'This game already has a pending request.',
      })
    }
    throwDatabaseUnavailable(error)
  }
})
