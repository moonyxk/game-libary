import type {
  CreateGameRequestInput,
  GameRequest,
  GameRequestStatus,
  RejectGameRequestInput,
} from '../../shared/schemas/game-request'
import type { CreateGameInput } from '../../shared/schemas/game'
import {
  throwSupabaseError,
  useSupabase,
  type SupabaseGameRequestRow,
} from '../database/supabase'

function toGameRequest(row: SupabaseGameRequestRow): GameRequest {
  return {
    id: row.id,
    platform: row.platform,
    reference: row.reference,
    externalId: row.external_id,
    robloxIdType: row.roblox_id_type,
    note: row.note,
    status: row.status,
    reviewNote: row.review_note,
    approvedGameId: row.approved_game_id,
    createdAt: row.created_at,
    reviewedAt: row.reviewed_at,
  }
}

export async function createGameRequest(
  input: CreateGameRequestInput,
  externalId: string,
) {
  const { data, error } = await useSupabase()
    .from('game_requests')
    .insert({
      platform: input.platform,
      reference: input.reference,
      external_id: externalId,
      roblox_id_type: input.robloxIdType,
      note: input.note || null,
    })
    .select()
    .single()

  if (error) {
    throwSupabaseError(error)
  }

  return toGameRequest(data as SupabaseGameRequestRow)
}

export async function hasGameReference(
  platform: CreateGameRequestInput['platform'],
  externalId: string,
) {
  const { data, error } = await useSupabase()
    .from('games')
    .select('external_id,source_url')
    .eq('platform', platform)

  if (error) {
    throwSupabaseError(error)
  }

  return (data ?? []).some((game) => {
    if (game.external_id === externalId) return true
    if (platform !== 'roblox') return false

    try {
      const placeId = new URL(game.source_url).pathname.match(
        /^\/games\/(\d+)/,
      )?.[1]
      return placeId === externalId
    } catch {
      return false
    }
  })
}

export async function listGameRequests() {
  const { data, error } = await useSupabase()
    .from('game_requests')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200)

  if (error) {
    throwSupabaseError(error)
  }

  return (data ?? []).map(row =>
    toGameRequest(row as SupabaseGameRequestRow),
  )
}

export async function getGameRequest(id: string) {
  const { data, error } = await useSupabase()
    .from('game_requests')
    .select('*')
    .eq('id', id)
    .maybeSingle()

  if (error) {
    throwSupabaseError(error)
  }

  return data
    ? toGameRequest(data as SupabaseGameRequestRow)
    : null
}

export async function approveGameRequest(
  id: string,
  input: CreateGameInput,
) {
  const { data, error } = await useSupabase().rpc('approve_game_request', {
    p_request_id: id,
    p_game: {
      ...input,
      external_id: input.externalId,
      cover_image_url: input.coverImageUrl,
      source_url: input.sourceUrl,
      metadata_source: input.metadataSource,
      igdb_id: input.igdbId,
    },
  })

  if (error) {
    throwSupabaseError(error)
  }
  if (typeof data !== 'string') {
    return null
  }

  return data
}

export async function rejectGameRequest(
  id: string,
  input: RejectGameRequestInput,
) {
  const { data, error } = await useSupabase()
    .from('game_requests')
    .update({
      status: 'rejected' satisfies GameRequestStatus,
      review_note: input.reason || null,
      reviewed_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('status', 'pending')
    .select('*')
    .maybeSingle()

  if (error) {
    throwSupabaseError(error)
  }

  return data
    ? toGameRequest(data as SupabaseGameRequestRow)
    : null
}
