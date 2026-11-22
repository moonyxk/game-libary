import { relations } from 'drizzle-orm'
import {
  index,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

export const gamePlatform = pgEnum('game_platform', ['steam', 'roblox'])
export const metadataSource = pgEnum('metadata_source', [
  'steam',
  'roblox',
  'igdb',
  'manual',
])

export const games = pgTable(
  'games',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    platform: gamePlatform('platform').notNull(),
    externalId: varchar('external_id', { length: 64 }).notNull(),
    title: varchar('title', { length: 180 }).notNull(),
    coverImageUrl: text('cover_image_url').notNull(),
    sourceUrl: text('source_url').notNull(),
    description: text('description'),
    metadataSource: metadataSource('metadata_source').notNull(),
    igdbId: varchar('igdb_id', { length: 64 }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex('games_platform_external_id_unique').on(
      table.platform,
      table.externalId,
    ),
    index('games_platform_created_at_idx').on(
      table.platform,
      table.createdAt,
    ),
    index('games_title_idx').on(table.title),
  ],
)

export const tags = pgTable(
  'tags',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: varchar('name', { length: 40 }).notNull(),
    normalizedName: varchar('normalized_name', { length: 40 }).notNull(),
  },
  (table) => [
    uniqueIndex('tags_normalized_name_unique').on(table.normalizedName),
  ],
)

export const gameTags = pgTable(
  'game_tags',
  {
    gameId: uuid('game_id')
      .notNull()
      .references(() => games.id, { onDelete: 'cascade' }),
    tagId: uuid('tag_id')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.gameId, table.tagId] })],
)

export const gamesRelations = relations(games, ({ many }) => ({
  gameTags: many(gameTags),
}))

export const tagsRelations = relations(tags, ({ many }) => ({
  gameTags: many(gameTags),
}))

export const gameTagsRelations = relations(gameTags, ({ one }) => ({
  game: one(games, {
    fields: [gameTags.gameId],
    references: [games.id],
  }),
  tag: one(tags, {
    fields: [gameTags.tagId],
    references: [tags.id],
  }),
}))
