import { listGameRequests } from '../../repositories/game-requests'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  try {
    return await listGameRequests()
  } catch (error) {
    throwDatabaseUnavailable(error)
  }
})
