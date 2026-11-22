import type { MetadataPreview } from '../../shared/schemas/game'
import { fetchJson, ProviderError } from './provider-error'

interface SteamAppDetailsResponse {
  [appId: string]: {
    success?: boolean
    data?: {
      type?: string
      name?: string
      short_description?: string
      header_image?: string
    }
  }
}

export async function previewSteamGame(appId: string): Promise<MetadataPreview> {
  const url = new URL('https://store.steampowered.com/api/appdetails')
  url.searchParams.set('appids', appId)
  url.searchParams.set('cc', 'us')
  url.searchParams.set('l', 'english')

  const response = await fetchJson<SteamAppDetailsResponse>(
    'Steam',
    url.toString(),
  )
  const result = response[appId]

  if (!result?.success || !result.data?.name || !result.data.header_image) {
    throw new ProviderError(
      'NOT_FOUND',
      'Steam could not find a public game with this app ID.',
      404,
    )
  }

  return {
    platform: 'steam',
    externalId: appId,
    title: result.data.name.trim(),
    coverImageUrl: result.data.header_image,
    sourceUrl: `https://store.steampowered.com/app/${appId}`,
    description: result.data.short_description?.trim() || null,
    metadataSource: 'steam',
    igdbId: null,
    tags: [],
  }
}
