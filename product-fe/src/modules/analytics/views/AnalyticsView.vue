<script setup lang="ts">
import type { AnalyticsDashboard, PerformanceDashboard } from '@andon/shared';
import type { ChartData, ChartOptions } from 'chart.js';

import { computed, onMounted, ref, watch } from 'vue';
import { useAutoRefresh } from '@/composables/useAutoRefresh';
import { currentLocale, t } from '@/i18n';
import { Bar, Doughnut, Line, chartBaseOptions, chartColors } from '@/components/charts/charts';
import { getAnalyticsDashboard, getPerformanceDashboard, rangeForDays } from '@/services/dashboard';

const TABS = ['Production', 'OEE', 'Availability', 'Performance', 'Quality'] as const;
type Tab = (typeof TABS)[number];

function localeTag(): string {
  return currentLocale.value === 'EN' ? 'en-US' : 'id-ID';
}

const days = ref(7);
const tab = ref<Tab>('Production');
const analytics = ref<AnalyticsDashboard | null>(null);
const performance = ref<PerformanceDashboard | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);

async function load(): Promise<void> {
  loading.value = true;
  error.value = null;
  try {
    const query = rangeForDays(days.value);
    [analytics.value, performance.value] = await Promise.all([
      getAnalyticsDashboard(query),
      getPerformanceDashboard(query),
    ]);
  } catch (caught) {
    error.value = caught instanceof Error ? caught.message : t('Gagal memuat data analytics.');
  } finally {
    loading.value = false;
  }
}

onMounted(load);
watch(days, load);

const { enabled: autoRefresh, lastUpdated, refresh, toggle: toggleAutoRefresh } = useAutoRefresh(load, 30_000);

const productionData = computed<ChartData<'bar'>>(() => {
  const colors = chartColors();
  return {
    labels: analytics.value?.productionTrend.map((point) => point.date.slice(5)) ?? [],
    datasets: [
      { label: t('OK'), data: analytics.value?.productionTrend.map((point) => point.okCount) ?? [], backgroundColor: colors.good, borderRadius: 4 },
      { label: t('NG'), data: analytics.value?.productionTrend.map((point) => point.ngCount) ?? [], backgroundColor: colors.bad, borderRadius: 4 },
    ],
  };
});

const oeeData = computed<ChartData<'line'>>(() => {
  const colors = chartColors();
  return {
    labels: oeeTrend.value.map((point) => point.date.slice(5)),
    datasets: [
      { label: t('OEE'), data: oeeTrend.value.map((point) => point.oee * 100), borderColor: colors.oee, backgroundColor: colors.oeeFill, fill: true, tension: 0.35 },
    ],
  };
});

const componentTrendData = computed<ChartData<'line'>>(() => {
  const colors = chartColors();
  return {
    labels: oeeTrend.value.map((point) => point.date.slice(5)),
    datasets: [
      { label: t('Availability'), data: oeeTrend.value.map((point) => point.availability * 100), borderColor: colors.accent, tension: 0.35 },
      { label: t('Performance'), data: oeeTrend.value.map((point) => point.performance * 100), borderColor: colors.eff, tension: 0.35 },
      { label: t('Quality'), data: oeeTrend.value.map((point) => point.quality * 100), borderColor: colors.good, tension: 0.35 },
    ],
  };
});

const machineAvailabilityData = computed<ChartData<'bar'>>(() => {
  const colors = chartColors();
  return {
    labels: performance.value?.machines.map((machine) => machine.code) ?? [],
    datasets: [
      { label: t('Availability (%)'), data: performance.value?.machines.map((machine) => machine.availability) ?? [], backgroundColor: colors.accent, borderRadius: 5 },
    ],
  };
});

const machinePerformanceData = computed<ChartData<'bar'>>(() => {
  const colors = chartColors();
  return {
    labels: performance.value?.machines.map((machine) => machine.code) ?? [],
    datasets: [
      { label: t('Performance (%)'), data: performance.value?.machines.map((machine) => machine.performance) ?? [], backgroundColor: colors.eff, borderRadius: 5 },
    ],
  };
});

const hourlyData = computed<ChartData<'line'>>(() => {
  const colors = chartColors();
  return {
    labels: (performance.value?.hourly ?? []).filter((point) => point.hour >= 6 && point.hour <= 19).map((point) => `${point.hour}:00`),
    datasets: [
      { label: t('Efficiency (%)'), data: (performance.value?.hourly ?? []).filter((point) => point.hour >= 6 && point.hour <= 19).map((point) => point.efficiency), borderColor: colors.accent, tension: 0.35 },
    ],
  };
});

const qualityData = computed<ChartData<'doughnut'>>(() => {
  const kpi = analytics.value?.kpi;
  const colors = chartColors();
  return {
    labels: [t('OK'), t('NG')],
    datasets: [
      { data: [kpi?.totalOk ?? 0, kpi?.totalNg ?? 0], backgroundColor: [colors.good, colors.bad], borderWidth: 0 },
    ],
  };
});

const defectData = computed<ChartData<'bar'>>(() => {
  const colors = chartColors();
  return {
    labels: analytics.value?.paretoDefect.map((row) => row.defectName) ?? [],
    datasets: [
      { label: t('Jumlah NG'), data: analytics.value?.paretoDefect.map((row) => row.count) ?? [], backgroundColor: colors.bad, borderRadius: 5 },
    ],
  };
});

const oeeTrend = computed(() => {
  if (analytics.value?.oeeTrend.length) return analytics.value.oeeTrend;
  const kpi = analytics.value?.kpi;
  return kpi
    ? [{ date: new Date().toISOString().slice(0, 10), shiftName: null, availability: kpi.availability, performance: kpi.performance, quality: kpi.quality, oee: kpi.oee }]
    : [];
});

const barOptions = computed<ChartOptions<'bar'>>(() => {
  const base = chartBaseOptions<'bar'>();
  return {
    ...base,
    plugins: { ...base.plugins, legend: { display: true, position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } } },
  };
});
const lineOptions = computed<ChartOptions<'line'>>(() => {
  const base = chartBaseOptions<'line'>();
  return {
    ...base,
    scales: { ...base.scales, y: { ...base.scales?.y, beginAtZero: true, max: 110 } },
  };
});
const doughnutOptions: ChartOptions<'doughnut'> = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '70%',
  plugins: { legend: { display: true, position: 'bottom', labels: { boxWidth: 10 } } },
};

const kpiCards = computed(() => [
  { label: t('Overall OEE'), value: `${((analytics.value?.kpi.oee ?? 0) * 100).toFixed(2)}%` },
  { label: t('Availability'), value: `${((analytics.value?.kpi.availability ?? 0) * 100).toFixed(2)}%` },
  { label: t('Performance'), value: `${((analytics.value?.kpi.performance ?? 0) * 100).toFixed(2)}%` },
  { label: t('Quality'), value: `${((analytics.value?.kpi.quality ?? 0) * 100).toFixed(2)}%` },
  { label: t('Total Produksi'), value: (analytics.value?.kpi.totalProduction ?? 0).toLocaleString(localeTag()) },
  { label: t('Total NG'), value: (analytics.value?.kpi.totalNg ?? 0).toLocaleString(localeTag()) },
  { label: t('Downtime'), value: `${Math.round((analytics.value?.kpi.totalDowntimeSeconds ?? 0) / 60)} ${t('m')}` },
  { label: t('Planned'), value: `${Math.round((analytics.value?.kpi.plannedSeconds ?? 0) / 60)} ${t('m')}` },
]);
</script>

<template>
  <section class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="text-[11px] font-bold uppercase tracking-[0.14em]" style="color: var(--sub)">{{ t('Reports · Analytics') }}</p>
        <h2 class="mt-1 text-xl font-extrabold tracking-tight" style="color: var(--ink)">{{ t('Production Analytics') }}</h2>
        <p class="text-xs" style="color: var(--sub)">{{ t('Semua angka diagregasi dari log produksi, downtime dan OEE — bukan data hard coded.') }}</p>
        <p v-if="lastUpdated" class="num text-[11px]" style="color: var(--good)">
          {{ t('Diperbarui') }} {{ lastUpdated.toLocaleTimeString(localeTag()) }}
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <div class="seg">
          <button v-for="option in [1, 7, 30]" :key="option" :class="{ active: days === option }" @click="days = option">
            {{ option === 1 ? t('Hari ini') : `${option} ${t('hari')}` }}
          </button>
        </div>
        <button class="btn-secondary btn-sm" type="button" @click="toggleAutoRefresh">
          {{ autoRefresh ? t('Auto 30s') : t('Auto mati') }}
        </button>
        <button class="btn-secondary btn-sm" type="button" @click="refresh">{{ t('Refresh') }}</button>
      </div>
    </div>

    <p v-if="error" class="card p-4 text-sm" style="color: var(--bad)">{{ error }}</p>
    <template v-else-if="analytics && performance">
      <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div v-for="card in kpiCards" :key="card.label" class="kpi">
          <p class="kpi-label">{{ card.label }}</p>
          <p class="kpi-value">{{ card.value }}</p>
        </div>
      </div>

      <div class="seg w-fit max-w-full overflow-x-auto">
        <button v-for="item in TABS" :key="item" :class="{ active: tab === item }" @click="tab = item">{{ t(item) }}</button>
      </div>

      <template v-if="tab === 'Production'">
        <div class="grid gap-4 lg:grid-cols-3">
          <div class="card p-4 lg:col-span-2">
            <h3 class="mb-3 text-sm font-bold" style="color: var(--ink)">{{ t('Production Trend — OK vs NG') }}</h3>
            <div class="h-64"><Bar :data="productionData" :options="barOptions" /></div>
          </div>
          <div class="card overflow-hidden">
            <h3 class="px-4 py-3 text-sm font-bold" style="color: var(--ink)">{{ t('Productivity') }}</h3>
            <div class="max-h-72 overflow-auto">
              <table class="tbl">
                <thead><tr><th>{{ t('Mesin') }}</th><th class="text-right">{{ t('Target') }}</th><th class="text-right">{{ t('Aktual') }}</th><th class="text-right">%</th></tr></thead>
                <tbody>
                  <tr v-for="row in analytics.productivity" :key="`${row.bucket}-${row.machineCode}`">
                    <td class="num font-semibold">{{ row.machineCode }}</td>
                    <td class="num text-right">{{ row.targetQty.toLocaleString(localeTag()) }}</td>
                    <td class="num text-right">{{ row.totalOutput.toLocaleString(localeTag()) }}</td>
                    <td class="num text-right" :style="{ color: row.achievementPercent >= 90 ? 'var(--good)' : 'var(--warn)' }">{{ row.achievementPercent }}</td>
                  </tr>
                  <tr v-if="analytics.productivity.length === 0"><td colspan="4" class="text-center" style="color: var(--sub)">{{ t('Data not found') }}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </template>

      <template v-else-if="tab === 'OEE'">
        <div class="card p-4">
          <h3 class="mb-3 text-sm font-bold" style="color: var(--ink)">{{ t('OEE Trend') }}</h3>
          <div class="h-72"><Line :data="oeeData" :options="lineOptions" /></div>
        </div>
      </template>

      <template v-else-if="tab === 'Availability'">
        <div class="grid gap-4 lg:grid-cols-2">
          <div class="card p-4">
            <h3 class="mb-3 text-sm font-bold" style="color: var(--ink)">{{ t('Availability per mesin') }}</h3>
            <div class="h-64"><Bar :data="machineAvailabilityData" :options="barOptions" /></div>
          </div>
          <div class="card overflow-hidden">
            <h3 class="px-4 py-3 text-sm font-bold" style="color: var(--ink)">{{ t('Ringkasan downtime') }}</h3>
            <div class="max-h-72 overflow-auto">
              <table class="tbl">
                <thead><tr><th>{{ t('Alasan') }}</th><th>{{ t('Mesin') }}</th><th class="text-right">{{ t('Menit') }}</th></tr></thead>
                <tbody>
                  <tr v-for="(row, index) in analytics.downtimeSummary" :key="index">
                    <td>{{ row.abnormalityName ?? row.reasonType }}</td>
                    <td class="num">{{ row.machineCode }}</td>
                    <td class="num text-right">{{ Math.round(row.totalSeconds / 60) }}</td>
                  </tr>
                  <tr v-if="analytics.downtimeSummary.length === 0"><td colspan="3" class="text-center" style="color: var(--sub)">{{ t('Data not found') }}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </template>

      <template v-else-if="tab === 'Performance'">
        <div class="grid gap-4 lg:grid-cols-2">
          <div class="card p-4">
            <h3 class="mb-3 text-sm font-bold" style="color: var(--ink)">{{ t('Performance per mesin') }}</h3>
            <div class="h-64"><Bar :data="machinePerformanceData" :options="barOptions" /></div>
          </div>
          <div class="card p-4">
            <h3 class="mb-3 text-sm font-bold" style="color: var(--ink)">{{ t('Efficiency per jam') }}</h3>
            <div class="h-64"><Line :data="hourlyData" :options="lineOptions" /></div>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="grid gap-4 lg:grid-cols-3">
          <div class="card p-4">
            <h3 class="mb-3 text-sm font-bold" style="color: var(--ink)">{{ t('OK Ratio') }}</h3>
            <div class="h-52"><Doughnut :data="qualityData" :options="doughnutOptions" /></div>
          </div>
          <div class="card p-4 lg:col-span-2">
            <h3 class="mb-3 text-sm font-bold" style="color: var(--ink)">{{ t('Pareto Defect') }}</h3>
            <div class="h-52"><Bar :data="defectData" :options="barOptions" /></div>
          </div>
        </div>
        <div class="card p-4">
          <p class="text-xs" style="color: var(--sub)">{{ t('Komponen OEE dari data aktual') }}</p>
          <div class="mt-3 h-56"><Line :data="componentTrendData" :options="lineOptions" /></div>
        </div>
      </template>
    </template>

    <div v-else-if="loading" class="card p-8 text-center text-sm" style="color: var(--sub)">{{ t('Memuat data analytics…') }}</div>
  </section>
</template>
