<script setup lang="ts">
import type { Game, PaginatedGames } from '~~/shared/schemas/game'
import { getGameLauncherPath } from '~~/shared/utils/game-launch'

const route = useRoute()
const toast = useToast()
const copied = ref(false)
const launcherCopied = ref(false)
const {
  data: game,
  pending,
  error,
} = await useFetch<Game>(`/api/games/${route.params.id}`)
const relatedQuery = computed(() => ({
  platform: game.value?.platform,
  sort: 'newest',
  page: 1,
  limit: 8,
}))
const { data: relatedGames } = await useFetch<PaginatedGames>('/api/games', {
  immediate: Boolean(game.value),
  query: relatedQuery,
  watch: [relatedQuery],
})

const related = computed(
  () => relatedGames.value?.items.filter(item => item.id !== game.value?.id) ?? [],
)
const formattedDate = computed(() => {
  if (!game.value) return ''
  return new Date(game.value.createdAt).toLocaleDateString()
})
const launcherPath = computed(() =>
  game.value ? getGameLauncherPath(game.value.id) : '/',
)

watchEffect(() => {
  if (game.value) {
    useSeoMeta({
      title: game.value.title,
      description: game.value.description || 'Game library entry.',
    })
  }
})

async function copyGameLink() {
  try {
    await navigator.clipboard.writeText(window.location.href)
    copied.value = true
    window.setTimeout(() => (copied.value = false), 1600)
  } catch (error) {
    toast.add({
      title: 'The game link could not be copied',
      description: error instanceof Error ? error.message : 'Please try again.',
      color: 'error',
    })
  }
}

async function copyLauncherLink() {
  try {
    await navigator.clipboard.writeText(
      new URL(launcherPath.value, window.location.origin).href,
    )
    launcherCopied.value = true
    toast.add({
      title: 'Bookmark link copied',
      description: `Open Chrome's bookmark manager, add “Launch ${game.value?.title}”, and paste the link.`,
    })
    window.setTimeout(() => (launcherCopied.value = false), 1600)
  } catch (error) {
    toast.add({
      title: 'The launcher bookmark could not be copied',
      description: error instanceof Error ? error.message : 'Please try again.',
      color: 'error',
    })
  }
}
</script>

<template>
  <section class="detail-page">
    <div v-if="pending" class="detail-loading">
      <USkeleton class="detail-cover-skeleton" />
      <div class="detail-copy">
        <USkeleton class="h-10 w-2/3" />
        <USkeleton class="h-4 w-full" />
        <USkeleton class="h-4 w-4/5" />
      </div>
    </div>

    <LibraryEmptyState
      v-else-if="error || !game"
      title="Game not found"
      description="This library entry does not exist or is no longer available."
    />

    <article
      v-else
      class="game-detail romm-detail"
      :style="{ '--detail-backdrop': `url(${game.coverImageUrl})` }"
    >
      <div class="detail-backdrop" aria-hidden="true" />
      <div class="detail-backdrop-shade" aria-hidden="true" />

      <div class="romm-detail-header">
        <div class="detail-cover-column">
          <div class="detail-cover">
            <LibraryGameArtwork
              :src="game.coverImageUrl"
              :alt="`Artwork for ${game.title}`"
              variant="detail"
              loading="eager"
            />
          </div>
        </div>

        <div class="detail-header-copy">
          <h1>{{ game.title }}</h1>
          <div class="detail-meta-line">
            <span class="detail-platform">
              <UIcon
                v-if="game.platform === 'steam'"
                name="i-simple-icons-steam"
              />
              <span
                v-else-if="game.platform === 'roblox'"
                class="roblox-mark roblox-mark-small"
              />
              <UIcon v-else name="i-lucide-globe-2" />
              {{ game.platform === 'steam'
                ? 'Steam'
                : game.platform === 'roblox'
                  ? 'Roblox'
                  : 'Website' }}
            </span>
            <span aria-hidden="true">·</span>
            <span>Added {{ formattedDate }}</span>
          </div>

          <div class="detail-actions">
            <UButton
              :to="launcherPath"
              target="_blank"
              rel="noopener noreferrer"
              color="primary"
              icon="i-lucide-arrow-up-right"
            >
              {{ game.platform === 'website' ? 'Open website' : 'Launch game' }}
            </UButton>
            <button
              type="button"
              class="detail-bookmark-link"
              @click="copyLauncherLink"
            >
              <UIcon
                :name="
                  launcherCopied ? 'i-lucide-check' : 'i-lucide-bookmark-plus'
                "
              />
              <span>{{ launcherCopied ? 'Copied' : 'Add Bookmark' }}</span>
            </button>
            <button
              type="button"
              class="detail-icon-action"
              aria-label="Copy game link"
              @click="copyGameLink"
            >
              <UIcon :name="copied ? 'i-lucide-check' : 'i-lucide-link'" />
            </button>
          </div>
          <div class="launcher-bookmark-help">
            <a
              :href="launcherPath"
              draggable="true"
              :aria-label="`Drag Launch ${game.title} to the bookmarks bar`"
            >
              <UIcon name="i-lucide-grip-vertical" />
              <span>Launch {{ game.title }}</span>
            </a>
            <p>
              Drag “Launch {{ game.title }}” to the Chrome bookmarks bar, or
              click Add Bookmark and paste the copied link in the bookmark
              manager.
            </p>
          </div>
        </div>
      </div>

      <div class="romm-detail-content">
        <nav class="detail-tabs" aria-label="Game details">
          <button type="button" class="active">Overview</button>
          <span>{{ game.tags.length }} tags</span>
          <span>{{ game.metadataSource }}</span>
        </nav>

        <div class="detail-overview">
          <p class="detail-description">
            {{ game.description || 'No description has been added for this game yet.' }}
          </p>

          <dl class="detail-facts">
            <div>
              <dt>Platform</dt>
              <dd>
                {{ game.platform === 'steam'
                  ? 'Steam'
                  : game.platform === 'roblox'
                    ? 'Roblox'
                    : 'Website' }}
              </dd>
            </div>
            <div>
              <dt>Tags</dt>
              <dd>
                <span v-for="tag in game.tags" :key="tag.id" class="tag">
                  {{ tag.name }}
                </span>
                <span v-if="!game.tags.length">No tags</span>
              </dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>{{ game.metadataSource }}</dd>
            </div>
          </dl>
        </div>

        <LibraryGameShelf
          v-if="related.length"
          :games="related.slice(0, 6)"
          title="Similar games"
          heading-id="similar-games-heading"
          :count="related.length"
          icon="i-lucide-shapes"
        />
      </div>
    </article>
  </section>
</template>
