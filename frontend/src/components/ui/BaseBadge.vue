<script setup lang="ts">
defineProps<{ variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' }>();
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium"
    :class="{
      'badge-success': variant === 'success',
      'badge-warning': variant === 'warning',
      'badge-danger': variant === 'danger',
      'badge-info': variant === 'info',
      'badge-neutral': !variant || variant === 'neutral',
    }"
  >
    <slot />
  </span>
</template>
