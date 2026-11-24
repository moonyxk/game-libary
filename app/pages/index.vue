<script setup lang="ts">
import type { GamePlatform, PaginatedGames } from '~~/shared/schemas/game'
import { trackGameClick } from '~~/app/utils/game-click'

interface TagOption {
  id: string
  name: string
  normalizedName: string
  gameCount: number
}

const route = useRoute()
const router = useRouter()
const platform = computed<GamePlatform>(() => {
  if (route.query.platform === 'roblox') return 'roblox'
  if (route.query.platform === 'website') return 'website'
  return 'steam'
})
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
const searchPanel = ref<HTMLElement>()
const searchOpen = computed(() => route.query.panel === 'search')
const spotlightIndex = ref(0)
const statsScope = ref<'all' | 'current'>('all')
const recommendedEnabled = useState('showRecommended', () => true)
let searchTimer: ReturnType<typeof setTimeout> | undefined
let focusReturnTarget: HTMLElement | null = null

const query = computed(() => ({
  platform: platform.value,
  query: typeof route.query.query === 'string' ? route.query.query : '',
  tag: selectedTag.value || undefined,
  sort: platform.value === 'website' ? 'title' : sort.value,
  page: page.value,
  limit: platform.value === 'website' ? 60 : 24,
}))

const { data, pending, error, refresh } = await useFetch<PaginatedGames>(
  '/api/games',
  {
    query,
    watch: [query],
  },
)
const currentData = computed(() =>
  data.value?.platform === platform.value ? data.value : undefined,
)
const { data: tags, execute: loadTags } = await useFetch<TagOption[]>(
  '/api/tags',
  { immediate: platform.value !== 'website' },
)
const { data: steamCollection, execute: loadSteamCollection } =
  await useFetch<PaginatedGames>('/api/games', {
    key: 'dashboard-steam-games',
    query: { platform: 'steam', sort: 'newest', page: 1, limit: 60 },
    immediate: platform.value !== 'website',
  })
const { data: robloxCollection, execute: loadRobloxCollection } =
  await useFetch<PaginatedGames>('/api/games', {
    key: 'dashboard-roblox-games',
    query: { platform: 'roblox', sort: 'newest', page: 1, limit: 60 },
    immediate: platform.value !== 'website',
  })
const {
  data: websiteCollection,
  pending: websiteCollectionPending,
  error: websiteCollectionError,
  execute: loadWebsiteCollection,
  refresh: refreshWebsiteCollection,
} = await useFetch<PaginatedGames>('/api/games', {
  key: 'dashboard-website-games',
  query: { platform: 'website', sort: 'title', page: 1, limit: 60 },
  immediate: platform.value === 'website',
})
const isCachedWebsiteCollection = computed(() =>
  page.value === 1
  && !query.value.query
  && !selectedTag.value,
)
const visibleWebsiteCollection = computed(() =>
  isCachedWebsiteCollection.value
    ? websiteCollection.value
    : currentData.value,
)
const websitePending = computed(() =>
  isCachedWebsiteCollection.value
    ? websiteCollectionPending.value && !websiteCollection.value
    : pending.value || !currentData.value,
)
const websiteError = computed(() =>
  isCachedWebsiteCollection.value
    ? websiteCollectionError.value
    : error.value,
)
const steamCount = computed(() => steamCollection.value?.total ?? 0)
const robloxCount = computed(() => robloxCollection.value?.total ?? 0)
const totalCount = computed(() => steamCount.value + robloxCount.value)
const activeCollection = computed(() =>
  platform.value === 'steam'
    ? steamCollection.value
    : robloxCollection.value,
)
const activeLabel = computed(() =>
  platform.value === 'steam' ? 'Steam' : 'Roblox',
)
const statsGameCount = computed(() =>
  statsScope.value === 'all'
    ? totalCount.value
    : activeCollection.value?.total ?? 0,
)
const statsTagCount = computed(() => {
  if (statsScope.value === 'all') return tags.value?.length ?? 0

  return new Set(
    activeCollection.value?.items.flatMap(item =>
      item.tags.map(tag => tag.name),
    ) ?? [],
  ).size
})
const spotlightGame = computed(() => {
  const games = activeCollection.value?.items ?? []
  if (!games.length) return undefined
  return games[spotlightIndex.value % games.length]
})
const isCachedCollection = computed(
  () =>
    page.value === 1
    && !query.value.query
    && !selectedTag.value
    && sort.value === 'newest',
)
const recommendedGames = computed(() =>
  activeCollection.value?.items.slice(0, 15) ?? [],
)
const recommendedCount = computed(() =>
  activeCollection.value?.total ?? 0,
)
const allGames = computed(() =>
  isCachedCollection.value
    ? activeCollection.value?.items.slice(0, 24) ?? []
    : currentData.value?.items ?? [],
)
const allGamesCount = computed(() =>
  isCachedCollection.value
    ? activeCollection.value?.total ?? 0
    : currentData.value?.total ?? 0,
)
const allGamesSort = computed(() =>
  sort.value === 'title' ? 'title' : 'newest',
)
const allGamesSortOptions = [
  { label: 'Recently added', value: 'newest' },
  { label: 'Name', value: 'title' },
]
const allGamesTagOptions = computed(() => [
  { label: 'All tags', value: '' },
  ...(tags.value?.map(item => ({
    label: item.name,
    value: item.normalizedName,
  })) ?? []),
])

watch(platform, (value, previous) => {
  if (value === 'website') {
    void loadWebsiteCollection()
    return
  }
  if (previous !== 'website') return
  void loadTags()
  void loadSteamCollection()
  void loadRobloxCollection()
})

useSeoMeta({
  title: computed(() => platform.value === 'website' ? 'Websites' : 'Library'),
  description: computed(() =>
    platform.value === 'website'
      ? 'Browse the curated website collection.'
      : 'Browse the curated Steam and Roblox game library.',
  ),
})

watch(searchText, (value) => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    void setQuery({ query: value || undefined, page: undefined })
  }, 300)
})

watch(() => route.query.query, (value) => {
  const next = typeof value === 'string' ? value : ''
  if (searchText.value !== next) {
    searchText.value = next
  }
})

watch(searchOpen, (value) => {
  if (!import.meta.client) return

  if (value) {
    focusReturnTarget = document.activeElement as HTMLElement | null
    nextTick(() => searchInput.value?.focus())
  }
  else if (focusReturnTarget?.isConnected) {
    focusReturnTarget.focus()
    focusReturnTarget = null
  }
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

function setSort(value: string) {
  if (value === 'newest' || value === 'title') {
    void setQuery({ sort: value, page: undefined })
  }
}

function changeTag(event: Event) {
  void setQuery({
    tag: (event.target as HTMLSelectElement).value || undefined,
    page: undefined,
  })
}

function setTag(value: string) {
  void setQuery({ tag: value || undefined, page: undefined })
}

function rerollSpotlight() {
  const games = activeCollection.value?.items ?? []
  if (games.length > 1) {
    spotlightIndex.value = (spotlightIndex.value + 1) % games.length
  }
}

function closeSearch() {
  void setQuery({ panel: undefined })
}

function refreshWebsiteList() {
  if (isCachedWebsiteCollection.value) {
    return refreshWebsiteCollection()
  }

  return refresh()
}

function handleSearchPanelKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeSearch()
    return
  }

  if (event.key !== 'Tab' || !searchPanel.value) return

  const focusable = Array.from(
    searchPanel.value.querySelectorAll<HTMLElement>(
      'button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], [tabindex]:not([tabindex="-1"])',
    ),
  )
  if (!focusable.length) return

  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (!first || !last) return

  if (event.shiftKey && document.activeElement === first) {
    event.preventDefault()
    last.focus()
  }
  else if (!event.shiftKey && document.activeElement === last) {
    event.preventDefault()
    first.focus()
  }
}
</script>

<template>
  <section class="library-page">
    <LibraryWebsiteCollection
      v-if="platform === 'website'"
      v-model:search="searchText"
      :websites="visibleWebsiteCollection?.items ?? []"
      :total="visibleWebsiteCollection?.total ?? 0"
      :pending="websitePending"
      :error="Boolean(websiteError)"
      @refresh="refreshWebsiteList()"
    />

    <template v-else>
      <Transition name="search-panel">
      <section
        v-if="searchOpen"
        ref="searchPanel"
        class="library-search-panel"
        aria-label="Search and filter the library"
        @keydown="handleSearchPanelKeydown"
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
            :disabled="(activeCollection?.items.length ?? 0) < 2"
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
            @click="trackGameClick(spotlightGame.id)"
          >
            <LibraryGameArtwork
              :src="spotlightGame.coverImageUrl"
              :alt="spotlightGame.title"
              variant="spotlight"
              loading="eager"
            />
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
        <div class="widget-heading stats-heading">
          <span>Library statistics</span>
          <div class="stats-scope-toggle" aria-label="Statistics scope">
            <button
              type="button"
              :class="{ active: statsScope === 'all' }"
              :aria-pressed="statsScope === 'all'"
              @click="statsScope = 'all'"
            >
              All
            </button>
            <button
              type="button"
              :class="{ active: statsScope === 'current' }"
              :aria-pressed="statsScope === 'current'"
              @click="statsScope = 'current'"
            >
              {{ activeLabel }}
            </button>
          </div>
        </div>
        <dl
          :key="`${statsScope}-${platform}`"
          class="summary-list stats-summary-animate"
        >
          <div>
            <dt><UIcon name="i-lucide-disc-3" /> Games</dt>
            <dd>{{ statsGameCount }}</dd>
          </div>
          <div>
            <dt><UIcon name="i-lucide-tags" /> Tags</dt>
            <dd>{{ statsTagCount }}</dd>
          </div>
        </dl>
      </article>
    </div>

    <div v-if="error && !recommendedGames.length" class="error-state" role="alert">
      <UIcon name="i-lucide-circle-alert" />
      <div>
        <h2>The library could not be loaded.</h2>
        <p>Check the database connection and try again.</p>
      </div>
      <UButton color="neutral" variant="outline" @click="refresh()">
        Try again
      </UButton>
    </div>

    <div
      v-if="!error && pending && !recommendedGames.length"
      class="shelf-skeleton"
      aria-label="Loading games"
    >
      <div v-for="index in 6" :key="index" class="skeleton-card">
        <USkeleton class="skeleton-cover" />
        <USkeleton class="h-4 w-3/4" />
        <USkeleton class="h-3 w-1/3" />
      </div>
    </div>

    <LibraryEmptyState
      v-if="
        !error
          && !pending
          && recommendedEnabled
          && !recommendedGames.length
      "
      :title="selectedTag || query.query ? 'No matching games' : 'No games yet'"
      :description="
        selectedTag || query.query
          ? 'Try another search or remove the active filter.'
          : 'An admin can add the first game from the admin area.'
      "
    />

    <Transition name="recommendation">
      <LibraryGameShelf
        v-if="!error && recommendedEnabled && recommendedGames.length"
        :key="`${platform}-recommended`"
        :games="recommendedGames"
        title="Recommended for you"
        heading-id="recommended-shelf-heading"
        :count="recommendedCount"
        icon="i-lucide-lightbulb"
      />
    </Transition>

    <section
      v-if="!error && (!pending || allGames.length)"
      id="all-games"
      class="recent-list all-games-list"
      aria-labelledby="all-games-heading"
    >
      <header class="shelf-heading">
        <div class="shelf-title">
          <UIcon name="i-lucide-library-big" aria-hidden="true" />
          <h2 id="all-games-heading">All Games</h2>
          <span class="section-count">{{ allGamesCount }}</span>
        </div>
        <div class="all-games-controls">
          <LibraryCompactSelect
            label="Sort all games"
            icon="i-lucide-arrow-up-down"
            :model-value="allGamesSort"
            :options="allGamesSortOptions"
            @update:model-value="setSort"
          />
          <LibraryCompactSelect
            label="Filter all games by tag"
            icon="i-lucide-tags"
            :model-value="selectedTag"
            :options="allGamesTagOptions"
            @update:model-value="setTag"
          />
        </div>
      </header>
      <div v-if="allGames.length" class="all-games-grid">
        <div v-for="game in allGames" :key="game.id" class="all-games-card">
          <GamesGameCard :game="game" compact />
        </div>
      </div>
      <LibraryEmptyState
        v-else
        title="No matching games"
        description="Try another tag or clear the active filter."
      />
    </section>

      <nav
        v-if="currentData && currentData.total > currentData.limit"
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
          :disabled="!currentData.hasMore"
          icon="i-lucide-arrow-right"
          @click="setQuery({ page: page + 1 })"
        >
          Next
        </UButton>
      </nav>
    </template>

  </section>
</template>
