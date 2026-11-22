import type { MetadataPreviewRequest } from '../../shared/schemas/game'
import { parseProviderReference } from '../../shared/utils/provider-reference'
import { previewRobloxGame } from './roblox'
import { previewSteamGame } from './steam'

export async function previewGameMetadata(request: MetadataPreviewRequest) {
  const reference = parseProviderReference(
    request.platform,
    request.reference,
    request.robloxIdType,
  )

  if (reference.platform === 'steam') {
    return previewSteamGame(reference.id)
  }

  return previewRobloxGame(
    reference.id,
    reference.robloxIdType ?? request.robloxIdType,
  )
}
