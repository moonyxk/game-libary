import { z } from 'zod'

const httpsUrlSchema = z.url().max(2_048).refine(
  (value) => {
    try {
      return new URL(value).protocol === 'https:'
    } catch {
      return false
    }
  },
  'Only HTTPS URLs are accepted.',
)

export const websiteFieldsSchema = z.object({
  title: z.string().trim().min(1).max(180),
  url: httpsUrlSchema,
  description: z.string().trim().max(1_200).optional().nullable(),
  category: z.string().trim().max(40).optional().nullable(),
  faviconUrl: z.preprocess(
    value => value === '' ? null : value,
    httpsUrlSchema.nullable().optional(),
  ),
})

export const createWebsiteSchema = websiteFieldsSchema
export const updateWebsiteSchema = websiteFieldsSchema

export const websiteListQuerySchema = z.object({
  query: z.string().trim().max(120).optional(),
  sort: z.enum(['newest', 'title']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(60),
})

export type CreateWebsiteInput = z.infer<typeof createWebsiteSchema>
export type UpdateWebsiteInput = z.infer<typeof updateWebsiteSchema>
export type WebsiteListQuery = z.infer<typeof websiteListQuerySchema>

export interface Website {
  id: string
  title: string
  url: string
  description: string | null
  category: string | null
  faviconUrl: string | null
  createdAt: string
  updatedAt: string
}

export interface PaginatedWebsites {
  items: Website[]
  total: number
  page: number
  limit: number
  hasMore: boolean
}
