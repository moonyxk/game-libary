import { metadataPreviewRequestSchema } from '../../../shared/schemas/game'
import { previewGameMetadata } from '../../services/metadata'

export default defineEventHandler(async (event) => {
  await requireAdmin(event)
  const input = await readValidatedBody(
    event,
    metadataPreviewRequestSchema.parse,
  )

  try {
    return await previewGameMetadata(input)
  } catch (error) {
    throwProviderError(error)
  }
})
