import { createClient } from '@supabase/supabase-js'

export interface SupabaseGameRow {
  id: string
  platform: 'steam' | 'roblox'
  external_id: string
  title: string
  cover_image_url: string
  source_url: string
  description: string | null
  metadata_source: 'steam' | 'roblox' | 'igdb' | 'manual'
  igdb_id: string | null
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

export interface SupabaseWebsiteRow {
  id: string
  title: string
  url: string
  description: string | null
  category: string | null
  favicon_url: string | null
  created_at: string
  updated_at: string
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
