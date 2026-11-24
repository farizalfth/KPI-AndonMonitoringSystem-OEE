<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';

import type { MachinePerformanceCard, OperatorHome } from '@andon/shared';

import PageHeader from '@/components/ui/PageHeader.vue';
import { useAutoRefresh } from '@/composables/useAutoRefresh';
import { currentLocale, t } from '@/i18n';
import { formatDateTime, formatNumber } from '@/modules/masterdata/views/format';
import { getRoleHome, rangeForDays } from '@/services/dashboard';

const days = ref(1);
const data = ref<OperatorHome | null>(null);
const error = ref('');

const query = computed(() => rangeForDays(days.value));

async function load(): Promise<void> {
  try {
    data.value = await getRoleHome<OperatorHome>(query.value);
    error.value = '';
  } catch (cause) {
    error.value = cause instanceof Error ? cause.message : t('Gagal memuat ringkasan operator.');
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
      :title="t('Operator workspace')"
      :description="t('Fokus pada work order, status mesin, event produksi, dan downtime yang masih terbuka.')"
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
          <p class="kpi-label">{{ t('Output hari ini') }}</p>
          <p class="kpi-value text-success">{{ formatNumber(data.production.totalProduction, 0) }}</p>
          <p class="kpi-foot">{{ t('Target') }} {{ formatNumber(data.production.targetQty, 0) }}</p>
        </div>
        <div class="kpi">
          <p class="kpi-label">{{ t('Mesin berjalan') }}</p>
          <p class="kpi-value">{{ data.machines.running }}</p>
          <p class="kpi-foot">{{ t('dari') }} {{ data.machines.total }} {{ t('mesin') }}</p>
        </div>
        <div class="kpi">
          <p class="kpi-label">{{ t('Downtime terbuka') }}</p>
          <p class="kpi-value text-danger">{{ data.openDowntime }}</p>
          <p class="kpi-foot">{{ data.machines.down }} {{ t('mesin status DOWN') }}</p>
        </div>
        <div class="kpi">
          <p class="kpi-label">{{ t('Work order aktif') }}</p>
          <p class="kpi-value">{{ data.workOrders.approved + data.workOrders.running }}</p>
          <p class="kpi-foot">{{ data.workOrders.running }} {{ t('berjalan') }} · {{ data.workOrders.pendingApproval }} {{ t('pending') }}</p>
        </div>
      </div>

      <div class="flex flex-wrap gap-2">
        <RouterLink class="btn-primary btn-sm" :to="{ name: 'operator' }">{{ t('Catat event produksi') }}</RouterLink>
        <RouterLink class="btn-secondary btn-sm" :to="{ name: 'work-orders' }">{{ t('Lihat work order') }}</RouterLink>
        <RouterLink class="btn-secondary btn-sm" :to="{ name: 'andon' }">{{ t('Andon board') }}</RouterLink>
      </div>

      <div class="card overflow-hidden">
        <div class="border-soft border-b px-4 py-3">
          <h3 class="text-body text-sm font-bold">{{ t('Mesin saya') }}</h3>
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
            <p class="text-muted mt-3 text-xs">{{ machine.signalLabel }}</p>
            <div class="mt-2 grid grid-cols-2 gap-1.5 text-center">
              <div class="panel rounded-lg px-1 py-1.5">
                <p class="text-muted text-[10px] font-bold">{{ t('Act / Plan') }}</p>
                <p class="num text-xs font-bold">{{ formatNumber(machine.totalOutput, 0) }} / {{ formatNumber(machine.targetQty, 0) }}</p>
              </div>
              <div class="panel rounded-lg px-1 py-1.5">
                <p class="text-muted text-[10px] font-bold">{{ t('Downtime') }}</p>
                <p class="num text-xs font-bold text-danger">{{ formatNumber(machine.downtimeMinutes, 1) }} {{ t('m') }}</p>
              </div>
            </div>
          </article>
        </div>
      </div>

      <div class="card overflow-hidden">
        <div class="border-soft border-b px-4 py-3">
          <h3 class="text-body text-sm font-bold">{{ t('Event produksi terbaru') }}</h3>
        </div>
        <div class="overflow-x-auto">
          <table class="tbl">
            <thead><tr><th>{{ t('Waktu') }}</th><th>{{ t('Mesin') }}</th><th>{{ t('Event') }}</th><th>{{ t('Hasil') }}</th><th>{{ t('User') }}</th><th>{{ t('Sumber') }}</th></tr></thead>
            <tbody>
              <tr v-for="event in data.recentEvents" :key="event.id">
                <td class="num">{{ formatDateTime(event.occurredAt) }}</td>
                <td class="font-semibold">{{ event.machineCode }}</td>
                <td>{{ event.eventType }}</td>
                <td>{{ event.result ?? (event.defectName ?? '-') }}</td>
                <td class="text-muted">{{ event.userName }}</td>
                <td>{{ event.source }}</td>
              </tr>
              <tr v-if="data.recentEvents.length === 0"><td colspan="6" class="text-muted text-center">{{ t('Belum ada event produksi.') }}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </section>
</template>
