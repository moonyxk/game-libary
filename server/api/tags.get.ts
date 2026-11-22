import { listTags } from '../repositories/games'

export default defineEventHandler(async () => {
  try {
    return await listTags()
  } catch (error) {
    throwDatabaseUnavailable(error)
  }
})
