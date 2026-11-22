export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxtjs/color-mode',
    'nuxt-auth-utils',
    '@nuxt/eslint',
  ],
  css: ['~/assets/css/main.css'],
  colorMode: {
    preference: 'system',
    fallback: 'dark',
    classSuffix: '',
  },
  image: {
    domains: [
      'cdn.cloudflare.steamstatic.com',
      'steamcdn-a.akamaihd.net',
      'shared.fastly.steamstatic.com',
      'cdn.akamai.steamstatic.com',
      'tr.rbxcdn.com',
      'images.igdb.com',
    ],
  },
  runtimeConfig: {
    adminPassword: '',
    igdb: {
      clientId: '',
      clientSecret: '',
    },
    public: {
      siteName: 'Game Library',
      siteDescription: 'A curated Steam and Roblox game library.',
    },
  },
  app: {
    pageTransition: {
      name: 'page',
      mode: 'out-in',
    },
    head: {
      titleTemplate: '%s · Game Library',
      meta: [
        {
          name: 'description',
          content: 'A curated Steam and Roblox game library.',
        },
      ],
    },
  },
})
