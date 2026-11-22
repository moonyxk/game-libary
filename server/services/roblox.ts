import type { MetadataPreview } from '../../shared/schemas/game'
import type { RobloxIdType } from '../../shared/utils/provider-reference'
import { fetchJson, ProviderError } from './provider-error'

interface RobloxUniverseResponse {
  universeId?: number
}

interface RobloxGameResponse {
  data?: Array<{
    id?: number
    rootPlaceId?: number
    name?: string
    description?: string
  }>
}

interface RobloxThumbnailResponse {
  data?: Array<{
    state?: string
    imageUrl?: string
  }>
}

async function resolveUniverseId(placeId: string) {
  const response = await fetchJson<RobloxUniverseResponse>(
    'Roblox',
    `https://apis.roblox.com/universes/v1/places/${placeId}/universe`,
  )

  if (!response.universeId) {
    throw new ProviderError(
      'NOT_FOUND',
      'Roblox could not map this place to an experience.',
      404,
    )
  }

  return String(response.universeId)
}

export async function previewRobloxGame(
  id: string,
  idType: RobloxIdType,
): Promise<MetadataPreview> {
  const universeId = idType === 'place' ? await resolveUniverseId(id) : id
  const [detailsResponse, thumbnailResponse] = await Promise.all([
    fetchJson<RobloxGameResponse>(
      'Roblox',
      `https://games.roblox.com/v1/games?universeIds=${universeId}`,
    ),
    fetchJson<RobloxThumbnailResponse>(
      'Roblox',
      `https://thumbnails.roblox.com/v1/games/icons?universeIds=${universeId}&returnPolicy=PlaceHolder&size=512x512&format=Png&isCircular=false`,
    ),
  ])

  const game = detailsResponse.data?.[0]
  const imageUrl = thumbnailResponse.data?.find(
    (thumbnail) => thumbnail.state === 'Completed' && thumbnail.imageUrl,
  )?.imageUrl

  if (!game?.name || !game.rootPlaceId || !imageUrl) {
    throw new ProviderError(
      'NOT_FOUND',
      'Roblox could not return complete public metadata for this experience.',
      404,
    )
  }

  return {
    platform: 'roblox',
    externalId: String(game.id ?? universeId),
    title: game.name.trim(),
    coverImageUrl: imageUrl,
    sourceUrl: `https://www.roblox.com/games/${game.rootPlaceId}`,
    description: game.description?.trim() || null,
    metadataSource: 'roblox',
    igdbId: null,
    tags: [],
  }
}
