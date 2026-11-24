<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';

import { t } from '@/i18n';

const props = withDefaults(
  defineProps<{
    open: boolean;
    title: string;
    description?: string;
    busy?: boolean;
    /** Hide the built-in footer (for custom form actions). */
    bare?: boolean;
  }>(),
  { busy: false, bare: false, description: '' },
);

const emit = defineEmits<{ close: [] }>();

const panel = ref<HTMLElement | null>(null);

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && !props.busy) emit('close');
}

onMounted(() => document.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => document.removeEventListener('keydown', onKeydown));

watch(
  () => props.open,
  async (open) => {
    document.body.classList.toggle('overflow-hidden', open);
    if (open) {
      await Promise.resolve();
      panel.value?.querySelector<HTMLElement>('input, select, textarea, button')?.focus();
    }
  },
);
</script>

<template>
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 pt-10"
      role="dialog"
      aria-modal="true"
      :aria-label="title"
      @click.self="!busy && emit('close')"
    >
      <div ref="panel" class="surface w-full max-w-lg rounded-lg shadow-xl">
        <header class="border-soft flex items-start justify-between gap-4 border-b px-5 py-4">
          <div>
            <h3 class="text-body text-base font-semibold">{{ title }}</h3>
            <p v-if="description" class="text-muted mt-0.5 text-sm">{{ description }}</p>
          </div>
          <button class="hover-surface text-muted rounded p-1" type="button" :disabled="busy" @click="emit('close')">
            <span aria-hidden="true">✕</span>
            <span class="sr-only">{{ t('Close') }}</span>
          </button>
        </header>

        <div class="px-5 py-4">
          <slot />
        </div>

        <footer v-if="!bare" class="border-soft flex justify-end gap-2 border-t px-5 py-3">
          <slot name="footer">
            <button class="btn-secondary" type="button" :disabled="busy" @click="emit('close')">{{ t('Cancel') }}</button>
            <button class="btn-primary" type="button" :disabled="busy">
              {{ busy ? t('Saving…') : t('Save') }}
            </button>
          </slot>
        </footer>
      </div>
    </div>
  </Teleport>
</template>
