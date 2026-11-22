<script setup lang="ts">
import type { GamePlatform, PaginatedGames } from '~~/shared/schemas/game'

interface TagOption {
  id: string
  name: string
  normalizedName: string
  gameCount: number
}

const route = useRoute()
const router = useRouter()
const platform = computed<GamePlatform>(() =>
  route.query.platform === 'roblox' ? 'roblox' : 'steam',
)
const sort = computed(() =>
  typeof route.query.sort === 'string' ? route.query.sort : 'newest',
)
const selectedTag = computed(() =>
  typeof route.query.tag === 'string' ? route.query.tag : '',
)
const page = computed(() => {
  const value = Number(route.query.page)
  return Number.isInteger(value) && value > 0 ? value : 1
})
const searchText = ref(
  typeof route.query.query === 'string' ? route.query.query : '',
)
let searchTimer: ReturnType<typeof setTimeout> | undefined

const query = computed(() => ({
  platform: platform.value,
  query: typeof route.query.query === 'string' ? route.query.query : '',
  tag: selectedTag.value || undefined,
  sort: sort.value,
  page: page.value,
  limit: 24,
}))

const {
  data,
  pending,
  error,
  refresh,
} = await useFetch<PaginatedGames>('/api/games', {
  query,
  watch: [query],
})
const { data: tags } = await useFetch<TagOption[]>('/api/tags')

useSeoMeta({
  title: 'Library',
  description: 'Browse the curated Steam and Roblox game library.',
})

watch(searchText, (value) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    void setQuery({ query: value || undefined, page: undefined })
  }, 300)
})

onBeforeUnmount(() => clearTimeout(searchTimer))

function setQuery(updates: Record<string, string | number | undefined>) {
  const next = Object.fromEntries(
    Object.entries({ ...route.query, ...updates }).filter(
      ([, value]) => value !== undefined && value !== '',
    ),
  )

  return router.replace({ query: next })
}

function changeSort(event: Event) {
  void setQuery({
    sort: (event.target as HTMLSelectElement).value,
    page: undefined,
  })
}

function changeTag(event: Event) {
  void setQuery({
    tag: (event.target as HTMLSelectElement).value || undefined,
    page: undefined,
  })
}
</script>

<template>
  <section class="library-page">
    <div class="library-intro">
      <div>
        <p class="eyebrow">
          {{ platform === 'steam' ? 'Steam library' : 'Roblox library' }}
        </p>
        <h1>Find your next game.</h1>
        <p>
          A curated collection with the title, artwork, and tags that matter.
        </p>
      </div>
      <div class="library-count" aria-live="polite">
        <strong>{{ data?.total ?? 0 }}</strong>
        <span>{{ data?.total === 1 ? 'game' : 'games' }}</span>
      </div>
    </div>

    <div class="library-toolbar">
      <label class="search-field">
        <UIcon name="i-lucide-search" />
        <span class="sr-only">Search games</span>
        <input
          v-model="searchText"
          type="search"
          placeholder="Search games..."
          autocomplete="off"
        >
      </label>

      <label class="select-field">
        <span class="sr-only">Filter by tag</span>
        <select :value="selectedTag" @change="changeTag">
          <option value="">All tags</option>
          <option
            v-for="item in tags"
            :key="item.id"
            :value="item.normalizedName"
          >
            {{ item.name }} ({{ item.gameCount }})
          </option>
        </select>
        <UIcon name="i-lucide-chevron-down" />
      </label>

      <label class="select-field">
        <span class="sr-only">Sort games</span>
        <select :value="sort" @change="changeSort">
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="title">Title A–Z</option>
        </select>
        <UIcon name="i-lucide-chevron-down" />
      </label>
    </div>

    <div v-if="error" class="error-state" role="alert">
      <UIcon name="i-lucide-circle-alert" />
      <div>
        <h2>The library could not be loaded.</h2>
        <p>Check the database connection and try again.</p>
      </div>
      <UButton color="neutral" variant="outline" @click="refresh()">
        Try again
      </UButton>
    </div>

    <div v-else-if="pending" class="game-grid" aria-label="Loading games">
      <div v-for="index in 8" :key="index" class="game-card skeleton-card">
        <USkeleton class="skeleton-cover" />
        <div class="skeleton-content">
          <USkeleton class="h-5 w-3/4" />
          <USkeleton class="h-4 w-full" />
          <USkeleton class="h-6 w-20" />
        </div>
      </div>
    </div>

    <div v-else-if="data?.items.length" class="game-grid">
      <GamesGameCard v-for="game in data.items" :key="game.id" :game="game" />
    </div>

    <LibraryEmptyState
      v-else
      :title="
        selectedTag || query.query
          ? 'No matching games'
          : `No ${platform === 'steam' ? 'Steam' : 'Roblox'} games yet`
      "
      :description="
        selectedTag || query.query
          ? 'Try another search or remove the active tag filter.'
          : 'An admin can add the first game from the admin area.'
      "
    />

    <nav
      v-if="data && data.total > data.limit"
      class="pagination"
      aria-label="Game pages"
    >
      <UButton
        color="neutral"
        variant="outline"
        :disabled="page <= 1"
        icon="i-lucide-arrow-left"
        @click="setQuery({ page: page - 1 })"
      >
        Previous
      </UButton>
      <span>Page {{ page }}</span>
      <UButton
        color="neutral"
        variant="outline"
        trailing
        :disabled="!data.hasMore"
        icon="i-lucide-arrow-right"
        @click="setQuery({ page: page + 1 })"
      >
        Next
      </UButton>
    </nav>
  </section>
</template>
