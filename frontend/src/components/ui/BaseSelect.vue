<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string;
    options: Array<{ value: string | number; label: string; disabled?: boolean }>;
    placeholder?: string;
    error?: string;
    hint?: string;
    required?: boolean;
    disabled?: boolean;
  }>(),
  { placeholder: 'Select…', error: '', hint: '' },
);
</script>

<template>
  <label class="block">
    <span class="field-label">
      {{ label }}
      <span v-if="required" class="text-danger">*</span>
    </span>
    <select
      class="field-input"
      :class="error ? 'is-error' : ''"
      :disabled="disabled"
      v-bind="$attrs"
    >
      <option value="" disabled>{{ placeholder }}</option>
      <option
        v-for="option in options"
        :key="option.value"
        :value="option.value"
        :disabled="option.disabled"
      >
        {{ option.label }}
      </option>
    </select>
    <span v-if="error" class="text-danger mt-1 block text-xs">{{ error }}</span>
    <span v-else-if="hint" class="text-muted mt-1 block text-xs">{{ hint }}</span>
  </label>
</template>
