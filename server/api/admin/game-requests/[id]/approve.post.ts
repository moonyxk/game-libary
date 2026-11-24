import { z } from 'zod'
import { createGameSchema } from '../../../../../shared/schemas/game'
import {
  approveGameRequest,
  getGameRequest,
} from '../../../../repositories/game-requests'
import { getGame } from '../../../../repositories/games'
import { previewGameMetadata } from '../../../../services/metadata'
import { ProviderError } from '../../../../services/provider-error'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = z.uuid().parse(getRouterParam(event, 'id'))

  try {
    const request = await getGameRequest(id)
    if (!request) {
      throw createError({ status: 404, statusText: 'Game request not found.' })
    }
    if (request.status !== 'pending') {
      throw createError({
        status: 409,
        statusText: 'This request has already been reviewed.',
      })
    }

    const preview = await previewGameMetadata({
      platform: request.platform,
      reference: request.reference,
      robloxIdType: request.robloxIdType,
    })
    const input = createGameSchema.parse(preview)
    const gameId = await approveGameRequest(id, input)
    if (!gameId) {
      throw createError({
        status: 409,
        statusText: 'This request has already been reviewed.',
      })
    }

    const game = await getGame(gameId)
    if (!game) {
      throw new Error('The approved game could not be reloaded.')
    }
    return { game, gameRequestId: id }
  } catch (error) {
    if (error instanceof ProviderError) {
      throwProviderError(error)
    }
    if (isUniqueConstraintError(error)) {
      throw createError({
        status: 409,
        statusText: 'This game is already in the library.',
      })
    }
    throwDatabaseUnavailable(error)
  }
})
