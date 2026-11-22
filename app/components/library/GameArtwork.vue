<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    src: string
    alt: string
    variant?: 'shelf' | 'spotlight' | 'detail' | 'thumbnail' | 'preview'
    loading?: 'eager' | 'lazy'
  }>(),
  {
    variant: 'shelf',
    loading: 'lazy',
  },
)

const failed = ref(false)
const loaded = ref(false)
const image = ref<HTMLImageElement>()
const fallbackLabel = computed(() =>
  props.alt
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0])
    .join('')
    .toUpperCase(),
)

watch(
  () => props.src,
  () => {
    failed.value = false
    loaded.value = false
    nextTick(syncCachedImage)
  },
)

function syncCachedImage() {
  if (image.value?.complete && image.value.naturalWidth > 0) {
    loaded.value = true
  }
}

onMounted(syncCachedImage)
</script>

<template>
  <div
    class="game-artwork"
    :class="[`game-artwork-${props.variant}`, { 'is-loaded': loaded }]"
  >
    <img
      v-if="!failed"
      ref="image"
      :src="props.src"
      :alt="props.alt"
      :loading="props.loading"
      decoding="async"
      @load="loaded = true"
      @error="failed = true"
    >
    <div
      v-else
      class="game-artwork-fallback"
      role="img"
      :aria-label="`${props.alt} artwork unavailable`"
    >
      <UIcon name="i-lucide-gamepad-2" />
      <strong>{{ fallbackLabel || 'GL' }}</strong>
    </div>
  </div>
</template>
