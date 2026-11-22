import { z } from 'zod'
import { updateGameSchema } from '../../../../shared/schemas/game'
import { updateGame } from '../../../repositories/games'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = z.uuid().parse(getRouterParam(event, 'id'))
  const input = await readValidatedBody(event, updateGameSchema.parse)
  let game
  try {
    game = await updateGame(id, input)
  } catch (error) {
    throwDatabaseUnavailable(error)
  }

  if (!game) {
    throw createError({ status: 404, statusText: 'Game not found.' })
  }

  return game
})
