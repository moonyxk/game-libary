import { describe, expect, it } from 'vitest'
import { createWebsiteSchema } from '../../shared/schemas/website'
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
    const parsed = createWebsiteSchema.parse({
      title: 'Example',
      url: 'https://example.com',
      faviconUrl: '',
    })

    expect(parsed.faviconUrl).toBeNull()
  })

  it('rejects insecure and malformed website URLs', () => {
    expect(() => createWebsiteSchema.parse({
      title: 'Example',
      url: 'http://example.com',
    })).toThrow()
    expect(() => createWebsiteSchema.parse({
      title: 'Example',
      url: 'not-a-url',
    })).toThrow()
  })
})
