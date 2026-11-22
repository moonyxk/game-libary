import { z } from 'zod'

export const passwordLoginSchema = z.object({
  password: z.string().min(1).max(512),
})
