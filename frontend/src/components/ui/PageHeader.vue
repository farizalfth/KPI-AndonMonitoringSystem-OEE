<script setup lang="ts">
defineProps<{ title?: string; description?: string }>();
</script>

<template>
  <div class="page-head">
    <div>
      <h2 v-if="title" class="page-title">{{ title }}</h2>
      <p v-if="description" class="page-desc">{{ description }}</p>
    </div>
    <div class="page-actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<style scoped>
.page-head { margin-bottom: 16px; display: flex; flex-wrap: wrap; align-items: flex-start; justify-content: space-between; gap: 12px 16px; }
.page-title { margin: 0; font-size: 18px; font-weight: 800; letter-spacing: -.3px; color: var(--ink); }
.page-desc { margin: 4px 0 0; font-size: 13px; color: var(--sub); max-width: 72ch; }
.page-actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
</style>
