<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';

import type { MachinePerformanceCard, SupervisorHome } from '@andon/shared';

import PageHeader from '@/components/ui/PageHeader.vue';
import { useAutoRefresh } from '@/composables/useAutoRefresh';
import { currentLocale, t } from '@/i18n';
import { formatNumber } from '@/modules/masterdata/views/format';
import { getRoleHome, rangeForDays } from '@/services/dashboard';

const days = ref(1);
const data = ref<SupervisorHome | null>(null);
const error = ref('');

const query = computed(() => rangeForDays(days.value));

async function load(): Promise<void> {
  try {
    data.value = await getRoleHome<SupervisorHome>(query.value);
    error.value = '';
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : t('Gagal memuat ringkasan supervisor.');
  }
}

const { enabled, lastUpdated, refresh, toggle } = useAutoRefresh(load, 15_000);

onMounted(() => {
  void load();
});

watch(days, () => {
  void load();
});

function localeTag(): string {
  return currentLocale.value === 'EN' ? 'en-US' : 'id-ID';
}

function timeOnly(value: Date): string {
  return value.toLocaleTimeString(localeTag());
}

function statusTone(status: MachinePerformanceCard['status']): string {
  if (status === 'RUNNING') return 'chip-ok';
  if (status === 'DOWN') return 'chip-bad';
  if (status === 'SETUP') return 'chip-warn';
  return 'chip-mute';
}
</script>

<template>
  <section class="space-y-5">
    <PageHeader
      :title="t('Supervisor workspace')"
      :description="t('Pantau KPI, antrean persetujuan work order, downtime, dan defect dari data produksi nyata.')"
    >
      <template #actions>
        <div class="flex items-center gap-2">
          <span class="dot dot-live" aria-hidden="true" />
          <span class="text-muted text-xs">{{ t('Live API') }}</span>
        </div>
        <div class="seg">
          <button v-for="option in [1, 7, 30]" :key="option" :class="{ active: days === option }" @click="days = option">
            {{ option === 1 ? t('Hari ini') : `${option} ${t('hari')}` }}
          </button>
        </div>
        <button class="btn-secondary btn-sm" type="button" @click="toggle">
          {{ enabled ? t('Auto 15s') : t('Auto mati') }}
        </button>
        <button class="btn-secondary btn-sm" type="button" @click="refresh">{{ t('Refresh') }}</button>
      </template>
    </PageHeader>

    <p v-if="lastUpdated" class="text-success num text-[11px]">
      {{ t('Diperbarui') }} {{ timeOnly(lastUpdated) }}
    </p>
    <p v-if="error" class="card p-4 text-sm text-danger">{{ error }}</p>

    <template v-else-if="data">
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div class="kpi">
          <p class="kpi-label">{{ t('Overall OEE') }}</p>
          <p class="kpi-value text-success">{{ formatNumber(data.production.overallOee) }}%</p>
          <p class="kpi-foot">A {{ formatNumber(data.production.availability) }}% · P {{ formatNumber(data.production.performance) }}% · Q {{ formatNumber(data.production.quality) }}%</p>
        </div>
        <div class="kpi">
          <p class="kpi-label">{{ t('Produksi') }}</p>
          <p class="kpi-value">{{ formatNumber(data.production.totalProduction, 0) }}</p>
          <p class="kpi-foot">{{ t('Target') }} {{ formatNumber(data.production.targetQty, 0) }}</p>
        </div>
        <div class="kpi">
          <p class="kpi-label">{{ t('Downtime') }}</p>
          <p class="kpi-value text-danger">{{ formatNumber(data.production.downtimeMinutes, 1) }} {{ t('m') }}</p>
          <p class="kpi-foot">{{ data.machines.down }} {{ t('mesin down') }}</p>
        </div>
        <div class="kpi">
          <p class="kpi-label">{{ t('Perlu approval') }}</p>
          <p class="kpi-value">{{ data.workOrders.pendingApproval }}</p>
          <p class="kpi-foot">{{ data.workOrders.running }} {{ t('work order berjalan') }}</p>
        </div>
      </div>

      <div class="grid gap-4 lg:grid-cols-2">
        <div class="card p-4">
          <div class="flex items-center justify-between">
            <h3 class="text-body text-sm font-bold">{{ t('Antrean work order') }}</h3>
            <RouterLink class="btn-secondary btn-sm" :to="{ name: 'work-orders' }">{{ t('Buka') }}</RouterLink>
          </div>
          <dl class="mt-3 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
            <div><dt class="text-muted">{{ t('Draft') }}</dt><dd class="num font-semibold">{{ data.workOrders.draft }}</dd></div>
            <div><dt class="text-muted">{{ t('Pending') }}</dt><dd class="num font-semibold text-warn">{{ data.workOrders.pendingApproval }}</dd></div>
            <div><dt class="text-muted">{{ t('Approved') }}</dt><dd class="num font-semibold text-success">{{ data.workOrders.approved }}</dd></div>
            <div><dt class="text-muted">{{ t('Completed') }}</dt><dd class="num font-semibold">{{ data.workOrders.completed }}</dd></div>
          </dl>
        </div>

        <div class="card p-4">
          <div class="flex items-center justify-between">
            <h3 class="text-body text-sm font-bold">{{ t('Status mesin') }}</h3>
            <RouterLink class="btn-secondary btn-sm" :to="{ name: 'performance' }">{{ t('Detail') }}</RouterLink>
          </div>
          <dl class="mt-3 grid grid-cols-4 gap-3 text-xs">
            <div><dt class="text-muted">{{ t('Total') }}</dt><dd class="num font-semibold">{{ data.machines.total }}</dd></div>
            <div><dt class="text-muted">{{ t('Running') }}</dt><dd class="num font-semibold text-success">{{ data.machines.running }}</dd></div>
            <div><dt class="text-muted">{{ t('Down') }}</dt><dd class="num font-semibold text-danger">{{ data.machines.down }}</dd></div>
            <div><dt class="text-muted">{{ t('Setup') }}</dt><dd class="num font-semibold text-warn">{{ data.machines.setup }}</dd></div>
          </dl>
        </div>
      </div>

      <div class="grid gap-4 lg:grid-cols-2">
        <div class="card overflow-hidden">
          <h3 class="border-soft text-body border-b px-4 py-3 text-sm font-bold">{{ t('Top 5 downtime') }}</h3>
          <table class="tbl">
            <thead><tr><th>{{ t('Penyebab') }}</th><th class="text-right">{{ t('Menit') }}</th><th class="text-right">{{ t('Kejadian') }}</th></tr></thead>
            <tbody>
              <tr v-for="row in data.topDowntime" :key="row.reason">
                <td class="font-medium">{{ row.reason }}</td>
                <td class="num text-right text-danger">{{ formatNumber(row.minutes, 1) }}</td>
                <td class="num text-right">{{ row.occurrences }}</td>
              </tr>
              <tr v-if="data.topDowntime.length === 0"><td colspan="3" class="text-muted text-center">{{ t('Data not found') }}</td></tr>
            </tbody>
          </table>
        </div>

        <div class="card overflow-hidden">
          <h3 class="border-soft text-body border-b px-4 py-3 text-sm font-bold">{{ t('Top 5 defect') }}</h3>
          <table class="tbl">
            <thead><tr><th>{{ t('Defect') }}</th><th class="text-right">{{ t('Jumlah') }}</th><th class="text-right">{{ t('Persentase') }}</th></tr></thead>
            <tbody>
              <tr v-for="row in data.topNg" :key="row.defectId ?? row.name">
                <td class="font-medium">{{ row.name }}</td>
                <td class="num text-right">{{ row.count }}</td>
                <td class="num text-right text-warn">{{ formatNumber(row.percentage, 1) }}%</td>
              </tr>
              <tr v-if="data.topNg.length === 0"><td colspan="3" class="text-muted text-center">{{ t('Data not found') }}</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card overflow-hidden">
        <div class="border-soft flex items-center justify-between border-b px-4 py-3">
          <h3 class="text-body text-sm font-bold">{{ t('Mesin prioritas') }}</h3>
          <RouterLink class="btn-secondary btn-sm" :to="{ name: 'analytics' }">{{ t('Analytics') }}</RouterLink>
        </div>
        <div v-if="data.machinePerformance.length === 0" class="p-6 text-center text-sm text-muted">
          {{ t('Belum ada mesin aktif.') }}
        </div>
        <div v-else class="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-4">
          <article v-for="machine in data.machinePerformance" :key="machine.id" class="tile">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-bold">{{ machine.itemName ?? machine.name }}</p>
                <p class="num text-muted text-[11px]">{{ machine.code }} · {{ machine.workOrderCode ?? '-' }}</p>
              </div>
              <span class="chip" :class="statusTone(machine.status)">{{ machine.status }}</span>
            </div>
            <div class="mt-3 grid grid-cols-3 gap-1.5 text-center">
              <div class="panel rounded-lg px-1 py-1.5">
                <p class="text-muted text-[10px] font-bold">{{ t('Output') }}</p>
                <p class="num text-xs font-bold">{{ formatNumber(machine.totalOutput, 0) }}</p>
              </div>
              <div class="panel rounded-lg px-1 py-1.5">
                <p class="text-muted text-[10px] font-bold">{{ t('OEE') }}</p>
                <p class="num text-xs font-bold">{{ formatNumber(machine.oee, 1) }}%</p>
              </div>
              <div class="panel rounded-lg px-1 py-1.5">
                <p class="text-muted text-[10px] font-bold">{{ t('Down') }}</p>
                <p class="num text-xs font-bold text-danger">{{ formatNumber(machine.downtimeMinutes, 1) }}{{ t('m') }}</p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </template>
  </section>
</template>
