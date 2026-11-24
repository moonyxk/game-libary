import { createClient } from '@supabase/supabase-js'

export interface SupabaseGameRow {
  id: string
  platform: 'steam' | 'roblox' | 'website'
  external_id: string
  title: string
  cover_image_url: string
  source_url: string
  description: string | null
  metadata_source: 'steam' | 'roblox' | 'igdb' | 'manual'
  igdb_id: string | null
  click_count: number
  created_at: string
  updated_at: string
  game_tags?: Array<{
    tag: {
      id: string
      name: string
      normalized_name: string
    } | null
  }>
}

export interface SupabaseGameRequestRow {
  id: string
  platform: 'steam' | 'roblox'
  reference: string
  external_id: string
  roblox_id_type: 'place' | 'universe'
  note: string | null
  status: 'pending' | 'approved' | 'rejected'
  review_note: string | null
  approved_game_id: string | null
  created_at: string
  reviewed_at: string | null
}

let client: ReturnType<typeof createSupabaseClient> | undefined

function createSupabaseClient() {
  const url = process.env.SUPABASE_URL
  const secretKey = process.env.SUPABASE_SECRET_KEY

  if (!url || !secretKey) {
    throw new Error(
      'SUPABASE_URL and SUPABASE_SECRET_KEY are required for database access.',
    )
  }

  return createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        'X-Client-Info': 'game-library/server',
      },
    },
  })
}

export function useSupabase() {
  client ??= createSupabaseClient()
  return client
}

export function throwSupabaseError(error: unknown): never {
  if (
    error &&
    typeof error === 'object' &&
    'message' in error &&
    typeof error.message === 'string'
  ) {
    throw Object.assign(new Error(error.message), error)
  }

  throw error
}
