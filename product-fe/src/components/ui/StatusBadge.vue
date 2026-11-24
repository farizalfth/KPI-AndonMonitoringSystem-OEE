<script setup lang="ts">
import { MACHINE_STATUSES, type MachineStatus } from '@andon/shared';
import { computed } from 'vue';

import { t } from '@/i18n';

const props = defineProps<{ status: MachineStatus | string | null | undefined }>();

const label = computed(() => (props.status ? props.status.replace('_', ' ') : t('unknown')));
const tone = computed(() => {
  switch (props.status) {
    case 'RUNNING':
      return 'status-running';
    case 'IDLE':
      return 'status-idle';
    case 'DOWN':
      return 'status-down';
    case 'SETUP':
      return 'status-setup';
    default:
      return 'status-unknown';
  }
});
const known = computed(() => (MACHINE_STATUSES as readonly string[]).includes(String(props.status)));
</script>

<template>
  <span
    class="inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-semibold uppercase tracking-wide"
    :class="tone"
    :title="known ? label : t('Status not set')"
  >
    <span class="h-1.5 w-1.5 rounded-full bg-current opacity-80" aria-hidden="true" />
    {{ label }}
  </span>
</template>
