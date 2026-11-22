import { createGameSchema } from '../../../../shared/schemas/game'
import { createGame } from '../../../repositories/games'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const input = await readValidatedBody(event, createGameSchema.parse)

  try {
    const game = await createGame(input)
    setResponseStatus(event, 201)
    return game
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw createError({
        status: 409,
        statusText: 'This external game is already in the library.',
      })
    }

    throwDatabaseUnavailable(error)
  }
})
