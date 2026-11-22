<script setup lang="ts">
import type { PaginatedGames } from '~~/shared/schemas/game'
import {
  getWebsiteHostname,
} from '~~/shared/utils/website'

const search = ref('')
const searchInput = ref<HTMLInputElement>()
const query = computed(() => ({
  platform: 'website' as const,
  query: search.value || undefined,
  sort: 'title',
  page: 1,
  limit: 100,
}))

const { data, pending, error, refresh } = await useFetch<PaginatedGames>(
  '/api/games',
  {
    query,
    watch: [query],
  },
)

const websites = computed(() => data.value?.items ?? [])

useSeoMeta({
  title: 'Websites',
  description: 'A curated list of useful and inspiring websites.',
})

function handleSearchShortcut(event: KeyboardEvent) {
  const target = event.target
  const typing = target instanceof HTMLElement
    && Boolean(target.closest(
      'input, textarea, select, [contenteditable="true"]',
    ))
  const shortcut = (
    (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey))
    || (event.key === '/' && !typing)
  )
  if (!shortcut) return

  event.preventDefault()
  searchInput.value?.focus()
}

onMounted(() => document.addEventListener('keydown', handleSearchShortcut))
onBeforeUnmount(() =>
  document.removeEventListener('keydown', handleSearchShortcut),
)
</script>

<template>
  <section class="websites-page">
    <header class="websites-heading">
      <div>
        <p class="eyebrow">Beyond games</p>
        <h1>Websites worth keeping.</h1>
        <p class="websites-intro">
          A compact collection of useful tools, hidden gems, and things worth
          opening again.
        </p>
      </div>
      <div class="websites-count">
        <span>{{ data?.total ?? 0 }}</span>
        <small>saved websites</small>
      </div>
    </header>

    <label class="website-search">
      <UIcon name="i-lucide-search" aria-hidden="true" />
      <span class="sr-only">Search saved websites</span>
      <input
        ref="searchInput"
        v-model="search"
        type="search"
        placeholder="Search by name, topic, or description..."
        autocomplete="off"
      >
      <span class="website-search-count">
        {{ websites.length }}
      </span>
    </label>

    <div v-if="error" class="error-state website-error" role="alert">
      <UIcon name="i-lucide-circle-alert" />
      <div>
        <h2>The website collection could not be loaded.</h2>
        <p>Check the database connection and try again.</p>
      </div>
      <UButton color="neutral" variant="outline" @click="refresh()">
        Try again
      </UButton>
    </div>

    <div v-else-if="pending && !websites.length" class="website-list">
      <USkeleton v-for="index in 5" :key="index" class="website-row-skeleton" />
    </div>

    <div v-else-if="websites.length" class="website-list">
      <a
        v-for="(website, index) in websites"
        :key="website.id"
        class="website-row"
        :href="website.sourceUrl"
        target="_blank"
        rel="noopener noreferrer"
        :style="{ '--website-index': index }"
      >
        <LibraryWebsiteFavicon
          :url="website.sourceUrl"
          :title="website.title"
          :favicon-url="website.coverImageUrl"
        />
        <span class="website-row-copy">
          <span class="website-row-title">
            <strong>{{ website.title }}</strong>
            <small>{{ getWebsiteHostname(website.sourceUrl) }}</small>
          </span>
          <span v-if="website.description" class="website-description">
            {{ website.description }}
          </span>
        </span>
        <span v-if="website.tags[0]" class="website-category">
          {{ website.tags[0].name }}
        </span>
        <UIcon
          name="i-lucide-arrow-up-right"
          class="website-open-icon"
          aria-hidden="true"
        />
      </a>
    </div>

    <LibraryEmptyState
      v-else
      :title="search ? 'No matching websites' : 'No websites yet'"
      :description="
        search
          ? 'Try a different name or topic.'
          : 'An admin can add the first website from the admin area.'
      "
    />
  </section>
</template>
