import { z } from 'zod'
import { rejectGameRequestSchema } from '../../../../../shared/schemas/game-request'
import { rejectGameRequest } from '../../../../repositories/game-requests'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = z.uuid().parse(getRouterParam(event, 'id'))
  const input = await readValidatedBody(event, rejectGameRequestSchema.parse)

  try {
    const request = await rejectGameRequest(id, input)
    if (!request) {
      throw createError({
        status: 409,
        statusText: 'The request is missing or was already reviewed.',
      })
    }
    return request
  } catch (error) {
    throwDatabaseUnavailable(error)
  }
})
