<script setup lang="ts">
import type { Game } from '~~/shared/schemas/game'

defineProps<{
  game: Game
}>()
</script>

<template>
  <article class="game-card">
    <NuxtLink
      :to="`/games/${game.id}`"
      class="game-card-link"
      :aria-label="`Open ${game.title}`"
    >
      <div class="game-cover">
        <img
          :src="game.coverImageUrl"
          :alt="`Artwork for ${game.title}`"
          loading="lazy"
          width="640"
          height="360"
        >
        <span class="platform-chip">
          <UIcon
            v-if="game.platform === 'steam'"
            name="i-simple-icons-steam"
          />
          <span v-else class="roblox-mark roblox-mark-small" />
          {{ game.platform === 'steam' ? 'Steam' : 'Roblox' }}
        </span>
      </div>

      <div class="game-card-content">
        <h2>{{ game.title }}</h2>
        <p v-if="game.description" class="game-card-description">
          {{ game.description }}
        </p>
        <div v-if="game.tags.length" class="tag-list" aria-label="Tags">
          <span v-for="tag in game.tags.slice(0, 3)" :key="tag.id" class="tag">
            {{ tag.name }}
          </span>
          <span v-if="game.tags.length > 3" class="tag">
            +{{ game.tags.length - 3 }}
          </span>
        </div>
      </div>
    </NuxtLink>
  </article>
</template>
