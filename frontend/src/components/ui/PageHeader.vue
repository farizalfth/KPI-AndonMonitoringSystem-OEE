<script setup lang="ts">
defineProps<{ title?: string; description?: string }>();
</script>

<template>
  <div class="mb-4 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h2 v-if="title" class="text-body text-lg font-semibold">{{ title }}</h2>
      <p v-if="description" class="text-muted mt-0.5 text-sm">{{ description }}</p>
    </div>
    <div class="flex items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
