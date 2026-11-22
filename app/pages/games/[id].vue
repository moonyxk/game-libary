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
      <NuxtLink to="/" class="back-link">
        <UIcon name="i-lucide-arrow-left" />
        Back to library
      </NuxtLink>
      <div class="game-detail-layout">
        <div class="detail-cover">
          <img
            :src="game.coverImageUrl"
            :alt="`Artwork for ${game.title}`"
            width="960"
            height="540"
          >
        </div>
        <div class="detail-copy">
          <span class="platform-chip platform-chip-static">
            <UIcon
              v-if="game.platform === 'steam'"
              name="i-simple-icons-steam"
            />
            <span v-else class="roblox-mark roblox-mark-small" />
            {{ game.platform === 'steam' ? 'Steam' : 'Roblox' }}
          </span>
          <h1>{{ game.title }}</h1>
          <div v-if="game.tags.length" class="tag-list">
            <span v-for="tag in game.tags" :key="tag.id" class="tag">
              {{ tag.name }}
            </span>
          </div>
          <p v-if="game.description" class="detail-description">
            {{ game.description }}
          </p>
          <UButton
            :to="game.sourceUrl"
            target="_blank"
            rel="noopener noreferrer"
            color="primary"
            trailing
            icon="i-lucide-external-link"
          >
            Open original game
          </UButton>
        </div>
      </div>
    </article>
  </section>
</template>
