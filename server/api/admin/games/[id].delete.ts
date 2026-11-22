import { z } from 'zod'
import { deleteGame } from '../../../repositories/games'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = z.uuid().parse(getRouterParam(event, 'id'))
  const deletedId = await deleteGame(id)

  if (!deletedId) {
    throw createError({ status: 404, statusText: 'Game not found.' })
  }

  setResponseStatus(event, 204)
  return null
})
