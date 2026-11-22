import { ProviderError } from '../services/provider-error'

interface DatabaseError {
  code?: string
  cause?: {
    code?: string
  }
  errors?: unknown[]
}

function containsErrorCode(error: unknown, codes: Set<string>): boolean {
  if (!error || typeof error !== 'object') {
    return false
  }

  const candidate = error as DatabaseError
  return (
    Boolean(candidate.code && codes.has(candidate.code)) ||
    Boolean(candidate.cause?.code && codes.has(candidate.cause.code)) ||
    Boolean(candidate.errors?.some((nested) => containsErrorCode(nested, codes)))
  )
}

export function isUniqueConstraintError(error: unknown) {
  return containsErrorCode(error, new Set(['23505']))
}

export function isDatabaseUnavailableError(error: unknown) {
  const connectionCodes = new Set([
    'ECONNREFUSED',
    'ECONNRESET',
    'EHOSTUNREACH',
    'ENETUNREACH',
    'ENOTFOUND',
    'ETIMEDOUT',
  ])

  return containsErrorCode(error, connectionCodes)
}

export function throwDatabaseUnavailable(error: unknown): never {
  if (isDatabaseUnavailableError(error)) {
    throw createError({
      status: 503,
      statusText:
        'Database unavailable. Start PostgreSQL and apply the migrations, then try again.',
      data: {
        code: 'DATABASE_UNAVAILABLE',
      },
    })
  }

  throw error
}

export function throwProviderError(error: unknown): never {
  if (error instanceof ProviderError) {
    throw createError({
      status: error.statusCode,
      statusText: error.message,
      data: {
        code: error.code,
      },
    })
  }

  throw error
}
