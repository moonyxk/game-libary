import { updateWebsiteSchema } from '../../../../shared/schemas/website'
import { updateWebsite } from '../../../repositories/websites'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ status: 400, statusText: 'A website ID is required.' })
  }

  const input = await readValidatedBody(event, updateWebsiteSchema.parse)
  try {
    const website = await updateWebsite(id, input)
    if (!website) {
      throw createError({ status: 404, statusText: 'Website not found.' })
    }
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
