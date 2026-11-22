import { deleteWebsite } from '../../../repositories/websites'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const id = getRouterParam(event, 'id')
  if (!id) {
    throw createError({ status: 400, statusText: 'A website ID is required.' })
  }

  try {
    const deletedId = await deleteWebsite(id)
    if (!deletedId) {
      throw createError({ status: 404, statusText: 'Website not found.' })
    }
    return { id: deletedId }
  } catch (error) {
    throwDatabaseUnavailable(error)
  }
})
