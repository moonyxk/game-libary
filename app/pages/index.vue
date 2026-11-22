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
const searchInput = ref<HTMLInputElement>()
const searchOpen = computed(() => route.query.panel === 'search')
const spotlightIndex = ref(0)
let searchTimer: ReturnType<typeof setTimeout> | undefined

const query = computed(() => ({
  platform: platform.value,
  query: typeof route.query.query === 'string' ? route.query.query : '',
  tag: selectedTag.value || undefined,
  sort: sort.value,
  page: page.value,
  limit: 24,
}))

const { data, pending, error, refresh } = await useFetch<PaginatedGames>(
  '/api/games',
  {
    query,
    watch: [query],
  },
)
const { data: tags } = await useFetch<TagOption[]>('/api/tags')
const { data: steamCollection } = await useFetch<PaginatedGames>('/api/games', {
  key: 'dashboard-steam-games',
  query: { platform: 'steam', sort: 'newest', page: 1, limit: 24 },
})
const { data: robloxCollection } = await useFetch<PaginatedGames>('/api/games', {
  key: 'dashboard-roblox-games',
  query: { platform: 'roblox', sort: 'newest', page: 1, limit: 24 },
})
const recentQuery = computed(() => ({
  platform: platform.value,
  sort: 'newest',
  page: 1,
  limit: 15,
}))
const { data: recentCollection } = await useFetch<PaginatedGames>(
  '/api/games',
  {
    key: 'dashboard-recent-games',
    query: recentQuery,
    watch: [recentQuery],
  },
)

const steamCount = computed(() => steamCollection.value?.total ?? 0)
const robloxCount = computed(() => robloxCollection.value?.total ?? 0)
const totalCount = computed(() => steamCount.value + robloxCount.value)
const allGames = computed(() => [
  ...(steamCollection.value?.items ?? []),
  ...(robloxCollection.value?.items ?? []),
])
const spotlightGame = computed(() => {
  if (!allGames.value.length) return undefined
  return allGames.value[spotlightIndex.value % allGames.value.length]
})
const recommendedGames = computed(() => data.value?.items.slice(0, 15) ?? [])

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

watch(searchOpen, (value) => {
  if (value) nextTick(() => searchInput.value?.focus())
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

function rerollSpotlight() {
  if (allGames.value.length > 1) {
    spotlightIndex.value = (spotlightIndex.value + 1) % allGames.value.length
  }
}

function closeSearch() {
  void setQuery({ panel: undefined })
}
</script>

<template>
  <section class="library-page">
    <Transition name="search-panel">
      <section
        v-if="searchOpen"
        class="library-search-panel"
        aria-label="Search and filter the library"
      >
        <div class="search-panel-heading">
          <strong>Search the library</strong>
          <button type="button" aria-label="Close search" @click="closeSearch">
            <UIcon name="i-lucide-x" />
          </button>
        </div>
        <div class="library-toolbar">
          <label class="search-field">
            <UIcon name="i-lucide-search" />
            <span class="sr-only">Search games</span>
            <input
              ref="searchInput"
              v-model="searchText"
              type="search"
              placeholder="Search games..."
              autocomplete="off"
            >
          </label>
          <label class="select-field">
            <span class="sr-only">Filter by platform</span>
            <select
              :value="platform"
              @change="
                setQuery({
                  platform: ($event.target as HTMLSelectElement).value,
                  page: undefined,
                })
              "
            >
              <option value="steam">Steam</option>
              <option value="roblox">Roblox</option>
            </select>
            <UIcon name="i-lucide-chevron-down" />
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
      </section>
    </Transition>

    <div class="library-dashboard" aria-label="Library overview">
      <article class="dashboard-random-card">
        <div class="widget-heading">
          <span>Random pick</span>
          <button
            type="button"
            aria-label="Pick another game"
            :disabled="allGames.length < 2"
            @click="rerollSpotlight"
          >
            <UIcon name="i-lucide-dices" />
          </button>
        </div>
        <Transition name="spotlight" mode="out-in">
          <NuxtLink
            v-if="spotlightGame"
            :key="spotlightGame.id"
            :to="`/games/${spotlightGame.id}`"
            class="random-game"
          >
            <img
              :src="spotlightGame.coverImageUrl"
              :alt="spotlightGame.title"
              width="160"
              height="90"
            >
            <span>
              <strong>{{ spotlightGame.title }}</strong>
              <small>
                {{ spotlightGame.platform === 'steam' ? 'Steam' : 'Roblox' }}
              </small>
              <small>{{ spotlightGame.tags[0]?.name || 'Curated collection' }}</small>
            </span>
          </NuxtLink>
          <div v-else key="empty" class="random-game-empty">
            Add the first game to begin.
          </div>
        </Transition>
      </article>

      <article class="dashboard-summary-card dashboard-anniversary-card">
        <div class="widget-heading"><span>Anniversaries</span></div>
        <div class="widget-empty">
          <UIcon name="i-lucide-calendar-days" />
          <span>No anniversaries today</span>
        </div>
      </article>

      <article class="dashboard-summary-card dashboard-statistics-card">
        <div class="widget-heading"><span>Library statistics</span></div>
        <dl class="summary-list">
          <div>
            <dt><UIcon name="i-lucide-disc-3" /> Games</dt>
            <dd>{{ totalCount }}</dd>
          </div>
          <div>
            <dt><UIcon name="i-lucide-gamepad-2" /> Platforms</dt>
            <dd>{{ Number(steamCount > 0) + Number(robloxCount > 0) }}</dd>
          </div>
          <div>
            <dt><UIcon name="i-lucide-tags" /> Tags</dt>
            <dd>{{ tags?.length ?? 0 }}</dd>
          </div>
        </dl>
      </article>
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

    <div v-else-if="pending" class="shelf-skeleton" aria-label="Loading games">
      <div v-for="index in 6" :key="index" class="skeleton-card">
        <USkeleton class="skeleton-cover" />
        <USkeleton class="h-4 w-3/4" />
        <USkeleton class="h-3 w-1/3" />
      </div>
    </div>

    <LibraryGameShelf
      v-else-if="recommendedGames.length"
      :games="recommendedGames"
      title="Recommended for you"
      heading-id="recommended-shelf-heading"
      :count="data?.total ?? 0"
      icon="i-lucide-lightbulb"
    />

    <LibraryEmptyState
      v-else
      :title="selectedTag || query.query ? 'No matching games' : 'No games yet'"
      :description="
        selectedTag || query.query
          ? 'Try another search or remove the active filter.'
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

    <LibraryGameShelf
      v-if="recentCollection?.items.length"
      id="recent"
      :games="recentCollection.items"
      title="Recently added"
      heading-id="recent-shelf-heading"
      :count="recentCollection.total"
      icon="i-lucide-list-plus"
    />

    <section id="platforms" class="platform-section" aria-labelledby="platform-heading">
      <header class="section-heading">
        <div class="shelf-title">
          <UIcon name="i-lucide-gamepad-2" aria-hidden="true" />
          <h2 id="platform-heading">Platforms</h2>
          <span class="section-count">2</span>
        </div>
      </header>
      <div class="platform-card-grid">
        <NuxtLink class="platform-card" to="/?platform=steam">
          <span class="platform-card-icon steam-platform">
            <UIcon name="i-simple-icons-steam" />
          </span>
          <span class="platform-card-copy">
            <strong>Steam</strong>
            <small>{{ steamCount }} {{ steamCount === 1 ? 'game' : 'games' }}</small>
          </span>
          <span class="platform-card-status" aria-label="Available" />
        </NuxtLink>
        <NuxtLink class="platform-card" to="/?platform=roblox">
          <span class="platform-card-icon roblox-platform">
            <span class="roblox-mark" aria-hidden="true" />
          </span>
          <span class="platform-card-copy">
            <strong>Roblox</strong>
            <small>{{ robloxCount }} {{ robloxCount === 1 ? 'game' : 'games' }}</small>
          </span>
          <span class="platform-card-status" aria-label="Available" />
        </NuxtLink>
      </div>
    </section>
  </section>
</template>
