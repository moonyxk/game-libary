<script setup lang="ts">
import {
  createGameSchema,
  updateGameSchema,
  type AdminClickStats,
  type CreateGameInput,
  type Game,
  type GamePlatform,
  type MetadataPreview,
  type MetadataSource,
  type PaginatedGames,
} from '~~/shared/schemas/game'
import type {
  GameRequest,
  GameRequestStatus,
} from '~~/shared/schemas/game-request'
import { normalizeTagName } from '~~/shared/utils/provider-reference'
import { getApiErrorMessage } from '~~/app/utils/api-error'
import { getWebsiteFaviconUrl } from '~~/shared/utils/website'

interface SessionResponse {
  loggedIn: boolean
  isAdmin: boolean
  user: {
    id: string
    name: string
  } | null
}

interface IgdbResult {
  id: string
  title: string
  description: string | null
  sourceUrl: string | null
  coverImageUrl: string | null
}

const presetTags = [
  'Horror',
  'Story',
  'Simulator',
  'Olympiaden',
  'Cozy',
  'Party Games',
  'VR',
  'Friendslop',
  'Singleplayer',
  'Multiplayer',
  'Co-op',
  'Survival',
] as const

const toast = useToast()
const password = ref('')
const loginPending = ref(false)
const loginError = ref('')
const {
  data: session,
  refresh: refreshSession,
} = await useFetch<SessionResponse>('/api/auth/session')
const isAdmin = computed(() => session.value?.isAdmin === true)

type AdminView = 'overview' | 'editor' | 'library' | 'requests'
const adminView = ref<AdminView>('overview')
const platform = ref<GamePlatform>('steam')
const librarySearch = ref('')
const librarySort = ref<'newest' | 'title' | 'clicks'>('newest')
const requestFilter = ref<GameRequestStatus>('pending')
const requestAction = ref<{
  id: string
  action: 'approve' | 'reject'
} | null>(null)
const robloxIdType = ref<'place' | 'universe'>('place')
const reference = ref('')
const previewPending = ref(false)
const previewError = ref('')
const manualMode = ref(false)
const editingGameId = ref<string | null>(null)
const savePending = ref(false)
const tagsInput = ref('')
const igdbQuery = ref('')
const igdbPending = ref(false)
const igdbResults = ref<IgdbResult[]>([])
const igdbError = ref('')
const inputTags = computed(() =>
  tagsInput.value
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean),
)

const form = reactive<CreateGameInput>({
  platform: 'steam',
  externalId: '',
  title: '',
  coverImageUrl: '',
  sourceUrl: '',
  description: null,
  tags: [],
  metadataSource: 'steam',
  igdbId: null,
})

const {
  data: existingGames,
  pending: gamesPending,
  error: gamesError,
  refresh: refreshGames,
} = await useFetch<PaginatedGames>('/api/games', {
  immediate: false,
  query: {
    platform,
    limit: 60,
    sort: 'newest',
  },
  watch: [platform],
})
const {
  data: clickStats,
  pending: clickStatsPending,
  error: clickStatsError,
  refresh: refreshClickStats,
} = await useFetch<AdminClickStats>('/api/admin/stats', {
  immediate: false,
})
const {
  data: gameRequests,
  pending: gameRequestsPending,
  error: gameRequestsError,
  refresh: refreshGameRequests,
} = await useFetch<GameRequest[]>('/api/admin/game-requests', {
  immediate: false,
})
const clickCountByGameId = computed(() =>
  new Map(
    clickStats.value?.entries.map(entry => [entry.id, entry.clickCount]) ?? [],
  ),
)
const topClickedEntries = computed(() =>
  clickStats.value?.entries.filter(entry => entry.clickCount > 0).slice(0, 5)
  ?? [],
)
const currentAdminCollection = computed(() =>
  existingGames.value?.platform === platform.value
    ? existingGames.value
    : undefined,
)
const managedGames = computed(() => {
  const search = librarySearch.value.trim().toLocaleLowerCase()
  const items = (currentAdminCollection.value?.items ?? []).filter(game =>
    !search
    || game.title.toLocaleLowerCase().includes(search)
    || game.tags.some(tag => tag.name.toLocaleLowerCase().includes(search)),
  )

  if (librarySort.value === 'title') {
    return items.toSorted((left, right) =>
      left.title.localeCompare(right.title),
    )
  }
  if (librarySort.value === 'clicks') {
    return items.toSorted((left, right) =>
      (clickCountByGameId.value.get(right.id) ?? 0)
      - (clickCountByGameId.value.get(left.id) ?? 0),
    )
  }
  return items
})
const pendingRequestCount = computed(() =>
  gameRequests.value?.filter(request => request.status === 'pending').length
  ?? 0,
)
const filteredGameRequests = computed(() =>
  gameRequests.value?.filter(request =>
    requestFilter.value === request.status,
  ) ?? [],
)

useSeoMeta({
  title: 'Admin',
  robots: 'noindex, nofollow',
})

watch(platform, (value) => {
  if (editingGameId.value) {
    return
  }

  form.platform = value
  form.externalId = ''
  form.metadataSource = value === 'website' ? 'manual' : value
  manualMode.value = value === 'website'
})

watch(() => form.sourceUrl, (value) => {
  if (platform.value !== 'website' || !value) return
  try {
    const url = new URL(value)
    form.externalId = url.hostname
    if (
      !form.coverImageUrl
      || form.coverImageUrl.includes('google.com/s2/favicons')
    ) {
      form.coverImageUrl = getWebsiteFaviconUrl(value)
    }
  } catch {
    // The URL may still be incomplete while the admin is typing.
  }
})

watch(isAdmin, async (value) => {
  if (value) {
    await Promise.all([
      refreshGames(),
      refreshClickStats(),
      refreshGameRequests(),
    ])
  }
}, { immediate: true })

async function login() {
  loginError.value = ''
  loginPending.value = true
  try {
    await $fetch('/api/auth/password', {
      method: 'POST',
      body: { password: password.value },
    })
    password.value = ''
    await refreshSession()
  } catch (error) {
    loginError.value = getApiErrorMessage(error, 'Login failed.')
  } finally {
    loginPending.value = false
  }
}

async function logout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await refreshSession()
  adminView.value = 'overview'
  resetEditor()
}

async function previewMetadata() {
  previewError.value = ''
  previewPending.value = true
  try {
    const preview = await $fetch<MetadataPreview>('/api/metadata/preview', {
      method: 'POST',
      body: {
        platform: platform.value,
        reference: reference.value,
        robloxIdType: robloxIdType.value,
      },
    })
    Object.assign(form, preview)
    tagsInput.value = preview.tags.join(', ')
    manualMode.value = platform.value === 'website'
  } catch (error) {
    previewError.value = getApiErrorMessage(error, 'Metadata lookup failed.')
    manualMode.value = true
  } finally {
    previewPending.value = false
  }
}

function enableManualEntry() {
  manualMode.value = true
  form.metadataSource = 'manual'
  previewError.value = ''
}

async function searchIgdb() {
  igdbError.value = ''
  igdbPending.value = true
  try {
    igdbResults.value = await $fetch<IgdbResult[]>('/api/metadata/igdb/search', {
      query: { query: igdbQuery.value },
    })
  } catch (error) {
    igdbResults.value = []
    igdbError.value = getApiErrorMessage(error, 'IGDB search failed.')
  } finally {
    igdbPending.value = false
  }
}

function applyIgdbResult(result: IgdbResult) {
  form.title = result.title
  form.description = result.description
  form.igdbId = result.id
  form.metadataSource = 'igdb'
  if (result.coverImageUrl) {
    form.coverImageUrl = result.coverImageUrl
  }
  toast.add({
    title: 'IGDB metadata applied',
    description: 'You can edit every field before saving.',
  })
}

function isPresetTagSelected(tag: string) {
  const normalizedTag = normalizeTagName(tag)
  return inputTags.value.some(
    (selectedTag) => normalizeTagName(selectedTag) === normalizedTag,
  )
}

function togglePresetTag(tag: string) {
  const normalizedTag = normalizeTagName(tag)
  const nextTags = isPresetTagSelected(tag)
    ? inputTags.value.filter(
        (selectedTag) => normalizeTagName(selectedTag) !== normalizedTag,
      )
    : [...inputTags.value, tag]

  tagsInput.value = nextTags.join(', ')
}

function editGame(game: Game) {
  adminView.value = 'editor'
  editingGameId.value = game.id
  platform.value = game.platform
  Object.assign(form, {
    ...game,
    description: game.description,
  })
  tagsInput.value = game.tags.map((tag) => tag.name).join(', ')
  reference.value = game.sourceUrl
  manualMode.value = true
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function resetEditor() {
  editingGameId.value = null
  reference.value = ''
  previewError.value = ''
  igdbQuery.value = ''
  igdbResults.value = []
  tagsInput.value = ''
  manualMode.value = platform.value === 'website'
  Object.assign(form, {
    platform: platform.value,
    externalId: '',
    title: '',
    coverImageUrl: '',
    sourceUrl: '',
    description: null,
    tags: [],
    metadataSource: platform.value === 'website'
      ? 'manual'
      : platform.value as MetadataSource,
    igdbId: null,
  })
}

async function saveGame() {
  const wasEditing = Boolean(editingGameId.value)
  savePending.value = true
  try {
    form.tags = tagsInput.value
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)

    if (platform.value === 'website') {
      form.metadataSource = 'manual'
      form.externalId = new URL(form.sourceUrl).hostname
      form.coverImageUrl ||= getWebsiteFaviconUrl(form.sourceUrl)
    }

    if (editingGameId.value) {
      const input = updateGameSchema.parse(form)
      await $fetch(`/api/admin/games/${editingGameId.value}`, {
        method: 'PATCH',
        body: input,
      })
      toast.add({
        title: platform.value === 'website' ? 'Website updated' : 'Game updated',
      })
    } else {
      const input = createGameSchema.parse(form)
      await $fetch('/api/admin/games', {
        method: 'POST',
        body: input,
      })
      toast.add({
        title: platform.value === 'website' ? 'Website added' : 'Game added',
      })
    }

    resetEditor()
    await refreshGames()
    if (wasEditing) {
      adminView.value = 'library'
    }
  } catch (error) {
    toast.add({
      title: platform.value === 'website'
        ? 'The website could not be saved'
        : 'The game could not be saved',
      description: getApiErrorMessage(error),
      color: 'error',
    })
  } finally {
    savePending.value = false
  }
}

async function removeGame(game: Game) {
  const entryType = game.platform === 'website' ? 'website' : 'game'
  if (!window.confirm(`Delete this ${entryType}, “${game.title}”, from the library?`)) {
    return
  }

  try {
    await $fetch(`/api/admin/games/${game.id}`, { method: 'DELETE' })
    if (editingGameId.value === game.id) {
      resetEditor()
    }
    toast.add({
      title: game.platform === 'website' ? 'Website deleted' : 'Game deleted',
    })
    await Promise.all([refreshGames(), refreshClickStats()])
  } catch (error) {
    toast.add({
      title: game.platform === 'website'
        ? 'The website could not be deleted'
        : 'The game could not be deleted',
      description: getApiErrorMessage(error),
      color: 'error',
    })
  }
}

function formatClickCount(value: number) {
  return new Intl.NumberFormat().format(value)
}

function openLibraryFor(value: GamePlatform) {
  platform.value = value
  librarySearch.value = ''
  adminView.value = 'library'
}

async function approveRequest(request: GameRequest) {
  requestAction.value = { id: request.id, action: 'approve' }
  try {
    await $fetch(`/api/admin/game-requests/${request.id}/approve`, {
      method: 'POST',
    })
    toast.add({
      title: 'Game approved',
      description: 'The request was added to the library.',
    })
    await Promise.all([
      refreshGameRequests(),
      refreshGames(),
      refreshClickStats(),
    ])
  } catch (error) {
    toast.add({
      title: 'The game could not be approved',
      description: getApiErrorMessage(error),
      color: 'error',
    })
  } finally {
    requestAction.value = null
  }
}

async function rejectRequest(request: GameRequest) {
  const reason = window.prompt('Optional reason for rejecting this request:')
  if (reason === null) return

  requestAction.value = { id: request.id, action: 'reject' }
  try {
    await $fetch(`/api/admin/game-requests/${request.id}/reject`, {
      method: 'POST',
      body: { reason: reason.trim() || null },
    })
    toast.add({ title: 'Game request declined' })
    await refreshGameRequests()
  } catch (error) {
    toast.add({
      title: 'The request could not be declined',
      description: getApiErrorMessage(error),
      color: 'error',
    })
  } finally {
    requestAction.value = null
  }
}
</script>

<template>
  <section class="admin-page">
    <div class="admin-heading">
      <div>
        <p class="eyebrow">Private area</p>
        <h1>Library admin</h1>
        <p>Add games or websites and keep the collection tidy.</p>
      </div>
      <UButton
        v-if="isAdmin"
        color="neutral"
        variant="outline"
        icon="i-lucide-log-out"
        @click="logout"
      >
        Log out
      </UButton>
    </div>

    <form
      v-if="!isAdmin"
      class="login-card"
      @submit.prevent="login"
    >
      <span class="login-icon" aria-hidden="true">
        <UIcon name="i-lucide-lock-keyhole" />
      </span>
      <div>
        <h2>Admin password</h2>
        <p>
          The password is read only from the server environment and never
          shipped to the browser.
        </p>
      </div>
      <label class="form-field">
        <span>Password</span>
        <input
          v-model="password"
          type="password"
          autocomplete="current-password"
          required
          autofocus
        >
      </label>
      <p v-if="loginError" class="form-error" role="alert">
        {{ loginError }}
      </p>
      <UButton
        type="submit"
        color="primary"
        block
        :loading="loginPending"
      >
        Unlock admin
      </UButton>
    </form>

    <template v-else>
      <nav class="admin-workspace-nav" aria-label="Admin workspace">
        <button
          type="button"
          :class="{ active: adminView === 'overview' }"
          :aria-current="adminView === 'overview' ? 'page' : undefined"
          @click="adminView = 'overview'"
        >
          <UIcon name="i-lucide-layout-dashboard" />
          <span>Overview</span>
        </button>
        <button
          type="button"
          :class="{ active: adminView === 'editor' }"
          :aria-current="adminView === 'editor' ? 'page' : undefined"
          @click="adminView = 'editor'"
        >
          <UIcon name="i-lucide-square-pen" />
          <span>{{ editingGameId ? 'Edit entry' : 'Add entry' }}</span>
        </button>
        <button
          type="button"
          :class="{ active: adminView === 'library' }"
          :aria-current="adminView === 'library' ? 'page' : undefined"
          @click="adminView = 'library'"
        >
          <UIcon name="i-lucide-library-big" />
          <span>Library</span>
          <small>{{ currentAdminCollection?.total ?? 0 }}</small>
        </button>
        <button
          type="button"
          :class="{ active: adminView === 'requests' }"
          :aria-current="adminView === 'requests' ? 'page' : undefined"
          @click="adminView = 'requests'"
        >
          <UIcon name="i-lucide-inbox" />
          <span>Requests</span>
          <small v-if="pendingRequestCount">{{ pendingRequestCount }}</small>
        </button>
      </nav>

      <Transition name="admin-view" mode="out-in">
        <div
          v-if="adminView === 'overview'"
          key="overview"
          class="admin-workspace-view"
        >
          <section class="admin-panel click-stats-panel">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">All-time activity</p>
            <h2>Click statistics</h2>
          </div>
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-refresh-cw"
            :loading="clickStatsPending"
            @click="refreshClickStats()"
          >
            Refresh
          </UButton>
        </div>

        <p v-if="clickStatsError" class="form-error" role="alert">
          {{ getApiErrorMessage(clickStatsError, 'Click statistics are unavailable.') }}
        </p>
        <div v-else-if="clickStatsPending && !clickStats" class="click-stats-grid">
          <USkeleton v-for="index in 4" :key="index" class="click-stat-skeleton" />
        </div>
        <div v-else class="click-stats-content">
          <dl class="click-stats-grid">
            <div>
              <dt>Total clicks</dt>
              <dd>{{ formatClickCount(clickStats?.totalClicks ?? 0) }}</dd>
            </div>
            <div>
              <dt><UIcon name="i-simple-icons-steam" /> Steam</dt>
              <dd>{{ formatClickCount(clickStats?.byPlatform.steam ?? 0) }}</dd>
            </div>
            <div>
              <dt><span class="roblox-mark roblox-mark-small" /> Roblox</dt>
              <dd>{{ formatClickCount(clickStats?.byPlatform.roblox ?? 0) }}</dd>
            </div>
            <div>
              <dt><UIcon name="i-lucide-globe-2" /> Websites</dt>
              <dd>{{ formatClickCount(clickStats?.byPlatform.website ?? 0) }}</dd>
            </div>
          </dl>

          <div class="top-clicks">
            <h3>Most clicked</h3>
            <ol v-if="topClickedEntries.length">
              <li v-for="entry in topClickedEntries" :key="entry.id">
                <span>
                  <strong>{{ entry.title }}</strong>
                  <small>{{ entry.platform === 'website' ? 'Website' : entry.platform }}</small>
                </span>
                <b>{{ formatClickCount(entry.clickCount) }}</b>
              </li>
            </ol>
            <p v-else>No clicks have been tracked yet.</p>
          </div>
        </div>
          </section>

          <section class="admin-panel admin-quick-panel">
            <div>
              <p class="eyebrow">Quick access</p>
              <h2>Open a collection</h2>
            </div>
            <div class="admin-quick-actions">
              <button type="button" @click="openLibraryFor('steam')">
                <UIcon name="i-simple-icons-steam" />
                <span>Steam games</span>
                <UIcon name="i-lucide-arrow-up-right" />
              </button>
              <button type="button" @click="openLibraryFor('roblox')">
                <span class="roblox-mark roblox-mark-small" />
                <span>Roblox games</span>
                <UIcon name="i-lucide-arrow-up-right" />
              </button>
              <button type="button" @click="openLibraryFor('website')">
                <UIcon name="i-lucide-globe-2" />
                <span>Websites</span>
                <UIcon name="i-lucide-arrow-up-right" />
              </button>
              <button type="button" @click="adminView = 'requests'">
                <UIcon name="i-lucide-inbox" />
                <span>
                  Game requests
                  <b v-if="pendingRequestCount">{{ pendingRequestCount }}</b>
                </span>
                <UIcon name="i-lucide-arrow-up-right" />
              </button>
            </div>
          </section>
        </div>

        <div
          v-else-if="adminView === 'editor'"
          key="editor"
          class="admin-grid admin-workspace-view"
        >
        <section class="admin-panel editor-panel">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">Step 1</p>
              <h2>
                {{ editingGameId
                  ? 'Edit entry'
                  : platform === 'website'
                    ? 'Add a website'
                    : 'Add a game' }}
              </h2>
            </div>
            <UButton
              v-if="editingGameId"
              color="neutral"
              variant="ghost"
              icon="i-lucide-x"
              @click="resetEditor"
            >
              Cancel edit
            </UButton>
          </div>

          <div class="editor-platforms" role="group" aria-label="Platform">
            <button
              v-for="
                value in (['steam', 'roblox', 'website'] as GamePlatform[])
              "
              :key="value"
              type="button"
              :class="{ active: platform === value }"
              :disabled="Boolean(editingGameId)"
              @click="platform = value"
            >
              <UIcon v-if="value === 'steam'" name="i-simple-icons-steam" />
              <span
                v-else-if="value === 'roblox'"
                class="roblox-mark roblox-mark-small"
              />
              <UIcon v-else name="i-lucide-globe-2" />
              {{ value === 'steam'
                ? 'Steam'
                : value === 'roblox'
                  ? 'Roblox'
                  : 'Website' }}
            </button>
          </div>

          <div
            v-if="!editingGameId && platform !== 'website'"
            class="metadata-lookup"
          >
            <label class="form-field">
              <span>
                {{ platform === 'steam' ? 'Steam Store URL or App ID' : 'Roblox game URL or ID' }}
              </span>
              <div class="input-with-button">
                <input
                  v-model="reference"
                  type="text"
                  :placeholder="
                    platform === 'steam'
                      ? 'https://store.steampowered.com/app/730'
                      : 'https://www.roblox.com/games/...'
                  "
                  autocomplete="off"
                  @keyup.enter="previewMetadata"
                >
                <UButton
                  color="primary"
                  :loading="previewPending"
                  :disabled="!reference"
                  @click="previewMetadata"
                >
                  Preview
                </UButton>
              </div>
            </label>
            <label v-if="platform === 'roblox'" class="form-field">
              <span>ID type for numeric Roblox input</span>
              <select v-model="robloxIdType">
                <option value="place">Place ID</option>
                <option value="universe">Universe ID</option>
              </select>
            </label>
            <p v-if="previewError" class="form-error" role="alert">
              {{ previewError }}
            </p>
            <button
              v-if="previewError"
              type="button"
              class="text-button"
              @click="enableManualEntry"
            >
              Enter metadata manually instead
            </button>
          </div>

          <button
            v-if="!manualMode && !form.title && platform !== 'website'"
            type="button"
            class="manual-toggle"
            @click="enableManualEntry"
          >
            <UIcon name="i-lucide-square-pen" />
            Use manual entry
          </button>

          <div v-if="manualMode || form.title" class="game-editor">
            <div
              v-if="form.coverImageUrl"
              class="preview-cover"
              :class="{ 'website-preview-cover': platform === 'website' }"
            >
              <LibraryWebsiteFavicon
                v-if="platform === 'website'"
                :url="form.sourceUrl"
                :title="form.title || 'Website preview'"
                :favicon-url="form.coverImageUrl"
              />
              <LibraryGameArtwork
                v-else
                :src="form.coverImageUrl"
                :alt="form.title || 'Game preview'"
                variant="preview"
                loading="eager"
              />
            </div>

            <div class="form-grid">
              <label v-if="!editingGameId" class="form-field">
                <span>{{ platform === 'website' ? 'Website key' : 'External ID' }}</span>
                <input
                  v-model="form.externalId"
                  type="text"
                  :inputmode="platform === 'website' ? 'url' : 'numeric'"
                  :readonly="platform === 'website'"
                >
              </label>
              <label class="form-field form-field-wide">
                <span>Title</span>
                <input v-model="form.title" type="text" maxlength="180">
              </label>
              <label class="form-field form-field-wide">
                <span>{{ platform === 'website' ? 'Favicon URL' : 'Cover image URL' }}</span>
                <input v-model="form.coverImageUrl" type="url">
              </label>
              <label class="form-field form-field-wide">
                <span>{{ platform === 'website' ? 'Website URL' : 'Original game URL' }}</span>
                <input v-model="form.sourceUrl" type="url">
              </label>
              <label
                v-if="platform !== 'website'"
                class="form-field form-field-wide"
              >
                <span>Optional description</span>
                <textarea v-model="form.description" rows="5" maxlength="8000" />
              </label>
              <label
                v-if="platform !== 'website'"
                class="form-field form-field-wide"
              >
                <span>Vordefinierte Tags</span>
                <div class="preset-tags" role="group" aria-label="Preset tags">
                  <button
                    v-for="tag in presetTags"
                    :key="tag"
                    type="button"
                    class="preset-tag"
                    :class="{ selected: isPresetTagSelected(tag) }"
                    :aria-pressed="isPresetTagSelected(tag)"
                    @click="togglePresetTag(tag)"
                  >
                    <UIcon
                      :name="
                        isPresetTagSelected(tag)
                          ? 'i-lucide-check'
                          : 'i-lucide-plus'
                      "
                    />
                    {{ tag }}
                  </button>
                </div>
              </label>
              <label class="form-field form-field-wide">
                <span>
                  {{ platform === 'website'
                    ? 'Kategorien (durch Kommas getrennt)'
                    : 'Eigene Tags (durch Kommas getrennt)' }}
                </span>
                <input
                  v-model="tagsInput"
                  type="text"
                  placeholder="Weitere eigene Tags..."
                >
              </label>
            </div>

            <div class="editor-footer">
              <p>
                {{ platform === 'website'
                  ? 'Websites are identified by their hostname.'
                  : editingGameId
                    ? 'Updates the existing entry.'
                    : 'The platform and external ID prevent duplicates.' }}
              </p>
              <UButton
                color="primary"
                icon="i-lucide-save"
                :loading="savePending"
                :disabled="
                  !form.title ||
                    !form.coverImageUrl ||
                    !form.sourceUrl ||
                    !form.externalId
                "
                @click="saveGame"
              >
                {{ editingGameId
                  ? 'Save changes'
                  : platform === 'website'
                    ? 'Add website'
                    : 'Add game' }}
              </UButton>
            </div>
          </div>
        </section>

        <aside class="admin-sidebar">
          <section v-if="platform !== 'website'" class="admin-panel">
            <div class="panel-heading">
              <div>
                <p class="eyebrow">Optional</p>
                <h2>IGDB enrichment</h2>
              </div>
              <UIcon name="i-lucide-sparkles" />
            </div>
            <p class="panel-copy">
              Search IGDB to replace the title, description, or cover. Your
              selected Steam/Roblox platform and external ID stay unchanged.
            </p>
            <label class="form-field">
              <span>Game search</span>
              <div class="input-with-button">
                <input
                  v-model="igdbQuery"
                  type="search"
                  minlength="2"
                  placeholder="Game title..."
                  @keyup.enter="searchIgdb"
                >
                <UButton
                  color="neutral"
                  variant="outline"
                  :loading="igdbPending"
                  :disabled="igdbQuery.trim().length < 2"
                  @click="searchIgdb"
                >
                  Search
                </UButton>
              </div>
            </label>
            <p v-if="igdbError" class="form-error" role="alert">
              {{ igdbError }}
            </p>
            <div v-if="igdbResults.length" class="igdb-results">
              <article v-for="result in igdbResults" :key="result.id">
                <LibraryGameArtwork
                  v-if="result.coverImageUrl"
                  :src="result.coverImageUrl"
                  :alt="`Cover for ${result.title}`"
                  variant="thumbnail"
                />
                <div>
                  <strong>{{ result.title }}</strong>
                  <button type="button" @click="applyIgdbResult(result)">
                    Apply
                  </button>
                </div>
              </article>
            </div>
          </section>

          <section class="admin-panel session-panel">
            <UIcon name="i-lucide-shield-check" />
            <div>
              <strong>Admin session active</strong>
              <p>Preview and write endpoints are protected server-side.</p>
            </div>
          </section>
        </aside>
      </div>

      <section
        v-else-if="adminView === 'library'"
        key="library"
        class="admin-panel manage-panel admin-workspace-view"
      >
        <div class="panel-heading">
          <div>
            <p class="eyebrow">Library</p>
            <h2>
              Existing
              {{ platform === 'steam'
                ? 'Steam games'
                : platform === 'roblox'
                  ? 'Roblox games'
                  : 'websites' }}
            </h2>
          </div>
          <span class="manage-count">
            {{ currentAdminCollection?.total ?? 0 }} entries
          </span>
        </div>

        <div class="manage-toolbar">
          <div class="admin-platform-switcher" role="group" aria-label="Collection">
            <button
              v-for="value in (['steam', 'roblox', 'website'] as GamePlatform[])"
              :key="value"
              type="button"
              :class="{ active: platform === value }"
              :disabled="Boolean(editingGameId)"
              @click="openLibraryFor(value)"
            >
              {{ value === 'website' ? 'Websites' : value }}
            </button>
          </div>
          <div class="manage-tools">
            <label class="manage-search">
              <UIcon name="i-lucide-search" />
              <span class="sr-only">Search entries</span>
              <input
                v-model="librarySearch"
                type="search"
                placeholder="Search title or tag..."
                autocomplete="off"
              >
            </label>
            <label class="manage-sort">
              <span class="sr-only">Sort entries</span>
              <select v-model="librarySort">
                <option value="newest">Newest</option>
                <option value="title">Name A–Z</option>
                <option value="clicks">Most clicked</option>
              </select>
              <UIcon name="i-lucide-arrow-up-down" />
            </label>
          </div>
        </div>

        <p v-if="gamesError" class="form-error" role="alert">
          {{ getApiErrorMessage(gamesError, 'The database-backed game list is unavailable.') }}
        </p>
        <div
          v-else-if="gamesPending || !currentAdminCollection"
          class="manage-list"
        >
          <USkeleton v-for="index in 4" :key="index" class="h-20 w-full" />
        </div>
        <div v-else-if="managedGames.length" class="manage-list">
          <article v-for="game in managedGames" :key="game.id">
            <LibraryWebsiteFavicon
              v-if="platform === 'website'"
              :url="game.sourceUrl"
              :title="game.title"
              :favicon-url="game.coverImageUrl"
            />
            <LibraryGameArtwork
              v-else
              :src="game.coverImageUrl"
              :alt="`Cover for ${game.title}`"
              variant="thumbnail"
            />
            <div class="manage-copy">
              <strong>{{ game.title }}</strong>
              <span>{{ game.tags.map((tag) => tag.name).join(' · ') || 'No tags' }}</span>
              <small class="entry-click-count">
                <UIcon name="i-lucide-mouse-pointer-click" />
                {{ formatClickCount(clickCountByGameId.get(game.id) ?? 0) }} clicks
              </small>
            </div>
            <div class="manage-actions">
              <UButton
                color="neutral"
                variant="ghost"
                size="sm"
                icon="i-lucide-pencil"
                @click="editGame(game)"
              >
                Edit
              </UButton>
              <UButton
                color="error"
                variant="ghost"
                size="sm"
                icon="i-lucide-trash-2"
                @click="removeGame(game)"
              >
                Delete
              </UButton>
            </div>
          </article>
        </div>
        <LibraryEmptyState
          v-else
          :title="
            librarySearch
              ? 'No matching entries'
              : platform === 'website'
                ? 'No websites yet'
                : 'No games in this tab'
          "
          :description="
            librarySearch
              ? 'Try another title or tag.'
              : platform === 'website'
                ? 'Open Add entry to create the first website.'
                : 'Open Add entry to create the first game.'
          "
        />
      </section>

      <section
        v-else
        key="requests"
        class="admin-panel game-requests-panel admin-workspace-view"
      >
        <div class="panel-heading">
          <div>
            <p class="eyebrow">Community inbox</p>
            <h2>Game requests</h2>
          </div>
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-refresh-cw"
            :loading="gameRequestsPending"
            @click="refreshGameRequests()"
          >
            Refresh
          </UButton>
        </div>

        <div class="request-review-tabs" role="group" aria-label="Request status">
          <button
            v-for="status in (['pending', 'approved', 'rejected'] as GameRequestStatus[])"
            :key="status"
            type="button"
            :class="{ active: requestFilter === status }"
            @click="requestFilter = status"
          >
            {{ status }}
            <small>
              {{ gameRequests?.filter(request => request.status === status).length ?? 0 }}
            </small>
          </button>
        </div>

        <p v-if="gameRequestsError" class="form-error" role="alert">
          {{ getApiErrorMessage(gameRequestsError, 'Game requests are unavailable.') }}
        </p>
        <div
          v-else-if="gameRequestsPending && !gameRequests"
          class="request-review-list"
        >
          <USkeleton v-for="index in 3" :key="index" class="h-28 w-full" />
        </div>
        <div v-else-if="filteredGameRequests.length" class="request-review-list">
          <article
            v-for="request in filteredGameRequests"
            :key="request.id"
            class="request-review-card"
          >
            <div class="request-review-platform">
              <UIcon
                v-if="request.platform === 'steam'"
                name="i-simple-icons-steam"
              />
              <span v-else class="roblox-mark roblox-mark-small" />
              <span>{{ request.platform }}</span>
            </div>
            <div class="request-review-copy">
              <strong>{{ request.reference }}</strong>
              <span>
                {{ new Date(request.createdAt).toLocaleString() }}
                · {{ request.robloxIdType === 'universe' ? 'Universe ID' : 'Place ID' }}
              </span>
              <p v-if="request.note">{{ request.note }}</p>
              <p v-else class="request-no-note">No note included.</p>
              <p v-if="request.reviewNote" class="request-review-note">
                Admin note: {{ request.reviewNote }}
              </p>
            </div>
            <div
              v-if="request.status === 'pending'"
              class="request-review-actions"
            >
              <UButton
                color="primary"
                icon="i-lucide-check"
                :loading="
                  requestAction?.id === request.id
                    && requestAction.action === 'approve'
                "
                :disabled="Boolean(requestAction)"
                @click="approveRequest(request)"
              >
                Approve & add
              </UButton>
              <UButton
                color="neutral"
                variant="outline"
                icon="i-lucide-x"
                :loading="
                  requestAction?.id === request.id
                    && requestAction.action === 'reject'
                "
                :disabled="Boolean(requestAction)"
                @click="rejectRequest(request)"
              >
                Decline
              </UButton>
            </div>
            <span v-else class="request-status" :class="request.status">
              {{ request.status }}
            </span>
          </article>
        </div>
        <LibraryEmptyState
          v-else
          :title="requestFilter === 'pending' ? 'No pending requests' : 'No requests here yet'"
          description="New public game suggestions appear in this inbox."
        />
      </section>
      </Transition>
    </template>
  </section>
</template>
