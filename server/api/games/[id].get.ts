import { z } from 'zod'
import { getGame } from '../../repositories/games'

export default defineEventHandler(async (event) => {
  const id = z.uuid().parse(getRouterParam(event, 'id'))
  let game
  try {
    game = await getGame(id)
  } catch (error) {
    throwDatabaseUnavailable(error)
  }

  if (!game) {
    throw createError({ status: 404, statusText: 'Game not found.' })
  }

  return game
})
