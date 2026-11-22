import { describe, expect, it } from 'vitest'
import {
  isDatabaseUnavailableError,
  isUniqueConstraintError,
} from '../../server/utils/http-errors'

describe('Supabase error detection', () => {
  it('recognizes missing server configuration', () => {
    expect(
      isDatabaseUnavailableError(
        new Error('SUPABASE_URL and SUPABASE_SECRET_KEY are required'),
      ),
    ).toBe(true)
  })

  it('recognizes a duplicate game from PostgREST', () => {
    expect(
      isUniqueConstraintError(
        Object.assign(new Error('duplicate key value'), { code: '23505' }),
      ),
    ).toBe(true)
  })
})
