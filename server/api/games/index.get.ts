import { gameListQuerySchema } from '../../../shared/schemas/game'
import { listGames } from '../../repositories/games'

export default defineEventHandler(async (event) => {
  const query = await getValidatedQuery(event, gameListQuerySchema.parse)
  return listGames(query)
})
