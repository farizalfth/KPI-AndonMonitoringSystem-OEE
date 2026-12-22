<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import PageHeader from '@/components/ui/PageHeader.vue';
import { activeNavigationId, routeMeta } from '@/types/navigation';

const route = useRoute();
const id = computed(() => activeNavigationId(route.path, route.query.nav));
const meta = computed(() => (id.value ? routeMeta[id.value] : undefined));
const title = computed(() => meta.value?.crumb[meta.value.crumb.length - 1]?.label ?? String(route.meta.title ?? 'Module'));
</script>

<template>
  <section>
    <PageHeader :title="title" description="Modul mengikuti struktur menu dan konfigurasi portal produksi." />
    <div class="card p-6">
      <div class="info-title">{{ title }}</div>
      <p class="info-desc">
        Halaman ini tersedia di navigasi dengan breadcrumb dan hak akses yang sama seperti aplikasi portal.
        Data master untuk modul produksi sudah tersambung ke basis data lokal.
      </p>
    </div>
  </section>
</template>

<style scoped>
.info-title { font-size: 15px; font-weight: 800; color: var(--ink); }
.info-desc { margin-top: 8px; font-size: 13px; color: var(--sub); max-width: 680px; }
</style>
