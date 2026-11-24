<script setup lang="ts">
import { t } from '@/i18n';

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
  { placeholder: '', error: '', hint: '' },
);
</script>

<template>
  <label class="block">
    <span class="field-label">
      {{ t(label) }}
      <span v-if="required" class="text-danger">*</span>
    </span>
    <select
      class="field-input"
      :class="error ? 'is-error' : ''"
      :disabled="disabled"
      v-bind="$attrs"
    >
      <option value="" disabled>{{ placeholder || t('Select…') }}</option>
      <option
        v-for="option in options"
        :key="option.value"
        :value="option.value"
        :disabled="option.disabled"
      >
        {{ t(option.label) }}
      </option>
    </select>
    <span v-if="error" class="text-danger mt-1 block text-xs">{{ t(error) }}</span>
    <span v-else-if="hint" class="text-muted mt-1 block text-xs">{{ t(hint) }}</span>
  </label>
</template>
