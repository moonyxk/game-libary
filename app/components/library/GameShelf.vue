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
const canScrollLeft = ref(false)
const canScrollRight = ref(false)
let resizeObserver: ResizeObserver | undefined

function refreshRailState() {
  const element = rail.value
  if (!element) {
    canScrollLeft.value = false
    canScrollRight.value = false
    return
  }

  const overflow = element.scrollWidth - element.clientWidth
  canScrollLeft.value = element.scrollLeft > 3
  canScrollRight.value = overflow > 3 && element.scrollLeft < overflow - 3
}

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

onMounted(() => {
  resizeObserver = new ResizeObserver(refreshRailState)
  if (rail.value) resizeObserver.observe(rail.value)
  nextTick(refreshRailState)
})

onBeforeUnmount(() => resizeObserver?.disconnect())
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
          :disabled="!canScrollLeft"
          @click="scrollRail(-1)"
        >
          <UIcon name="i-lucide-chevron-left" />
        </button>
        <button
          type="button"
          class="shelf-button"
          aria-label="Scroll games right"
          :disabled="!canScrollRight"
          @click="scrollRail(1)"
        >
          <UIcon name="i-lucide-chevron-right" />
        </button>
      </div>
    </header>

    <div v-if="props.games.length" class="shelf-viewport">
      <span
        class="shelf-fade shelf-fade-left"
        :class="{ visible: canScrollLeft }"
        aria-hidden="true"
      />
      <div
        ref="rail"
        class="shelf-rail"
        tabindex="0"
        role="list"
        :aria-label="props.title"
        @scroll="refreshRailState"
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
      <span
        class="shelf-fade shelf-fade-right"
        :class="{ visible: canScrollRight }"
        aria-hidden="true"
      />
    </div>
    <p v-else class="shelf-empty">{{ props.emptyText }}</p>
  </section>
</template>
