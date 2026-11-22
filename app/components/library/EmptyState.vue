<script setup lang="ts">
defineProps<{
  title: string
  description: string
}>()
</script>

<template>
  <div class="empty-state">
    <div class="empty-state-art" aria-hidden="true">
      <span class="empty-state-disc">
        <UIcon name="i-lucide-library-big" />
      </span>
    </div>
    <div>
      <h2>{{ title }}</h2>
      <p>{{ description }}</p>
    </div>
  </div>
</template>
