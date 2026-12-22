<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import { PERMISSIONS } from '@andon/shared';

import CrudPage from '@/modules/masterdata/components/CrudPage.vue';
import type { CrudPageProps } from '@/modules/masterdata/types';
import { PORTAL_CONFIGS } from '@/modules/masterdata/views/portalConfigs';
import { useAuthStore } from '@/stores/auth';

const props = withDefaults(
  defineProps<{ resource?: string; title?: string; description?: string }>(),
  { resource: '', title: undefined, description: undefined },
);

const route = useRoute();
const auth = useAuthStore();

const config = computed<CrudPageProps>(() => {
  const key = props.resource ?? String(route.path.split('/').pop());
  const base = PORTAL_CONFIGS[key] ?? {
    title: key,
    description: 'Portal master data.',
    columns: [],
    fields: [],
  };
  return {
    ...base,
    title: props.title ?? base.title,
    description: props.description ?? base.description,
    resource: key,
    canWrite: auth.hasPermission(PERMISSIONS.MASTERDATA_WRITE),
  };
});
</script>

<template>
  <CrudPage v-bind="config" />
</template>
