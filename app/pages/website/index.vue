<script setup lang="ts">
await navigateTo(
  { path: '/', query: { platform: 'website' } },
  { replace: true, redirectCode: 308 },
)
</script>

<template>
  <span class="sr-only">Redirecting to the website platform.</span>
</template>
