import { ProviderError } from '../services/provider-error'

interface DatabaseError {
  code?: string
  cause?: {
    code?: string
  }
}

export function isUniqueConstraintError(error: unknown) {
  const candidate = error as DatabaseError
  return candidate.code === '23505' || candidate.cause?.code === '23505'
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
