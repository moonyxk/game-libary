interface FetchErrorLike {
  data?: {
    statusText?: string
    message?: string
  }
  statusText?: string
  message?: string
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'The request failed. Please try again.',
) {
  const candidate = error as FetchErrorLike
  return (
    candidate.data?.statusText ||
    candidate.data?.message ||
    candidate.statusText ||
    candidate.message ||
    fallback
  )
}
