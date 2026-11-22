import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

let database: ReturnType<typeof createDatabase> | undefined
let client: ReturnType<typeof postgres> | undefined

function createDatabase() {
  const databaseUrl =
    process.env.NUXT_DATABASE_URL || useRuntimeConfig().databaseUrl

  if (!databaseUrl) {
    throw new Error('NUXT_DATABASE_URL is required to use the database.')
  }

  client = postgres(databaseUrl, {
    max: Number(process.env.NUXT_DATABASE_POOL_SIZE || 10),
    prepare: false,
  })

  return drizzle(client, { schema })
}

export function useDatabase() {
  database ??= createDatabase()
  return database
}

export async function closeDatabase() {
  if (client) {
    await client.end()
  }
  client = undefined
  database = undefined
}
