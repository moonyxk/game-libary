<script setup lang="ts">
const route = useRoute()
const colorMode = useColorMode()
const config = useRuntimeConfig()

const activePlatform = computed(() =>
  route.query.platform === 'roblox' ? 'roblox' : 'steam',
)

function toggleColorMode() {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}
</script>

<template>
  <div class="app-frame">
    <header class="site-header">
      <div class="header-shell">
        <NuxtLink
          class="brand"
          to="/"
          aria-label="Game Library home"
        >
          <span class="brand-mark" aria-hidden="true">
            <UIcon name="i-lucide-gamepad-2" />
          </span>
          <span>{{ config.public.siteName }}</span>
        </NuxtLink>

        <nav class="platform-tabs" aria-label="Game platform">
          <NuxtLink
            to="/?platform=steam"
            class="platform-tab"
            :class="{ active: activePlatform === 'steam' }"
            :aria-current="activePlatform === 'steam' ? 'page' : undefined"
          >
            <UIcon name="i-simple-icons-steam" />
            Steam
          </NuxtLink>
          <NuxtLink
            to="/?platform=roblox"
            class="platform-tab"
            :class="{ active: activePlatform === 'roblox' }"
            :aria-current="activePlatform === 'roblox' ? 'page' : undefined"
          >
            <span class="roblox-mark" aria-hidden="true" />
            Roblox
          </NuxtLink>
        </nav>

        <div class="header-actions">
          <button
            class="icon-button"
            type="button"
            :aria-label="`Use ${colorMode.value === 'dark' ? 'light' : 'dark'} mode`"
            @click="toggleColorMode"
          >
            <UIcon
              :name="
                colorMode.value === 'dark'
                  ? 'i-lucide-sun'
                  : 'i-lucide-moon'
              "
            />
          </button>
          <UButton
            to="/admin"
            color="neutral"
            variant="soft"
            icon="i-lucide-lock-keyhole"
            aria-label="Open admin area"
          >
            Admin
          </UButton>
        </div>
      </div>
    </header>

    <main class="page-shell">
      <slot />
    </main>

    <footer class="site-footer">
      <p>Steam and Roblox, curated in one place.</p>
    </footer>
  </div>
</template>
