<script setup lang="ts">
import {
  createGameSchema,
  updateGameSchema,
  type CreateGameInput,
  type Game,
  type GamePlatform,
  type MetadataPreview,
  type MetadataSource,
  type PaginatedGames,
} from '~~/shared/schemas/game'
import { normalizeTagName } from '~~/shared/utils/provider-reference'
import { getApiErrorMessage } from '~~/app/utils/api-error'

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

const platform = ref<GamePlatform>('steam')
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
  form.metadataSource = value
})

watch(isAdmin, async (value) => {
  if (value) {
    await refreshGames()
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
    manualMode.value = false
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
  manualMode.value = false
  Object.assign(form, {
    platform: platform.value,
    externalId: '',
    title: '',
    coverImageUrl: '',
    sourceUrl: '',
    description: null,
    tags: [],
    metadataSource: platform.value as MetadataSource,
    igdbId: null,
  })
}

async function saveGame() {
  savePending.value = true
  try {
    form.tags = tagsInput.value
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean)

    if (editingGameId.value) {
      const input = updateGameSchema.parse(form)
      await $fetch(`/api/admin/games/${editingGameId.value}`, {
        method: 'PATCH',
        body: input,
      })
      toast.add({ title: 'Game updated' })
    } else {
      const input = createGameSchema.parse(form)
      await $fetch('/api/admin/games', {
        method: 'POST',
        body: input,
      })
      toast.add({ title: 'Game added' })
    }

    resetEditor()
    await refreshGames()
  } catch (error) {
    toast.add({
      title: 'The game could not be saved',
      description: getApiErrorMessage(error),
      color: 'error',
    })
  } finally {
    savePending.value = false
  }
}

async function removeGame(game: Game) {
  if (!window.confirm(`Delete “${game.title}” from the library?`)) {
    return
  }

  try {
    await $fetch(`/api/admin/games/${game.id}`, { method: 'DELETE' })
    if (editingGameId.value === game.id) {
      resetEditor()
    }
    toast.add({ title: 'Game deleted' })
    await refreshGames()
  } catch (error) {
    toast.add({
      title: 'The game could not be deleted',
      description: getApiErrorMessage(error),
      color: 'error',
    })
  }
}
</script>

<template>
  <section class="admin-page">
    <div class="admin-heading">
      <div>
        <p class="eyebrow">Private area</p>
        <h1>Library admin</h1>
        <p>Add games, refine their metadata, and keep the collection tidy.</p>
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
      <div class="admin-grid">
        <section class="admin-panel editor-panel">
          <div class="panel-heading">
            <div>
              <p class="eyebrow">Step 1</p>
              <h2>{{ editingGameId ? 'Edit game' : 'Add a game' }}</h2>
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
              v-for="value in (['steam', 'roblox'] as GamePlatform[])"
              :key="value"
              type="button"
              :class="{ active: platform === value }"
              :disabled="Boolean(editingGameId)"
              @click="platform = value"
            >
              <UIcon
                v-if="value === 'steam'"
                name="i-simple-icons-steam"
              />
              <span v-else class="roblox-mark roblox-mark-small" />
              {{ value === 'steam' ? 'Steam' : 'Roblox' }}
            </button>
          </div>

          <div v-if="!editingGameId" class="metadata-lookup">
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
            v-if="!manualMode && !form.title"
            type="button"
            class="manual-toggle"
            @click="enableManualEntry"
          >
            <UIcon name="i-lucide-square-pen" />
            Use manual entry
          </button>

          <div v-if="manualMode || form.title" class="game-editor">
            <div v-if="form.coverImageUrl" class="preview-cover">
              <LibraryGameArtwork
                :src="form.coverImageUrl"
                :alt="form.title || 'Game preview'"
                variant="preview"
                loading="eager"
              />
            </div>

            <div class="form-grid">
              <label v-if="!editingGameId" class="form-field">
                <span>External ID</span>
                <input v-model="form.externalId" type="text" inputmode="numeric">
              </label>
              <label class="form-field form-field-wide">
                <span>Title</span>
                <input v-model="form.title" type="text" maxlength="180">
              </label>
              <label class="form-field form-field-wide">
                <span>Cover image URL</span>
                <input v-model="form.coverImageUrl" type="url">
              </label>
              <label class="form-field form-field-wide">
                <span>Original game URL</span>
                <input v-model="form.sourceUrl" type="url">
              </label>
              <label class="form-field form-field-wide">
                <span>Optional description</span>
                <textarea v-model="form.description" rows="5" maxlength="8000" />
              </label>
              <label class="form-field form-field-wide">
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
                <span>Eigene Tags (durch Kommas getrennt)</span>
                <input
                  v-model="tagsInput"
                  type="text"
                  placeholder="Weitere eigene Tags..."
                >
              </label>
            </div>

            <div class="editor-footer">
              <p>
                {{ editingGameId ? 'Updates the existing entry.' : 'The platform and external ID prevent duplicates.' }}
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
                {{ editingGameId ? 'Save changes' : 'Add game' }}
              </UButton>
            </div>
          </div>
        </section>

        <aside class="admin-sidebar">
          <section class="admin-panel">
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

      <section class="admin-panel manage-panel">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">Library</p>
            <h2>Existing {{ platform === 'steam' ? 'Steam' : 'Roblox' }} games</h2>
          </div>
          <span class="manage-count">
            {{ existingGames?.total ?? 0 }} entries
          </span>
        </div>

        <p v-if="gamesError" class="form-error" role="alert">
          {{ getApiErrorMessage(gamesError, 'The database-backed game list is unavailable.') }}
        </p>
        <div v-else-if="gamesPending" class="manage-list">
          <USkeleton v-for="index in 4" :key="index" class="h-20 w-full" />
        </div>
        <div v-else-if="existingGames?.items.length" class="manage-list">
          <article v-for="game in existingGames.items" :key="game.id">
            <LibraryGameArtwork
              :src="game.coverImageUrl"
              :alt="`Cover for ${game.title}`"
              variant="thumbnail"
            />
            <div class="manage-copy">
              <strong>{{ game.title }}</strong>
              <span>{{ game.tags.map((tag) => tag.name).join(' · ') || 'No tags' }}</span>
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
          title="No games in this tab"
          description="Use the editor above to add the first game."
        />
      </section>
    </template>
  </section>
</template>
