import type { MetadataPlatform } from '../schemas/game'

export type RobloxIdType = 'place' | 'universe'

export interface ParsedProviderReference {
  platform: MetadataPlatform
  id: string
  robloxIdType?: RobloxIdType
}

const numericIdPattern = /^\d{1,20}$/

export function parseProviderReference(
  platform: MetadataPlatform,
  value: string,
  robloxIdType: RobloxIdType = 'place',
): ParsedProviderReference {
  const reference = value.trim()

  if (numericIdPattern.test(reference)) {
    return {
      platform,
      id: reference,
      robloxIdType: platform === 'roblox' ? robloxIdType : undefined,
    }
  }

  let url: URL
  try {
    url = new URL(reference)
  } catch {
    throw new TypeError('Enter a valid numeric ID or supported store URL.')
  }

  const hostname = url.hostname.toLowerCase().replace(/^www\./, '')

  if (platform === 'steam') {
    if (hostname !== 'store.steampowered.com') {
      throw new TypeError('Only Steam Store game URLs are supported.')
    }

    const id = url.pathname.match(/^\/app\/(\d{1,20})(?:\/|$)/)?.[1]
    if (!id) {
      throw new TypeError('The Steam URL must contain /app/<app-id>.')
    }

    return { platform, id }
  }

  if (hostname !== 'roblox.com') {
    throw new TypeError('Only Roblox experience URLs are supported.')
  }

  const id = url.pathname.match(/^\/games\/(\d{1,20})(?:\/|$)/)?.[1]
  if (!id) {
    throw new TypeError('The Roblox URL must contain /games/<place-id>.')
  }

  return { platform, id, robloxIdType: 'place' }
}

export function normalizeTagName(value: string) {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase('en')
}

export function normalizeUniqueTagNames(values: string[]) {
  const normalized = new Set<string>()
  const result: string[] = []

  for (const value of values) {
    const name = value.trim().replace(/\s+/g, ' ')
    const key = normalizeTagName(name)
    if (!name || normalized.has(key)) {
      continue
    }

    normalized.add(key)
    result.push(name)
  }

  return result
}
