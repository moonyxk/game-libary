import type { GamePlatform } from '../../shared/schemas/game'
import { fetchJson, ProviderError } from './provider-error'

interface IgdbTokenResponse {
  access_token?: string
  expires_in?: number
}

interface IgdbGameResponse {
  id?: number
  name?: string
  summary?: string
  url?: string
  cover?: {
    image_id?: string
  }
}

interface CachedToken {
  value: string
  expiresAt: number
}

export interface IgdbSearchResult {
  id: string
  title: string
  description: string | null
  sourceUrl: string | null
  coverImageUrl: string | null
  platform: GamePlatform | null
}

let token: CachedToken | undefined

function getIgdbCredentials() {
  const config = useRuntimeConfig()
  const clientId = config.igdb.clientId
  const clientSecret = config.igdb.clientSecret

  if (!clientId || !clientSecret) {
    throw new ProviderError(
      'MISCONFIGURED',
      'IGDB is not configured. Add the IGDB client ID and secret.',
      503,
    )
  }

  return { clientId, clientSecret }
}

async function getIgdbToken() {
  const { clientId, clientSecret } = getIgdbCredentials()

  if (token && token.expiresAt > Date.now() + 30_000) {
    return { clientId, token: token.value }
  }

  const url = new URL('https://id.twitch.tv/oauth2/token')
  url.searchParams.set('client_id', clientId)
  url.searchParams.set('client_secret', clientSecret)
  url.searchParams.set('grant_type', 'client_credentials')

  const response = await fetchJson<IgdbTokenResponse>(
    'Twitch / IGDB',
    url.toString(),
    { method: 'POST' },
  )

  if (!response.access_token) {
    throw new ProviderError(
      'MISCONFIGURED',
      'Twitch did not return an IGDB access token.',
      503,
    )
  }

  token = {
    value: response.access_token,
    expiresAt: Date.now() + (response.expires_in ?? 3_600) * 1_000,
  }

  return { clientId, token: token.value }
}

export async function searchIgdbGames(
  query: string,
): Promise<IgdbSearchResult[]> {
  const { clientId, token: accessToken } = await getIgdbToken()
  const search = JSON.stringify(query)
  const games = await fetchJson<IgdbGameResponse[]>(
    'IGDB',
    'https://api.igdb.com/v4/games',
    {
      method: 'POST',
      headers: {
        'Client-ID': clientId,
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
      body: [
        `search ${search};`,
        'fields name, summary, url, cover.image_id, platforms.slug;',
        'where category = (0, 8, 9, 10, 11);',
        'limit 10;',
      ].join('\n'),
    },
  )

  return games.flatMap((game) => {
    if (!game.id || !game.name) {
      return []
    }

    return [
      {
        id: String(game.id),
        title: game.name,
        description: game.summary?.trim() || null,
        sourceUrl: game.url || null,
        coverImageUrl: game.cover?.image_id
          ? `https://images.igdb.com/igdb/image/upload/t_cover_big/${game.cover.image_id}.jpg`
          : null,
        platform: null,
      },
    ]
  })
}
