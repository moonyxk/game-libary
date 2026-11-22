<script setup lang="ts">
import type { Game } from '~~/shared/schemas/game'

const route = useRoute()
const {
  data: game,
  pending,
  error,
} = await useFetch<Game>(`/api/games/${route.params.id}`)

watchEffect(() => {
  if (game.value) {
    useSeoMeta({
      title: game.value.title,
      description: game.value.description || 'Game library entry.',
    })
  }
})
</script>

<template>
  <section class="detail-page">
    <div v-if="pending" class="detail-loading">
      <USkeleton class="detail-cover-skeleton" />
      <div class="detail-copy">
        <USkeleton class="h-8 w-2/3" />
        <USkeleton class="h-4 w-full" />
        <USkeleton class="h-4 w-4/5" />
      </div>
    </div>

    <LibraryEmptyState
      v-else-if="error || !game"
      title="Game not found"
      description="This library entry does not exist or is no longer available."
    />

    <article v-else class="game-detail">
      <NuxtLink :to="`/?platform=${game.platform}`" class="back-link">
        <UIcon name="i-lucide-arrow-left" />
        Back to library
      </NuxtLink>
      <div class="detail-hero">
        <div
          class="detail-backdrop"
          :style="{ backgroundImage: `url(${game.coverImageUrl})` }"
          aria-hidden="true"
        />
        <div class="detail-hero-shade" aria-hidden="true" />
        <div class="detail-hero-copy">
          <span class="platform-chip platform-chip-static">
            <UIcon
              v-if="game.platform === 'steam'"
              name="i-simple-icons-steam"
            />
            <span v-else class="roblox-mark roblox-mark-small" />
            {{ game.platform === 'steam' ? 'Steam' : 'Roblox' }}
          </span>
          <h1>{{ game.title }}</h1>
          <p v-if="game.tags.length">
            {{ game.tags.slice(0, 3).map((tag) => tag.name).join(' · ') }}
          </p>
        </div>
      </div>

      <div class="game-detail-layout">
        <aside class="detail-cover-column">
          <div class="detail-cover">
            <img
              :src="game.coverImageUrl"
              :alt="`Artwork for ${game.title}`"
              width="600"
              height="900"
            >
          </div>
          <UButton
            :to="game.sourceUrl"
            target="_blank"
            rel="noopener noreferrer"
            color="primary"
            block
            trailing
            icon="i-lucide-external-link"
          >
            Open original game
          </UButton>
        </aside>
        <section class="detail-copy">
          <div class="detail-section-heading">
            <UIcon name="i-lucide-book-open-text" />
            <h2>About this game</h2>
          </div>
          <p v-if="game.description" class="detail-description">
            {{ game.description }}
          </p>
          <p v-else class="detail-description detail-description-muted">
            No description has been added for this game yet.
          </p>
          <div v-if="game.tags.length" class="detail-tags-section">
            <span class="detail-label">Tags</span>
            <div class="tag-list">
              <span v-for="tag in game.tags" :key="tag.id" class="tag">
                {{ tag.name }}
              </span>
            </div>
          </div>
          <dl class="detail-metadata">
            <div>
              <dt>Platform</dt>
              <dd>{{ game.platform === 'steam' ? 'Steam' : 'Roblox' }}</dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>{{ game.metadataSource }}</dd>
            </div>
            <div>
              <dt>Added</dt>
              <dd>{{ new Date(game.createdAt).toLocaleDateString() }}</dd>
            </div>
          </dl>
        </section>
      </div>
    </article>
  </section>
</template>
