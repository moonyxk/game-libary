import { describe, expect, it } from 'vitest'
import {
  isDatabaseUnavailableError,
  isUniqueConstraintError,
} from '../../server/utils/http-errors'

describe('database error detection', () => {
  it('recognizes PostgreSQL connection failures nested in an aggregate', () => {
    const error = new AggregateError([
      Object.assign(new Error('IPv6'), { code: 'ECONNREFUSED' }),
      Object.assign(new Error('IPv4'), { code: 'ECONNREFUSED' }),
    ])

    expect(isDatabaseUnavailableError(error)).toBe(true)
  })

  it('recognizes duplicate keys through a query-error cause', () => {
    const error = {
      cause: Object.assign(new Error('duplicate'), { code: '23505' }),
    }

    expect(isUniqueConstraintError(error)).toBe(true)
  })
})
