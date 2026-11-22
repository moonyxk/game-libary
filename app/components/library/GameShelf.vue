<script setup lang="ts">
import type { Game } from '~~/shared/schemas/game'

const props = withDefaults(
  defineProps<{
    games: Game[]
    title: string
    headingId: string
    count?: number
    icon?: string
    emptyText?: string
  }>(),
  {
    count: undefined,
    icon: 'i-lucide-sparkles',
    emptyText: 'No games to show yet.',
  },
)

const rail = ref<HTMLElement>()

function scrollRail(direction: -1 | 1) {
  const element = rail.value
  if (!element) return

  element.scrollBy({
    left: direction * Math.max(240, element.clientWidth * 0.72),
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth',
  })
}
</script>

<template>
  <section class="content-shelf" :aria-labelledby="headingId">
    <header class="shelf-heading">
      <div class="shelf-title">
        <UIcon :name="props.icon" aria-hidden="true" />
        <h2 :id="headingId">{{ props.title }}</h2>
        <span v-if="props.count !== undefined" class="section-count">
          {{ props.count }}
        </span>
      </div>
      <div v-if="props.games.length" class="shelf-actions" aria-label="Scroll controls">
        <button
          type="button"
          class="shelf-button"
          aria-label="Scroll games left"
          @click="scrollRail(-1)"
        >
          <UIcon name="i-lucide-chevron-left" />
        </button>
        <button
          type="button"
          class="shelf-button"
          aria-label="Scroll games right"
          @click="scrollRail(1)"
        >
          <UIcon name="i-lucide-chevron-right" />
        </button>
      </div>
    </header>

    <div
      v-if="props.games.length"
      ref="rail"
      class="shelf-rail"
      tabindex="0"
      role="list"
      :aria-label="props.title"
    >
      <div
        v-for="game in props.games"
        :key="game.id"
        class="shelf-item"
        role="listitem"
      >
        <GamesGameCard :game="game" compact />
      </div>
    </div>
    <p v-else class="shelf-empty">{{ props.emptyText }}</p>
  </section>
</template>
