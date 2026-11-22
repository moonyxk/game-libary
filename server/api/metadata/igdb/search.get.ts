import { z } from 'zod'
import { searchIgdbGames } from '../../../services/igdb'

const querySchema = z.object({
  query: z.string().trim().min(2).max(120),
})

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const query = await getValidatedQuery(event, querySchema.parse)

  try {
    return await searchIgdbGames(query.query)
  } catch (error) {
    throwProviderError(error)
  }
})
