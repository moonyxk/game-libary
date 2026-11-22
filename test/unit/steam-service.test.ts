import { afterEach, describe, expect, it, vi } from 'vitest'
import { previewSteamGame } from '../../server/services/steam'

describe('previewSteamGame', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('normalizes a complete Steam response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            730: {
              success: true,
              data: {
                name: ' Counter-Strike 2 ',
                header_image: 'https://shared.fastly.steamstatic.com/app.jpg',
                short_description: ' Tactical play. ',
              },
            },
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        ),
      ),
    )

    await expect(previewSteamGame('730')).resolves.toMatchObject({
      platform: 'steam',
      externalId: '730',
      title: 'Counter-Strike 2',
      description: 'Tactical play.',
      sourceUrl: 'https://store.steampowered.com/app/730',
      metadataSource: 'steam',
    })
  })

  it('reports an unknown Steam app as not found', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ 1: { success: false } }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      ),
    )

    await expect(previewSteamGame('1')).rejects.toMatchObject({
      code: 'NOT_FOUND',
      statusCode: 404,
    })
  })
})
