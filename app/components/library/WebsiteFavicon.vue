<script setup lang="ts">
import { getWebsiteFaviconUrl } from '~~/shared/utils/website'

const props = withDefaults(defineProps<{
  url: string
  title: string
  faviconUrl?: string | null
}>(), {
  faviconUrl: null,
})

const failed = ref(false)
const source = computed(() => {
  if (props.faviconUrl) return props.faviconUrl
  try {
    return getWebsiteFaviconUrl(props.url)
  } catch {
    return ''
  }
})
const initial = computed(() => props.title.trim().charAt(0).toUpperCase() || '?')

watch(source, () => {
  failed.value = false
})
</script>

<template>
  <span class="website-favicon" aria-hidden="true">
    <img
      v-if="source && !failed"
      :src="source"
      :alt="''"
      width="40"
      height="40"
      loading="lazy"
      referrerpolicy="no-referrer"
      @error="failed = true"
    >
    <span v-else>{{ initial }}</span>
  </span>
</template>
