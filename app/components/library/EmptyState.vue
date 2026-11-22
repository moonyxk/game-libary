<script setup lang="ts">
defineProps<{
  title: string
  description: string
}>()
</script>

<template>
  <div class="empty-state">
    <span class="empty-state-icon" aria-hidden="true">
      <UIcon name="i-lucide-library-big" />
    </span>
    <h2>{{ title }}</h2>
    <p>{{ description }}</p>
  </div>
</template>
