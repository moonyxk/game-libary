<script setup lang="ts">
const route = useRoute()
const colorMode = useColorMode()
const config = useRuntimeConfig()
const accountOpen = ref(false)
const showBackToTop = ref(false)
const recommendedEnabled = useState('showRecommended', () => true)

const activePlatform = computed<'steam' | 'roblox' | 'website' | null>(() => {
  if (route.path.startsWith('/website')) return 'website'
  if (route.path !== '/') return null
  if (route.query.platform === 'website') return 'website'
  return route.query.platform === 'roblox' ? 'roblox' : 'steam'
})
const isWebsitesRoute = computed(() =>
  (route.path === '/' && route.query.platform === 'website')
  || route.path.startsWith('/website'),
)
const isLibraryRoute = computed(() =>
  route.path === '/' && route.query.platform !== 'website',
)

function toggleColorMode() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}

function toggleRecommended() {
  recommendedEnabled.value = !recommendedEnabled.value
}

function revealSearch() {
  void navigateTo({ path: '/', query: { ...route.query, panel: 'search' } })
}

function isTypingTarget(target: EventTarget | null) {
  return target instanceof HTMLElement
    && Boolean(target.closest('input, textarea, select, [contenteditable="true"]'))
}

function handleGlobalKeydown(event: KeyboardEvent) {
  const isSearchShortcut = (
    (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey))
    || ((event.key === '/' || event.code === 'Slash') && !isTypingTarget(event.target))
  )
  if (isSearchShortcut && isLibraryRoute.value) {
    event.preventDefault()
    revealSearch()
    return
  }

  if (event.key === 'Escape') {
    accountOpen.value = false
  }
}

function updateBackToTop() {
  showBackToTop.value = window.scrollY > Math.max(480, window.innerHeight * 0.65)
}

function scrollToTop() {
  window.scrollTo({
    top: 0,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'auto'
      : 'smooth',
  })
}

onMounted(() => {
  const recommendationPreference = localStorage.getItem(
    'game-library:recommended',
  )
  if (recommendationPreference !== null) {
    recommendedEnabled.value = recommendationPreference !== 'off'
  }

  document.addEventListener('keydown', handleGlobalKeydown)
  window.addEventListener('scroll', updateBackToTop, { passive: true })
  updateBackToTop()
})

watch(recommendedEnabled, (value) => {
  if (!import.meta.client) return
  localStorage.setItem('game-library:recommended', value ? 'on' : 'off')
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleGlobalKeydown)
  window.removeEventListener('scroll', updateBackToTop)
})
</script>

<template>
  <div class="app-frame">
    <header class="site-header">
      <div class="header-shell">
        <NuxtLink class="brand" to="/" aria-label="Game Library home">
          <span class="brand-mark" aria-hidden="true">
            <UIcon name="i-lucide-gamepad-2" />
          </span>
          <span class="brand-name">{{ config.public.siteName }}</span>
        </NuxtLink>

        <nav class="romm-primary-nav" aria-label="Primary navigation">
          <NuxtLink
            to="/?platform=steam"
            class="romm-primary-link"
            :class="{ active: activePlatform === 'steam' }"
            :aria-current="activePlatform === 'steam' ? 'page' : undefined"
          >
            <UIcon name="i-simple-icons-steam" />
            <span>Steam</span>
          </NuxtLink>
          <NuxtLink
            to="/?platform=roblox"
            class="romm-primary-link"
            :class="{ active: activePlatform === 'roblox' }"
            :aria-current="activePlatform === 'roblox' ? 'page' : undefined"
          >
            <span class="roblox-mark" aria-hidden="true" />
            <span>Roblox</span>
          </NuxtLink>
          <NuxtLink
            to="/?platform=website"
            class="romm-primary-link"
            :class="{ active: isWebsitesRoute }"
            :aria-current="isWebsitesRoute ? 'page' : undefined"
          >
            <UIcon name="i-lucide-globe-2" />
            <span>Websites</span>
          </NuxtLink>
        </nav>

        <div class="account-area">
          <NuxtLink
            to="/request"
            class="header-search-button nav-request-button"
            aria-label="Request a game"
          >
            <UIcon name="i-lucide-message-square-plus" />
            <span>Request game</span>
          </NuxtLink>
          <button
            v-if="isLibraryRoute"
            class="header-search-button"
            :class="{ active: route.query.panel === 'search' }"
            type="button"
            aria-label="Search library"
            aria-keyshortcuts="Control+K Meta+K /"
            @click="revealSearch"
          >
            <UIcon name="i-lucide-search" />
          </button>
          <button
            v-if="isLibraryRoute"
            class="header-search-button nav-recommendation-button"
            type="button"
            :aria-label="
              recommendedEnabled
                ? 'Hide recommendations'
                : 'Show recommendations'
            "
            :aria-pressed="recommendedEnabled"
            @click="toggleRecommended"
          >
            <UIcon name="i-lucide-lightbulb" />
            <span>Recommended</span>
          </button>
          <a
            href="https://github.com/moonyxk/game-libary"
            class="header-search-button nav-recommendation-button"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open GitHub repository (opens in a new tab)"
          >
            <UIcon name="i-simple-icons-github" />
            <span>Repo</span>
          </a>
          <button
            class="header-search-button nav-theme-button"
            type="button"
            aria-label="Toggle light or dark mode"
            @click="toggleColorMode"
          >
            <ClientOnly>
              <UIcon
                :name="
                  colorMode.value === 'dark'
                    ? 'i-lucide-sun'
                    : 'i-lucide-moon'
                "
              />
              <template #fallback>
                <UIcon name="i-lucide-moon" />
              </template>
            </ClientOnly>
          </button>
          <button
            class="account-button"
            type="button"
            :aria-expanded="accountOpen"
            aria-controls="account-menu"
            aria-label="Open account menu"
            @click="accountOpen = !accountOpen"
          >
            <span class="account-avatar">
              <UIcon name="i-lucide-user-round" />
            </span>
            <span>Admin</span>
            <UIcon name="i-lucide-chevron-down" class="account-caret" />
          </button>
          <div v-if="accountOpen" id="account-menu" class="account-menu">
            <NuxtLink to="/admin" @click="accountOpen = false">
              <UIcon name="i-lucide-lock-keyhole" />
              Library admin
            </NuxtLink>
          </div>
        </div>
      </div>
    </header>

    <main class="page-shell">
      <slot />
    </main>

    <footer class="site-footer">
      <p>{{ config.public.siteName }}</p>
    </footer>

    <Transition name="back-to-top">
      <button
        v-if="showBackToTop"
        class="back-to-top"
        type="button"
        aria-label="Back to top"
        @click="scrollToTop"
      >
        <UIcon name="i-lucide-arrow-up" />
      </button>
    </Transition>

    <nav class="mobile-bottom-nav" aria-label="Primary navigation">
      <NuxtLink
        to="/?platform=steam"
        :class="{ active: activePlatform === 'steam' }"
        aria-label="Steam"
      >
        <UIcon name="i-simple-icons-steam" />
        <span>Steam</span>
      </NuxtLink>
      <NuxtLink
        to="/?platform=roblox"
        :class="{ active: activePlatform === 'roblox' }"
        aria-label="Roblox"
      >
        <span class="roblox-mark" aria-hidden="true" />
        <span>Roblox</span>
      </NuxtLink>
      <NuxtLink
        to="/?platform=website"
        :class="{ active: isWebsitesRoute }"
        aria-label="Websites"
      >
        <UIcon name="i-lucide-globe-2" />
        <span>Websites</span>
      </NuxtLink>
    </nav>
  </div>
</template>
