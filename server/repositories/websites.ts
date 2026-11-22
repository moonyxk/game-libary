import type {
  CreateWebsiteInput,
  PaginatedWebsites,
  UpdateWebsiteInput,
  Website,
  WebsiteListQuery,
} from '../../shared/schemas/website'
import { normalizeWebsiteUrl } from '../../shared/utils/website'
import {
  throwSupabaseError,
  useSupabase,
  type SupabaseWebsiteRow,
} from '../database/supabase'

function toWebsite(row: SupabaseWebsiteRow): Website {
  return {
    id: row.id,
    title: row.title,
    url: row.url,
    description: row.description,
    category: row.category,
    faviconUrl: row.favicon_url,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function escapePostgrestPattern(value: string) {
  return value.replaceAll('\\', '\\\\').replaceAll('%', '\\%').replaceAll(',', '\\,')
}

function toPayload(input: CreateWebsiteInput | UpdateWebsiteInput) {
  return {
    title: input.title,
    url: normalizeWebsiteUrl(input.url),
    description: input.description || null,
    category: input.category || null,
    favicon_url: input.faviconUrl || null,
  }
}

export async function listWebsites(
  query: WebsiteListQuery,
): Promise<PaginatedWebsites> {
  let request = useSupabase().from('websites').select('*', { count: 'exact' })

  if (query.query) {
    const pattern = `%${escapePostgrestPattern(query.query)}%`
    request = request.or(
      `title.ilike.${pattern},description.ilike.${pattern},category.ilike.${pattern}`,
    )
  }

  const offset = (query.page - 1) * query.limit
  const { data, error, count } = await request
    .order(query.sort === 'title' ? 'title' : 'created_at', {
      ascending: query.sort === 'title',
    })
    .range(offset, offset + query.limit - 1)

  if (error) {
    throwSupabaseError(error)
  }

  const total = count ?? 0
  return {
    items: ((data ?? []) as SupabaseWebsiteRow[]).map(toWebsite),
    total,
    page: query.page,
    limit: query.limit,
    hasMore: offset + (data?.length ?? 0) < total,
  }
}

export async function createWebsite(input: CreateWebsiteInput) {
  const { data, error } = await useSupabase()
    .from('websites')
    .insert(toPayload(input))
    .select('*')
    .single()

  if (error) {
    throwSupabaseError(error)
  }
  return toWebsite(data as SupabaseWebsiteRow)
}

export async function updateWebsite(id: string, input: UpdateWebsiteInput) {
  const { data, error } = await useSupabase()
    .from('websites')
    .update({
      ...toPayload(input),
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('*')
    .maybeSingle()

  if (error) {
    throwSupabaseError(error)
  }
  return data ? toWebsite(data as SupabaseWebsiteRow) : null
}

export async function deleteWebsite(id: string) {
  const { data, error } = await useSupabase()
    .from('websites')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle()

  if (error) {
    throwSupabaseError(error)
  }
  return data?.id ?? null
}
