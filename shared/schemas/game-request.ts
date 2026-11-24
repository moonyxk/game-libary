import { z } from 'zod'
import { metadataPlatformSchema, type GamePlatform } from './game'

export const robloxRequestIdTypeSchema = z.enum(['place', 'universe'])
export const gameRequestStatusSchema = z.enum([
  'pending',
  'approved',
  'rejected',
])

export const createGameRequestSchema = z.object({
  platform: metadataPlatformSchema,
  reference: z.string().trim().min(1).max(2_048),
  robloxIdType: robloxRequestIdTypeSchema.default('place'),
  note: z.string().trim().max(500).optional().nullable(),
})

export const rejectGameRequestSchema = z.object({
  reason: z.string().trim().max(500).optional().nullable(),
})

export type CreateGameRequestInput = z.infer<typeof createGameRequestSchema>
export type GameRequestStatus = z.infer<typeof gameRequestStatusSchema>
export type RejectGameRequestInput = z.infer<typeof rejectGameRequestSchema>

export interface GameRequest {
  id: string
  platform: Exclude<GamePlatform, 'website'>
  reference: string
  externalId: string
  robloxIdType: z.infer<typeof robloxRequestIdTypeSchema>
  note: string | null
  status: GameRequestStatus
  reviewNote: string | null
  approvedGameId: string | null
  createdAt: string
  reviewedAt: string | null
}
