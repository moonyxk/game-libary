import { z } from 'zod'

export const gamePlatformSchema = z.enum(['steam', 'roblox'])
export const metadataSourceSchema = z.enum(['steam', 'roblox', 'igdb', 'manual'])

const httpsUrlSchema = z.url().max(2_048).refine(
  (value) => new URL(value).protocol === 'https:',
  'Only HTTPS URLs are accepted.',
)

export const tagNameSchema = z
  .string()
  .trim()
  .min(1, 'A tag cannot be empty.')
  .max(40, 'A tag must contain at most 40 characters.')

export const gameFieldsSchema = z.object({
  platform: gamePlatformSchema,
  externalId: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^\d+$/, 'The external ID must be numeric.'),
  title: z.string().trim().min(1).max(180),
  coverImageUrl: httpsUrlSchema,
  sourceUrl: httpsUrlSchema,
  description: z.string().trim().max(8_000).optional().nullable(),
  tags: z.array(tagNameSchema).max(20).default([]),
  metadataSource: metadataSourceSchema,
  igdbId: z.string().regex(/^\d+$/).max(64).optional().nullable(),
})

export const createGameSchema = gameFieldsSchema

export const updateGameSchema = gameFieldsSchema
  .omit({
    platform: true,
    externalId: true,
    metadataSource: true,
    igdbId: true,
  })
  .extend({
    metadataSource: metadataSourceSchema.optional(),
    igdbId: z.string().regex(/^\d+$/).max(64).optional().nullable(),
  })

export const gameListQuerySchema = z.object({
  platform: gamePlatformSchema.optional(),
  query: z.string().trim().max(120).optional(),
  tag: z.string().trim().max(40).optional(),
  sort: z.enum(['newest', 'oldest', 'title']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(24),
})

export const metadataPreviewRequestSchema = z.object({
  platform: gamePlatformSchema,
  reference: z.string().trim().min(1).max(2_048),
  robloxIdType: z.enum(['place', 'universe']).default('place'),
})

export type GamePlatform = z.infer<typeof gamePlatformSchema>
export type MetadataSource = z.infer<typeof metadataSourceSchema>
export type CreateGameInput = z.infer<typeof createGameSchema>
export type UpdateGameInput = z.infer<typeof updateGameSchema>
export type GameListQuery = z.infer<typeof gameListQuerySchema>
export type MetadataPreviewRequest = z.infer<typeof metadataPreviewRequestSchema>

export interface GameTag {
  id: string
  name: string
}

export interface Game {
  id: string
  platform: GamePlatform
  externalId: string
  title: string
  coverImageUrl: string
  sourceUrl: string
  description: string | null
  metadataSource: MetadataSource
  igdbId: string | null
  tags: GameTag[]
  createdAt: string
  updatedAt: string
}

export interface PaginatedGames {
  items: Game[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}

export interface MetadataPreview {
  platform: GamePlatform
  externalId: string
  title: string
  coverImageUrl: string
  sourceUrl: string
  description: string | null
  metadataSource: MetadataSource
  igdbId: string | null
  tags: string[]
}
