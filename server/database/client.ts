import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

let database: ReturnType<typeof createDatabase> | undefined

function createDatabase() {
  const config = useRuntimeConfig()

  if (!config.databaseUrl) {
    throw new Error('NUXT_DATABASE_URL is required to use the database.')
  }

  const client = postgres(config.databaseUrl, {
    max: Number(process.env.NUXT_DATABASE_POOL_SIZE || 10),
    prepare: false,
  })

  return drizzle(client, { schema })
}

export function useDatabase() {
  database ??= createDatabase()
  return database
}
