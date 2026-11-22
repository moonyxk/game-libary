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
const { data: steamCollection } = await useFetch<PaginatedGames>('/api/games', {
  key: 'dashboard-steam-games',
  query: {
    platform: 'steam',
    sort: 'newest',
    page: 1,
    limit: 6,
  },
})
const { data: robloxCollection } = await useFetch<PaginatedGames>('/api/games', {
  key: 'dashboard-roblox-games',
  query: {
    platform: 'roblox',
    sort: 'newest',
    page: 1,
    limit: 6,
  },
})
const recentQuery = computed(() => ({
  platform: platform.value,
  sort: 'newest',
  page: 1,
  limit: 12,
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
const featuredGame = computed(
  () =>
    steamCollection.value?.items[0]
    || robloxCollection.value?.items[0],
)
const featuredGames = computed(() => data.value?.items.slice(0, 12) ?? [])
const activeLabel = computed(() =>
  platform.value === 'steam' ? 'Steam' : 'Roblox',
)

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
    <div class="library-dashboard" aria-label="Library overview">
      <NuxtLink
        v-if="featuredGame"
        :to="`/games/${featuredGame.id}`"
        class="dashboard-feature-card"
      >
        <img
          :src="featuredGame.coverImageUrl"
          :alt="`Artwork for ${featuredGame.title}`"
          width="640"
          height="360"
        >
        <span class="dashboard-feature-shade" aria-hidden="true" />
        <div class="dashboard-feature-copy">
          <span class="dashboard-kicker">Library spotlight</span>
          <strong>{{ featuredGame.title }}</strong>
          <span>{{ featuredGame.platform === 'steam' ? 'Steam' : 'Roblox' }}</span>
        </div>
        <span class="dashboard-feature-action" aria-hidden="true">
          <UIcon name="i-lucide-arrow-up-right" />
        </span>
      </NuxtLink>
      <article v-else class="dashboard-feature-card dashboard-feature-placeholder">
        <UIcon name="i-lucide-gamepad-2" />
        <div>
          <span class="dashboard-kicker">Library spotlight</span>
          <strong>Add the first game to begin.</strong>
        </div>
      </article>

      <article class="dashboard-summary-card">
        <div class="summary-heading">
          <span>Library statistics</span>
          <UIcon name="i-lucide-chart-no-axes-column" />
        </div>
        <dl class="summary-list">
          <div>
            <dt>Games</dt>
            <dd>{{ totalCount }}</dd>
          </div>
          <div>
            <dt>Platforms</dt>
            <dd>{{ Number(steamCount > 0) + Number(robloxCount > 0) }}</dd>
          </div>
          <div>
            <dt>Tags</dt>
            <dd>{{ tags?.length ?? 0 }}</dd>
          </div>
        </dl>
      </article>

      <article class="dashboard-active-card">
        <div class="summary-heading">
          <span>Current collection</span>
          <UIcon
            v-if="platform === 'steam'"
            name="i-simple-icons-steam"
          />
          <span v-else class="roblox-mark" aria-hidden="true" />
        </div>
        <strong class="dashboard-total">{{ data?.total ?? 0 }}</strong>
        <p>{{ activeLabel }} games ready to explore.</p>
        <NuxtLink
          class="dashboard-text-link"
          :to="platform === 'steam' ? '/?platform=roblox' : '/?platform=steam'"
        >
          Switch platform
          <UIcon name="i-lucide-arrow-right" />
        </NuxtLink>
      </article>
    </div>

    <section class="browse-section" aria-labelledby="browse-heading">
      <div class="browse-heading">
        <div>
          <p class="eyebrow">{{ activeLabel }} library</p>
          <h1 id="browse-heading">Browse the collection</h1>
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

      <div v-else-if="pending" class="shelf-skeleton" aria-label="Loading games">
        <div v-for="index in 6" :key="index" class="skeleton-card">
          <USkeleton class="skeleton-cover" />
          <USkeleton class="h-4 w-3/4" />
          <USkeleton class="h-3 w-1/3" />
        </div>
      </div>

      <LibraryGameShelf
        v-else-if="featuredGames.length"
        :games="featuredGames"
        :title="`${activeLabel} collection`"
        heading-id="collection-shelf-heading"
        :count="data?.total ?? 0"
      />

      <LibraryEmptyState
        v-else
        :title="
          selectedTag || query.query
            ? 'No matching games'
            : `No ${activeLabel} games yet`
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

    <LibraryGameShelf
      v-if="recentCollection?.items.length"
      :games="recentCollection.items"
      title="Recently added"
      heading-id="recent-shelf-heading"
      :count="recentCollection.total"
    />

    <section class="platform-section" aria-labelledby="platform-heading">
      <header class="section-heading">
        <div class="shelf-title">
          <UIcon name="i-lucide-panels-top-left" aria-hidden="true" />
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
          <span class="platform-card-status success" aria-label="Available" />
          <UIcon name="i-lucide-arrow-right" class="platform-card-arrow" />
        </NuxtLink>
        <NuxtLink class="platform-card" to="/?platform=roblox">
          <span class="platform-card-icon roblox-platform">
            <span class="roblox-mark" aria-hidden="true" />
          </span>
          <span class="platform-card-copy">
            <strong>Roblox</strong>
            <small>{{ robloxCount }} {{ robloxCount === 1 ? 'game' : 'games' }}</small>
          </span>
          <span class="platform-card-status success" aria-label="Available" />
          <UIcon name="i-lucide-arrow-right" class="platform-card-arrow" />
        </NuxtLink>
      </div>
    </section>
  </section>
</template>
