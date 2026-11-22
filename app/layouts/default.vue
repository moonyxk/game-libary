<script setup lang="ts">
const route = useRoute()
const colorMode = useColorMode()
const config = useRuntimeConfig()
const accountOpen = ref(false)

const activePlatform = computed(() =>
  route.query.platform === 'roblox' ? 'roblox' : 'steam',
)

function toggleColorMode() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
  accountOpen.value = false
}

function revealSearch() {
  void navigateTo({ path: '/', query: { ...route.query, panel: 'search' } })
}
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
        </nav>

        <div class="account-area">
          <button
            class="header-search-button"
            type="button"
            aria-label="Search library"
            @click="revealSearch"
          >
            <UIcon name="i-lucide-search" />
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
            <button type="button" @click="toggleColorMode">
              <UIcon
                :name="
                  colorMode.value === 'dark'
                    ? 'i-lucide-sun'
                    : 'i-lucide-moon'
                "
              />
              {{ colorMode.value === 'dark' ? 'Light theme' : 'Dark theme' }}
            </button>
            <NuxtLink to="/admin" @click="accountOpen = false">
              <UIcon name="i-lucide-lock-keyhole" />
              Admin area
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
    </nav>
  </div>
</template>
