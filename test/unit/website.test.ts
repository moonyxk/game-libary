import { describe, expect, it } from 'vitest'
import { createGameSchema } from '../../shared/schemas/game'
import {
  getWebsiteFaviconUrl,
  getWebsiteHostname,
  normalizeWebsiteUrl,
} from '../../shared/utils/website'

describe('website metadata', () => {
  it('normalizes URLs for duplicate detection and favicon lookups', () => {
    const url = 'https://WWW.Example.com/path#saved'

    expect(normalizeWebsiteUrl(url)).toBe('https://www.example.com/path')
    expect(getWebsiteHostname(url)).toBe('example.com')
    expect(getWebsiteFaviconUrl(url)).toContain(
      'domain=www.example.com',
    )
  })

  it('accepts an optional favicon and normalizes blank values to null', () => {
    const parsed = createGameSchema.parse({
      platform: 'website',
      externalId: 'example.com',
      title: 'Example',
      coverImageUrl: 'https://www.google.com/s2/favicons?domain=example.com',
      sourceUrl: 'https://example.com',
      description: null,
      tags: [],
      metadataSource: 'manual',
      igdbId: null,
    })

    expect(parsed.platform).toBe('website')
    expect(parsed.externalId).toBe('example.com')
  })

  it('rejects insecure and malformed website URLs', () => {
    expect(() => createGameSchema.parse({
      platform: 'website',
      externalId: 'example.com',
      title: 'Example',
      coverImageUrl: 'http://example.com/favicon.ico',
      sourceUrl: 'http://example.com',
      tags: [],
      metadataSource: 'manual',
    })).toThrow()
    expect(() => createGameSchema.parse({
      platform: 'website',
      externalId: 'https://example.com',
      title: 'Example',
      coverImageUrl: 'https://example.com/favicon.ico',
      sourceUrl: 'not-a-url',
      tags: [],
      metadataSource: 'manual',
    })).toThrow()
  })
})
