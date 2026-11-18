<script setup lang="ts">
import type { ChartData, ChartOptions } from 'chart.js';
import type { MachinePerformanceCard, PerformanceDashboard } from '@andon/shared';

import { computed, onMounted, ref, watch } from 'vue';
import { useAutoRefresh } from '@/composables/useAutoRefresh';
import { Bar, Doughnut, Line, chartBaseOptions, chartColors } from '@/components/charts/charts';
import { getPerformanceDashboard, rangeForDays } from '@/services/dashboard';

const days = ref(7);
const data = ref<PerformanceDashboard | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);

async function load(): Promise<void> {
  loading.value = true;
  error.value = null;
  try {
    data.value = await getPerformanceDashboard(rangeForDays(days.value));
  } catch (caught) {
    error.value = caught instanceof Error ? caught.message : 'Gagal memuat data production performance.';
  } finally {
    loading.value = false;
  }
}

onMounted(load);
watch(days, load);

const { enabled: autoRefresh, lastUpdated, refresh, toggle: toggleAutoRefresh } = useAutoRefresh(load, 30_000);

const kpiCards = computed(() => {
  const kpi = data.value?.kpi;
  const colors = chartColors();
  return [
    { label: 'Overall OEE', value: `${kpi?.overallOee ?? 0}%`, foot: 'Availability × Performance × Quality', color: colors.oee },
    { label: 'Availability', value: `${kpi?.availability ?? 0}%`, foot: `${kpi?.downtimeMinutes ?? 0} menit downtime`, color: colors.accent },
    { label: 'Performance', value: `${kpi?.performance ?? 0}%`, foot: 'Aktual vs ideal cycle time', color: colors.eff },
    { label: 'Quality', value: `${kpi?.quality ?? 0}%`, foot: `${kpi?.ngProducts ?? 0} produk NG`, color: colors.good },
    { label: 'Total Production', value: (kpi?.totalProduction ?? 0).toLocaleString('id-ID'), foot: 'OK + NG dari log operator', color: colors.ink },
    { label: 'Target', value: (kpi?.targetQty ?? 0).toLocaleString('id-ID'), foot: 'Work order aktif', color: colors.slate },
    { label: 'NG Ratio', value: `${kpi?.ngRatio ?? 0}%`, foot: 'Bagian dari total produksi', color: colors.bad },
    { label: 'Total Downtime', value: `${kpi?.downtimeMinutes ?? 0} m`, foot: `Planned ${kpi?.plannedMinutes ?? 0} m`, color: colors.loss },
  ];
});

const trendData = computed<ChartData<'bar'>>(() => {
  const colors = chartColors();
  return {
    labels: data.value?.trend.map((point) => point.date.slice(5)) ?? [],
    datasets: [
      { label: 'Target', data: data.value?.trend.map((point) => point.targetQty) ?? [], backgroundColor: colors.plan, borderRadius: 5 },
      { label: 'Aktual', data: data.value?.trend.map((point) => point.totalOutput) ?? [], backgroundColor: colors.accent, borderRadius: 5 },
    ],
  };
});

const componentData = computed<ChartData<'doughnut'>>(() => {
  const kpi = data.value?.kpi;
  const colors = chartColors();
  return {
    labels: ['Availability', 'Performance', 'Quality'],
    datasets: [
      {
        data: [kpi?.availability ?? 0, kpi?.performance ?? 0, kpi?.quality ?? 0],
        backgroundColor: [colors.accent, colors.eff, colors.good],
        borderWidth: 0,
      },
    ],
  };
});

const hourlyData = computed<ChartData<'line'>>(() => {
  const colors = chartColors();
  return {
    labels: (data.value?.hourly ?? []).filter((point) => point.hour >= 6 && point.hour <= 19).map((point) => `${point.hour}:00`),
    datasets: [
      {
        label: 'Efficiency (%)',
        data: (data.value?.hourly ?? []).filter((point) => point.hour >= 6 && point.hour <= 19).map((point) => point.efficiency),
        borderColor: colors.accent,
        backgroundColor: colors.accentFill,
        fill: true,
        tension: 0.35,
        pointRadius: 2,
      },
    ],
  };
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
const doughnutOptions = computed<ChartOptions<'doughnut'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  cutout: '72%',
  plugins: {
    legend: { display: true, position: 'bottom', labels: { boxWidth: 10, font: { size: 10 } } },
  },
}));

function componentsFor(machine: MachinePerformanceCard): Array<{ label: string; value: number }> {
  return [
    { label: 'A', value: machine.availability },
    { label: 'P', value: machine.performance },
    { label: 'Q', value: machine.quality },
  ];
}

function statusTone(status: string): string {
  if (status === 'RUNNING') return 'chip-ok';
  if (status === 'DOWN') return 'chip-bad';
  if (status === 'SETUP') return 'chip-warn';
  return 'chip-mute';
}

function downloadCsv(): void {
  if (!data.value) return;
  const rows = [
    ['Machine', 'Part', 'Status', 'Target', 'Output', 'OK', 'NG', 'OEE (%)'],
    ...data.value.machines.map((machine) => [
      machine.code,
      machine.itemName ?? '-',
      machine.status,
      String(machine.targetQty),
      String(machine.totalOutput),
      String(machine.okCount),
      String(machine.ngCount),
      String(machine.oee),
    ]),
  ];
  const csv = rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `production-performance-${data.value.dateTo}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
</script>

<template>
  <section class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <div class="flex items-center gap-2">
          <span class="dot dot-live" aria-hidden="true" />
          <p class="text-[11px] font-bold uppercase tracking-[0.14em]" style="color: var(--sub)">Live dari sinyal DCS</p>
        </div>
        <h2 class="mt-1 text-xl font-extrabold tracking-tight" style="color: var(--ink)">Production Performance</h2>
        <p class="text-xs" style="color: var(--sub)">
          OEE = Availability × Performance × Quality × 100 · data dihitung dari log produksi nyata.
        </p>
        <p v-if="lastUpdated" class="num text-[11px]" style="color: var(--good)">
          Diperbarui {{ lastUpdated.toLocaleTimeString('id-ID') }}
        </p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <div class="seg">
          <button v-for="option in [1, 7, 30]" :key="option" :class="{ active: days === option }" @click="days = option">
            {{ option === 1 ? 'Hari ini' : `${option} hari` }}
          </button>
        </div>
        <button class="btn-secondary btn-sm" type="button" @click="toggleAutoRefresh">
          {{ autoRefresh ? 'Auto 30s' : 'Auto mati' }}
        </button>
        <button class="btn-secondary btn-sm" type="button" @click="refresh">Refresh</button>
        <button class="btn-primary btn-sm" type="button" @click="downloadCsv">Excel</button>
      </div>
    </div>

    <p v-if="error" class="card p-4 text-sm" style="color: var(--bad)">{{ error }}</p>
    <template v-else-if="data">
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div v-for="card in kpiCards" :key="card.label" class="kpi">
          <p class="kpi-label">{{ card.label }}</p>
          <p class="kpi-value" :style="{ color: card.color }">{{ card.value }}</p>
          <p class="kpi-foot">{{ card.foot }}</p>
        </div>
      </div>

      <div class="grid gap-4 lg:grid-cols-3">
        <div class="card p-4 lg:col-span-2">
          <div class="mb-3 flex items-center justify-between">
            <h3 class="text-sm font-bold" style="color: var(--ink)">Target vs Aktual</h3>
            <span class="chip chip-mute">{{ data.dateFrom }} s.d. {{ data.dateTo }}</span>
          </div>
          <div class="h-64"><Bar :data="trendData" :options="barOptions" /></div>
        </div>
        <div class="card p-4">
          <h3 class="mb-3 text-sm font-bold" style="color: var(--ink)">Komponen OEE</h3>
          <div class="h-40"><Doughnut :data="componentData" :options="doughnutOptions" /></div>
          <p class="kpi-value mt-2 text-center">{{ data.kpi.overallOee }}%</p>
          <p class="kpi-foot text-center">Overall OEE</p>
        </div>
      </div>

      <div class="card overflow-hidden">
        <div class="border-b px-4 py-3" style="border-color: var(--line)">
          <h3 class="text-sm font-bold" style="color: var(--ink)">Machine status</h3>
          <p class="text-xs" style="color: var(--sub)">Status mesin, part, cycle time dan output dari work order aktif.</p>
        </div>
        <div v-if="data.machines.length === 0" class="p-6 text-center text-sm" style="color: var(--sub)">
          Belum ada mesin aktif.
        </div>
        <div v-else class="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
          <article v-for="machine in data.machines" :key="machine.id" class="tile">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-sm font-bold" style="color: var(--ink)">{{ machine.itemName ?? machine.name }}</p>
                <p class="num text-[11px]" style="color: var(--sub)">{{ machine.code }} · {{ machine.workOrderCode ?? '-' }}</p>
              </div>
              <span class="chip" :class="statusTone(machine.status)">{{ machine.status }}</span>
            </div>
            <dl class="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
              <div>
                <dt style="color: var(--sub)">Customer</dt>
                <dd class="font-semibold" style="color: var(--ink)">{{ machine.area ?? '-' }}</dd>
              </div>
              <div>
                <dt style="color: var(--sub)">Cycle time</dt>
                <dd class="num font-semibold" style="color: var(--ink)">
                  {{ machine.cycleTimePlan ?? '-' }} / {{ machine.cycleTimeActual?.toFixed(1) ?? '-' }} s
                </dd>
              </div>
              <div>
                <dt style="color: var(--sub)">Output (Act/Plan)</dt>
                <dd class="num font-semibold" style="color: var(--ink)">
                  {{ machine.totalOutput.toLocaleString('id-ID') }} / {{ machine.targetQty.toLocaleString('id-ID') }}
                </dd>
              </div>
              <div>
                <dt style="color: var(--sub)">Downtime</dt>
                <dd class="num font-semibold" style="color: var(--loss)">{{ machine.downtimeMinutes }} m</dd>
              </div>
            </dl>
            <div class="mt-3 grid grid-cols-3 gap-1.5 text-center">
              <div
                v-for="component in componentsFor(machine)"
                :key="component.label"
                class="panel rounded-lg px-1 py-1.5"
              >
                <p class="text-[10px] font-bold" style="color: var(--sub)">{{ component.label }}</p>
                <p class="num text-xs font-bold" style="color: var(--ink)">{{ component.value }}%</p>
              </div>
            </div>
          </article>
        </div>
      </div>

      <div class="grid gap-4 lg:grid-cols-2">
        <div class="card p-4">
          <h3 class="mb-3 text-sm font-bold" style="color: var(--ink)">Efficiency per jam</h3>
          <div class="h-56"><Line :data="hourlyData" :options="lineOptions" /></div>
        </div>
        <div class="card overflow-hidden">
          <h3 class="px-4 py-3 text-sm font-bold" style="color: var(--ink)">Top 5 Highest Duration Downtime</h3>
          <table class="tbl">
            <thead><tr><th>Penyebab</th><th class="text-right">Menit</th><th class="text-right">Kejadian</th></tr></thead>
            <tbody>
              <tr v-for="row in data.topDowntime" :key="row.reason">
                <td class="font-medium" style="color: var(--ink)">{{ row.reason }}</td>
                <td class="num text-right" style="color: var(--loss)">{{ row.minutes }}</td>
                <td class="num text-right">{{ row.occurrences }}</td>
              </tr>
              <tr v-if="data.topDowntime.length === 0"><td colspan="3" class="text-center" style="color: var(--sub)">Data not found</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card overflow-hidden">
        <div class="flex items-center justify-between border-b px-4 py-3" style="border-color: var(--line)">
          <h3 class="text-sm font-bold" style="color: var(--ink)">KPI per jam</h3>
          <span class="chip chip-mute">Rata-rata per hari</span>
        </div>
        <div class="overflow-x-auto">
          <table class="tbl">
            <thead>
              <tr>
                <th>Jam</th><th class="text-right">Target</th><th class="text-right">Efficiency (%)</th>
                <th class="text-right">OK Ratio (%)</th><th class="text-right">Dandori (m)</th><th class="text-right">Line Stop (m)</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in data.hourly.filter((point) => point.hour >= 6 && point.hour <= 19)" :key="row.hour">
                <td class="num font-semibold">{{ String(row.hour).padStart(2, '0') }}:00</td>
                <td class="num text-right">{{ row.targetQty }}</td>
                <td class="num text-right" :style="{ color: row.efficiency >= 90 ? 'var(--good)' : 'var(--warn)' }">{{ row.efficiency }}</td>
                <td class="num text-right">{{ row.okRatio }}</td>
                <td class="num text-right" style="color: var(--loss)">{{ row.dandoriMinutes }}</td>
                <td class="num text-right" style="color: var(--bad)">{{ row.lineStopMinutes }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card p-4">
        <h3 class="mb-3 text-sm font-bold" style="color: var(--ink)">Top 3 NG Category</h3>
        <div class="flex flex-wrap gap-2">
          <span v-for="row in data.topNg" :key="row.name" class="chip chip-bad">
            {{ row.name }} · {{ row.count }} ({{ row.percentage }}%)
          </span>
          <span v-if="data.topNg.length === 0" class="text-xs" style="color: var(--sub)">Data not found</span>
        </div>
      </div>
    </template>

    <div v-else-if="loading" class="card p-8 text-center text-sm" style="color: var(--sub)">Memuat data…</div>
  </section>
</template>
