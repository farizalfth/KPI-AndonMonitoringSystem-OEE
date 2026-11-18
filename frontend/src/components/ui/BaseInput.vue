<script setup lang="ts">
defineProps<{ label: string; error?: string; hint?: string; required?: boolean }>();
</script>

<template>
  <label class="block">
    <span class="field-label">
      {{ label }}
      <span v-if="required" class="text-danger">*</span>
    </span>
    <input
      class="field-input"
      :class="error ? 'is-error' : ''"
      :aria-invalid="Boolean(error)"
      v-bind="$attrs"
    />
    <span v-if="error" class="text-danger mt-1 block text-xs">{{ error }}</span>
    <span v-else-if="hint" class="text-muted mt-1 block text-xs">{{ hint }}</span>
  </label>
</template>
