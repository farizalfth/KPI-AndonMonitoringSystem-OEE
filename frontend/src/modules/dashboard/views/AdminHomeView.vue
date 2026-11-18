<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';

import type { AdminHome } from '@andon/shared';

import PageHeader from '@/components/ui/PageHeader.vue';
import { useAutoRefresh } from '@/composables/useAutoRefresh';
import { formatDateTime, formatNumber } from '@/modules/masterdata/views/format';
import { getRoleHome, rangeForDays } from '@/services/dashboard';

const days = ref(1);
const data = ref<AdminHome | null>(null);
const error = ref('');

const query = computed(() => rangeForDays(days.value));

async function load(): Promise<void> {
  try {
    data.value = await getRoleHome<AdminHome>(query.value);
    error.value = '';
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : 'Gagal memuat ringkasan administrator.';
  }
}

const { enabled, lastUpdated, refresh, toggle } = useAutoRefresh(load, 15_000);

onMounted(() => {
  void load();
});

watch(days, () => {
  void load();
});

const workOrderRows = computed(() => {
  if (!data.value) return [];
  return [
    { label: 'Draft', value: data.value.workOrders.draft },
    { label: 'Pending approval', value: data.value.workOrders.pendingApproval },
    { label: 'Approved', value: data.value.workOrders.approved },
    { label: 'Running', value: data.value.workOrders.running },
    { label: 'Completed', value: data.value.workOrders.completed },
  ];
});
</script>

<template>
  <section class="space-y-5">
    <PageHeader
      title="Administrator workspace"
      description="Ringkasan sistem dari database. Akses penuh pengguna, role, dan master data."
    >
      <template #actions>
        <div class="flex items-center gap-2">
          <span class="dot dot-live" aria-hidden="true" />
          <span class="text-muted text-xs">Live API</span>
        </div>
        <div class="seg">
          <button v-for="option in [1, 7, 30]" :key="option" :class="{ active: days === option }" @click="days = option">
            {{ option === 1 ? 'Hari ini' : `${option} hari` }}
          </button>
        </div>
        <button class="btn-secondary btn-sm" type="button" @click="toggle">
          {{ enabled ? 'Auto 15s' : 'Auto mati' }}
        </button>
        <button class="btn-secondary btn-sm" type="button" @click="refresh">Refresh</button>
      </template>
    </PageHeader>

    <p v-if="lastUpdated" class="text-success num text-[11px]">
      Diperbarui {{ lastUpdated.toLocaleTimeString('id-ID') }}
    </p>
    <p v-if="error" class="card p-4 text-sm text-danger">{{ error }}</p>

    <template v-else-if="data">
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div class="kpi">
          <p class="kpi-label">Overall OEE</p>
          <p class="kpi-value text-success">{{ formatNumber(data.production.overallOee) }}%</p>
          <p class="kpi-foot">{{ data.dateFrom }} s.d. {{ data.dateTo }}</p>
        </div>
        <div class="kpi">
          <p class="kpi-label">Produksi</p>
          <p class="kpi-value">{{ formatNumber(data.production.totalProduction, 0) }}</p>
          <p class="kpi-foot">Target {{ formatNumber(data.production.targetQty, 0) }}</p>
        </div>
        <div class="kpi">
          <p class="kpi-label">Work order</p>
          <p class="kpi-value">{{ data.workOrders.total }}</p>
          <p class="kpi-foot">{{ data.workOrders.pendingApproval }} menunggu persetujuan</p>
        </div>
        <div class="kpi">
          <p class="kpi-label">Pengguna aktif</p>
          <p class="kpi-value">{{ data.users.active }}</p>
          <p class="kpi-foot">{{ data.users.total }} pengguna · {{ data.roles }} role</p>
        </div>
      </div>

      <div class="grid gap-4 lg:grid-cols-3">
        <div class="card p-4">
          <h3 class="text-body text-sm font-bold">Status mesin</h3>
          <dl class="mt-3 grid grid-cols-2 gap-3 text-xs">
            <div><dt class="text-muted">Total</dt><dd class="num font-semibold">{{ data.machines.total }}</dd></div>
            <div><dt class="text-muted">Running</dt><dd class="num font-semibold text-success">{{ data.machines.running }}</dd></div>
            <div><dt class="text-muted">Down</dt><dd class="num font-semibold text-danger">{{ data.machines.down }}</dd></div>
            <div><dt class="text-muted">Setup / idle</dt><dd class="num font-semibold">{{ data.machines.setup }} / {{ data.machines.idle }}</dd></div>
          </dl>
          <RouterLink class="btn-secondary btn-sm mt-4" :to="{ name: 'masterdata.machines' }">Kelola mesin</RouterLink>
        </div>

        <div class="card overflow-hidden">
          <h3 class="border-soft text-body border-b px-4 py-3 text-sm font-bold">Status work order</h3>
          <table class="tbl">
            <tbody>
              <tr v-for="row in workOrderRows" :key="row.label">
                <td class="text-muted">{{ row.label }}</td>
                <td class="num text-right font-semibold">{{ row.value }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="card p-4">
          <h3 class="text-body text-sm font-bold">Akses cepat</h3>
          <div class="mt-3 flex flex-wrap gap-2">
            <RouterLink class="btn-secondary btn-sm" :to="{ name: 'masterdata.users' }">Pengguna</RouterLink>
            <RouterLink class="btn-secondary btn-sm" :to="{ name: 'masterdata.roles' }">Role</RouterLink>
            <RouterLink class="btn-secondary btn-sm" :to="{ name: 'performance' }">Performance</RouterLink>
            <RouterLink class="btn-secondary btn-sm" :to="{ name: 'work-orders' }">Work order</RouterLink>
          </div>
          <p class="text-muted mt-4 text-xs">Semua angka dibaca langsung dari API dan database, bukan data lokal browser.</p>
        </div>
      </div>

      <div class="card overflow-hidden">
        <div class="border-soft flex items-center justify-between border-b px-4 py-3">
          <h3 class="text-body text-sm font-bold">Login terakhir</h3>
          <RouterLink class="btn-secondary btn-sm" :to="{ name: 'masterdata.users' }">Kelola pengguna</RouterLink>
        </div>
        <div class="overflow-x-auto">
          <table class="tbl">
            <thead><tr><th>Nama</th><th>Email</th><th>Role</th><th>Login terakhir</th></tr></thead>
            <tbody>
              <tr v-for="user in data.recentUsers" :key="user.id">
                <td class="font-semibold">{{ user.fullName }}</td>
                <td class="text-muted">{{ user.email }}</td>
                <td>{{ user.roleName }}</td>
                <td class="num">{{ formatDateTime(user.lastLoginAt) }}</td>
              </tr>
              <tr v-if="data.recentUsers.length === 0"><td colspan="4" class="text-muted text-center">Belum ada aktivitas login.</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </section>
</template>
