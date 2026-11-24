import { z } from 'zod'
import { incrementGameClickCount } from '../../../repositories/games'

export default defineEventHandler(async (event) => {
  const id = z.uuid().parse(getRouterParam(event, 'id'))
  let clickCount

  try {
    clickCount = await incrementGameClickCount(id)
  } catch (error) {
    throwDatabaseUnavailable(error)
  }

  if (clickCount === null) {
    throw createError({
      status: 404,
      statusText: 'Game not found.',
    })
  }

  setResponseHeader(event, 'Cache-Control', 'no-store')
  return { clickCount }
})
