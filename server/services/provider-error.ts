export type ProviderErrorCode =
  | 'NOT_FOUND'
  | 'UNAVAILABLE'
  | 'RATE_LIMITED'
  | 'MISCONFIGURED'

export class ProviderError extends Error {
  constructor(
    public readonly code: ProviderErrorCode,
    message: string,
    public readonly statusCode = 502,
    options?: ErrorOptions,
  ) {
    super(message, options)
    this.name = 'ProviderError'
  }
}

export function providerErrorFromResponse(
  provider: string,
  response: Response,
): ProviderError {
  if (response.status === 404) {
    return new ProviderError(
      'NOT_FOUND',
      `${provider} could not find this game.`,
      404,
    )
  }

  if (response.status === 429) {
    return new ProviderError(
      'RATE_LIMITED',
      `${provider} is rate limiting requests. Try again shortly.`,
      429,
    )
  }

  return new ProviderError(
    'UNAVAILABLE',
    `${provider} is temporarily unavailable (${response.status}).`,
  )
}

export async function fetchJson<T>(
  provider: string,
  url: string,
  init: RequestInit = {},
): Promise<T> {
  let response: Response

  try {
    response = await fetch(url, {
      ...init,
      signal: init.signal ?? AbortSignal.timeout(12_000),
    })
  } catch (cause) {
    throw new ProviderError(
      'UNAVAILABLE',
      `${provider} did not respond in time.`,
      502,
      { cause },
    )
  }

  if (!response.ok) {
    throw providerErrorFromResponse(provider, response)
  }

  try {
    return (await response.json()) as T
  } catch (cause) {
    throw new ProviderError(
      'UNAVAILABLE',
      `${provider} returned an invalid response.`,
      502,
      { cause },
    )
  }
}
