import { getAdminClickStats } from '../../repositories/games'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  try {
    setResponseHeader(event, 'Cache-Control', 'private, no-store')
    return await getAdminClickStats()
  } catch (error) {
    throwDatabaseUnavailable(error)
  }
})
