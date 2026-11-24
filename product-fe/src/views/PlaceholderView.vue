<script setup lang="ts">
import { useRoute } from 'vue-router';

import PageHeader from '@/components/ui/PageHeader.vue';
import { t } from '@/i18n';

/**
 * Placeholder for the modules owned by the other team members.
 * The route, its permission guard and the navigation entry already exist, so
 * the module can be dropped in without touching the shell.
 */
const route = useRoute();
</script>

<template>
  <section>
    <PageHeader
      :title="t(String(route.meta.title ?? 'Module'))"
      :description="`${t('Planned owner: ')}${t(String(route.meta.plannedBy ?? 'unassigned'))}`"
    />

    <div class="card p-6">
      <h3 class="text-body text-sm font-semibold">{{ t('Not implemented in this phase') }}</h3>
      <p class="text-muted mt-2 max-w-2xl text-sm">
        {{ t('This screen is intentionally a placeholder. The layout, the navigation entry and the permission guard (') }}
        <span class="font-mono text-xs">{{ (route.meta.permissions ?? []).join(', ') }}</span>
        {{ t(') are in place, so the feature owner only has to add the view and register it in ') }}
        <span class="font-mono text-xs">{{ t('src/router/index.ts') }}</span>.
      </p>
      <p class="text-muted mt-4 text-sm">
        {{ t('Check ') }}<span class="font-mono text-xs">{{ t('docs/collaboration.md') }}</span>
        {{ t(' for the agreed API contract and the module ownership split.') }}
      </p>
    </div>
  </section>
</template>
