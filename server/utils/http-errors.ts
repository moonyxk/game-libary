import { ProviderError } from '../services/provider-error'

interface DatabaseError {
  code?: string
  message?: string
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

  return (
    containsErrorCode(error, connectionCodes) ||
    (error instanceof Error &&
      /SUPABASE_URL|SUPABASE_SECRET_KEY/.test(error.message))
  )
}

export function throwDatabaseUnavailable(error: unknown): never {
  if (isDatabaseUnavailableError(error)) {
    throw createError({
      status: 503,
      statusText:
        'Supabase is unavailable or not configured. Check SUPABASE_URL and SUPABASE_SECRET_KEY.',
      data: {
        code: 'SUPABASE_UNAVAILABLE',
      },
    })
  }

  const candidate = error as DatabaseError
  if (
    candidate.code === 'PGRST205' ||
    candidate.code === 'PGRST202' ||
    candidate.code === 'PGRST204' ||
    candidate.code === '42P01' ||
    candidate.code === '42883' ||
    candidate.message?.includes('schema cache')
  ) {
    throw createError({
      status: 503,
      statusText:
        'The Supabase schema is not installed. Run every file in supabase/migrations in order in the SQL Editor.',
      data: {
        code: 'SUPABASE_SCHEMA_REQUIRED',
      },
    })
  }

  if (
    candidate.code === '401' ||
    candidate.code === 'PGRST301' ||
    candidate.message?.toLowerCase().includes('invalid api key') ||
    candidate.message?.toLowerCase().includes('jwt')
  ) {
    throw createError({
      status: 503,
      statusText:
        'Supabase rejected the server credentials. Rotate or replace SUPABASE_SECRET_KEY.',
      data: {
        code: 'SUPABASE_CREDENTIALS_REQUIRED',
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
