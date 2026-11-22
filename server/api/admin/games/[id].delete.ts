import { z } from 'zod'
import { deleteGame } from '../../../repositories/games'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = z.uuid().parse(getRouterParam(event, 'id'))
  let deletedId
  try {
    deletedId = await deleteGame(id)
  } catch (error) {
    throwDatabaseUnavailable(error)
  }

  if (!deletedId) {
    throw createError({ status: 404, statusText: 'Game not found.' })
  }

  setResponseStatus(event, 204)
  return null
})
