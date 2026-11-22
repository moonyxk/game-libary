import { websiteListQuerySchema } from '../../../shared/schemas/website'
import { listWebsites } from '../../repositories/websites'

export default defineEventHandler(async (event) => {
  const query = await getValidatedQuery(event, websiteListQuerySchema.parse)

  try {
    return await listWebsites(query)
  } catch (error) {
    throwDatabaseUnavailable(error)
  }
})
