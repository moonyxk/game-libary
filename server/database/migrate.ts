import { drizzle } from 'drizzle-orm/postgres-js'
import { migrate } from 'drizzle-orm/postgres-js/migrator'
import postgres from 'postgres'

const databaseUrl = process.env.NUXT_DATABASE_URL

if (!databaseUrl) {
  throw new Error('NUXT_DATABASE_URL is required to run migrations.')
}

const client = postgres(databaseUrl, {
  max: 1,
  prepare: false,
  onnotice: () => undefined,
})

try {
  await migrate(drizzle(client), {
    migrationsFolder: 'server/database/migrations',
  })
} finally {
  await client.end()
}
