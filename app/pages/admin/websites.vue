<script setup lang="ts">
import {
  createWebsiteSchema,
  type CreateWebsiteInput,
  type PaginatedWebsites,
  type Website,
} from '~~/shared/schemas/website'
import { getApiErrorMessage } from '~~/app/utils/api-error'
import { getWebsiteHostname } from '~~/shared/utils/website'

interface SessionResponse {
  loggedIn: boolean
  isAdmin: boolean
}

const toast = useToast()
const password = ref('')
const loginPending = ref(false)
const loginError = ref('')
const savePending = ref(false)
const editingId = ref<string | null>(null)
const {
  data: session,
  refresh: refreshSession,
} = await useFetch<SessionResponse>('/api/auth/session')
const isAdmin = computed(() => session.value?.isAdmin === true)
const form = reactive<CreateWebsiteInput>({
  title: '',
  url: '',
  description: null,
  category: null,
  faviconUrl: null,
})
const {
  data: websites,
  pending: websitesPending,
  error: websitesError,
  refresh: refreshWebsites,
} = await useFetch<PaginatedWebsites>('/api/websites', {
  immediate: false,
  query: { sort: 'newest', limit: 100 },
})

useSeoMeta({
  title: 'Website admin',
  robots: 'noindex, nofollow',
})

watch(isAdmin, async (value) => {
  if (value) await refreshWebsites()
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
  resetForm()
}

function resetForm() {
  editingId.value = null
  Object.assign(form, {
    title: '',
    url: '',
    description: null,
    category: null,
    faviconUrl: null,
  })
}

function editWebsite(website: Website) {
  editingId.value = website.id
  Object.assign(form, {
    title: website.title,
    url: website.url,
    description: website.description,
    category: website.category,
    faviconUrl: website.faviconUrl,
  })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function saveWebsite() {
  savePending.value = true
  try {
    const input = createWebsiteSchema.parse(form)
    await $fetch(
      editingId.value
        ? `/api/admin/websites/${editingId.value}`
        : '/api/admin/websites',
      {
        method: editingId.value ? 'PATCH' : 'POST',
        body: input,
      },
    )
    toast.add({ title: editingId.value ? 'Website updated' : 'Website added' })
    resetForm()
    await refreshWebsites()
  } catch (error) {
    toast.add({
      title: 'The website could not be saved',
      description: getApiErrorMessage(error),
      color: 'error',
    })
  } finally {
    savePending.value = false
  }
}

async function removeWebsite(website: Website) {
  if (!window.confirm(`Delete “${website.title}” from the collection?`)) return

  try {
    await $fetch(`/api/admin/websites/${website.id}`, { method: 'DELETE' })
    if (editingId.value === website.id) resetForm()
    toast.add({ title: 'Website deleted' })
    await refreshWebsites()
  } catch (error) {
    toast.add({
      title: 'The website could not be deleted',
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
        <h1>Website admin</h1>
        <p>Add useful links and keep the website collection tidy.</p>
      </div>
      <div class="admin-heading-actions website-admin-heading-actions">
        <UButton
          color="neutral"
          variant="outline"
          icon="i-lucide-gamepad-2"
          to="/admin"
        >
          Games
        </UButton>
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
    </div>

    <form v-if="!isAdmin" class="login-card" @submit.prevent="login">
      <span class="login-icon" aria-hidden="true">
        <UIcon name="i-lucide-lock-keyhole" />
      </span>
      <div>
        <h2>Admin password</h2>
        <p>Sign in with the shared admin password to manage websites.</p>
      </div>
      <label class="form-field">
        <span>Password</span>
        <input v-model="password" type="password" autocomplete="current-password" required autofocus>
      </label>
      <p v-if="loginError" class="form-error" role="alert">{{ loginError }}</p>
      <UButton type="submit" color="primary" block :loading="loginPending">
        Unlock admin
      </UButton>
    </form>

    <template v-else>
      <section class="admin-panel website-editor-panel">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">Collection</p>
            <h2>{{ editingId ? 'Edit website' : 'Add a website' }}</h2>
          </div>
          <UButton
            v-if="editingId"
            color="neutral"
            variant="ghost"
            icon="i-lucide-x"
            @click="resetForm"
          >
            Cancel edit
          </UButton>
        </div>
        <form class="website-editor-form" @submit.prevent="saveWebsite">
          <div class="website-editor-preview">
            <LibraryWebsiteFavicon
              v-if="form.url"
              :url="form.url"
              :title="form.title || 'Website'"
              :favicon-url="form.faviconUrl"
            />
            <span v-else class="website-preview-placeholder">
              <UIcon name="i-lucide-globe-2" />
            </span>
            <div>
              <strong>{{ form.title || 'Website title' }}</strong>
              <small>{{ form.category || 'Category' }}</small>
            </div>
          </div>
          <div class="form-grid">
            <label class="form-field form-field-wide">
              <span>Title</span>
              <input v-model="form.title" type="text" maxlength="180" required>
            </label>
            <label class="form-field form-field-wide">
              <span>Website URL</span>
              <input v-model="form.url" type="url" placeholder="https://example.com" required>
            </label>
            <label class="form-field">
              <span>Category</span>
              <input v-model="form.category" type="text" maxlength="40" placeholder="Design, Tools, Fun...">
            </label>
            <label class="form-field">
              <span>Custom favicon URL (optional)</span>
              <input v-model="form.faviconUrl" type="url" placeholder="https://example.com/icon.png">
            </label>
            <label class="form-field form-field-wide">
              <span>Short description</span>
              <textarea v-model="form.description" rows="3" maxlength="1200" />
            </label>
          </div>
          <div class="editor-footer">
            <p>A favicon is detected automatically when no custom icon is set.</p>
            <UButton
              type="submit"
              color="primary"
              icon="i-lucide-save"
              :loading="savePending"
            >
              {{ editingId ? 'Save changes' : 'Add website' }}
            </UButton>
          </div>
        </form>
      </section>

      <section class="admin-panel manage-panel">
        <div class="panel-heading">
          <div>
            <p class="eyebrow">Saved links</p>
            <h2>Existing websites</h2>
          </div>
          <span class="manage-count">{{ websites?.total ?? 0 }} entries</span>
        </div>
        <p v-if="websitesError" class="form-error" role="alert">
          {{ getApiErrorMessage(websitesError, 'The website list is unavailable.') }}
        </p>
        <div v-else-if="websitesPending" class="manage-list">
          <USkeleton v-for="index in 4" :key="index" class="h-20 w-full" />
        </div>
        <div v-else-if="websites?.items.length" class="manage-list website-manage-list">
          <article v-for="website in websites.items" :key="website.id">
            <LibraryWebsiteFavicon
              :url="website.url"
              :title="website.title"
              :favicon-url="website.faviconUrl"
            />
            <div class="manage-copy">
              <strong>{{ website.title }}</strong>
              <span>{{ website.category || getWebsiteHostname(website.url) }}</span>
            </div>
            <div class="manage-actions">
              <UButton color="neutral" variant="ghost" size="sm" icon="i-lucide-pencil" @click="editWebsite(website)">
                Edit
              </UButton>
              <UButton color="error" variant="ghost" size="sm" icon="i-lucide-trash-2" @click="removeWebsite(website)">
                Delete
              </UButton>
            </div>
          </article>
        </div>
        <LibraryEmptyState
          v-else
          title="No websites yet"
          description="Use the form above to add the first website."
        />
      </section>
    </template>
  </section>
</template>
