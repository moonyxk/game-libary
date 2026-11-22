import { gameListQuerySchema } from '../../../shared/schemas/game'
import { listGames } from '../../repositories/games'

export default defineEventHandler(async (event) => {
  const query = await getValidatedQuery(event, gameListQuerySchema.parse)
  try {
    return await listGames(query)
  } catch (error) {
    throwDatabaseUnavailable(error)
  }
})
