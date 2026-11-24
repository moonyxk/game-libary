<script setup lang="ts">
import type { Game } from '~~/shared/schemas/game'
import { trackGameClick } from '~~/app/utils/game-click'
import { getGameLauncherPath } from '~~/shared/utils/game-launch'

const props = withDefaults(defineProps<{
  game: Game
  compact?: boolean
}>(), {
  compact: false,
})
const toast = useToast()
const bookmarkCopied = ref(false)

async function copyLauncherBookmark() {
  try {
    const url = new URL(
      getGameLauncherPath(props.game.id),
      window.location.origin,
    )
    await navigator.clipboard.writeText(url.href)
    bookmarkCopied.value = true
    toast.add({
      title: 'Launcher bookmark copied',
      description: `Add “Launch ${props.game.title}” in the Chrome bookmark manager and paste the link.`,
    })
    window.setTimeout(() => (bookmarkCopied.value = false), 1600)
  } catch (error) {
    toast.add({
      title: 'The launcher link could not be copied',
      description: error instanceof Error ? error.message : 'Please try again.',
      color: 'error',
    })
  }
}
</script>

<template>
  <article class="game-card" :class="{ 'game-card-compact': compact }">
    <NuxtLink
      :to="
        game.platform === 'website'
          ? game.sourceUrl
          : `/games/${game.id}`
      "
      :target="game.platform === 'website' ? '_blank' : undefined"
      :rel="game.platform === 'website' ? 'noopener noreferrer' : undefined"
      class="game-card-link"
      :aria-label="`Open ${game.title}`"
      @click="trackGameClick(game.id)"
    >
      <div class="game-cover">
        <LibraryGameArtwork
          :src="game.coverImageUrl"
          :alt="`Artwork for ${game.title}`"
          variant="shelf"
        />
        <span class="platform-chip">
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
        <span class="cover-action" aria-hidden="true">
          <UIcon name="i-lucide-arrow-up-right" />
        </span>
      </div>

      <div class="game-card-content">
        <h2>{{ game.title }}</h2>
        <p v-if="!compact && game.description" class="game-card-description">
          {{ game.description }}
        </p>
        <div v-if="!compact && game.tags.length" class="tag-list" aria-label="Tags">
          <span v-for="tag in game.tags.slice(0, 3)" :key="tag.id" class="tag">
            {{ tag.name }}
          </span>
          <span v-if="game.tags.length > 3" class="tag">
            +{{ game.tags.length - 3 }}
          </span>
        </div>
        <p v-if="compact" class="game-card-platform">
          {{ game.platform === 'steam'
            ? 'Steam'
            : game.platform === 'roblox'
              ? 'Roblox'
              : 'Website' }}
        </p>
      </div>
    </NuxtLink>
    <a
      :href="getGameLauncherPath(game.id)"
      class="game-card-bookmark"
      draggable="true"
      :aria-label="`Add Bookmark for ${game.title}`"
      :title="`Add Bookmark: drag Launch ${game.title} to the bookmarks bar`"
      @click.prevent.stop="copyLauncherBookmark"
    >
      <UIcon
        :name="bookmarkCopied ? 'i-lucide-check' : 'i-lucide-bookmark-plus'"
      />
      <span class="sr-only">Launch {{ game.title }}</span>
    </a>
  </article>
</template>
