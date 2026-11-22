import { describe, expect, it } from 'vitest'
import { passwordsMatch } from '../../server/utils/password'

describe('passwordsMatch', () => {
  it('accepts only the configured password', () => {
    expect(passwordsMatch('correct horse battery staple', 'correct horse battery staple')).toBe(true)
    expect(passwordsMatch('similar password', 'correct horse battery staple')).toBe(false)
  })
})
