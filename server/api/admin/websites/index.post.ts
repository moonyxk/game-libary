import { createWebsiteSchema } from '../../../../shared/schemas/website'
import { createWebsite } from '../../../repositories/websites'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const input = await readValidatedBody(event, createWebsiteSchema.parse)

  try {
    const website = await createWebsite(input)
    setResponseStatus(event, 201)
    return website
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      throw createError({
        status: 409,
        statusText: 'This website is already in the collection.',
      })
    }
    throwDatabaseUnavailable(error)
  }
})
