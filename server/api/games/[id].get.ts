import { z } from 'zod'
import { getGame } from '../../repositories/games'

export default defineEventHandler(async (event) => {
  const id = z.uuid().parse(getRouterParam(event, 'id'))
  const game = await getGame(id)

  if (!game) {
    throw createError({ status: 404, statusText: 'Game not found.' })
  }

  return game
})
