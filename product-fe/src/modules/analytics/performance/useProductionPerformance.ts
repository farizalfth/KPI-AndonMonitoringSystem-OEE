import { computed, onMounted, onUnmounted, reactive, ref } from 'vue';

import { currentLocale, t } from '@/i18n';

import {
  HOURS,
  TODAY,
  TARGET_EFF,
  TARGET_OK,
  advance,
  buildGantt,
  buildKpiRows,
  clockText,
  createState,
  dateLabel,
  durText,
  f1,
  summarize,
  toMin,
} from './production-performance';
import { loadPerformanceData, referenceData, type PerformanceData } from './performance-data';

const SLOT_LABELS = ['Awal', 'Tengah', 'Akhir'] as const;

function minutesNow(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
}

export function useProductionPerformance() {
  const data = ref<PerformanceData>(referenceData());
  const state = reactive(createState());
  const loading = ref(false);
  const nowTick = ref(0);
  let clockTimer: number | undefined;
  let dataTimer: number | undefined;
  let fetching = false;

  async function refresh(): Promise<void> {
    if (fetching) return;
    fetching = true;
    loading.value = true;
    try {
      const next = await loadPerformanceData();
      data.value = next;
      state.output = { act: next.machine.totalOutput, plan: next.machine.targetQty };
      state.cycle = {
        plan: next.machine.cyclePlan ?? 0,
        act: next.machine.cycleActual ?? next.machine.cyclePlan ?? 0,
      };
      state.scwMinutes = next.source === 'demo' ? 10.8 : 0;
      state.weight.slots = next.weight ?? SLOT_LABELS.map((label) => ({ label, value: null }));
      if (next.source === 'api') state.clock = minutesNow();
    } finally {
      fetching = false;
      loading.value = false;
    }
  }

  onMounted(() => {
    void refresh();
    clockTimer = window.setInterval(() => {
      nowTick.value += 1;
      if (data.value.source === 'api') state.clock = minutesNow();
      else advance(state, 0.5);
    }, 500);
    dataTimer = window.setInterval(() => void refresh(), 5000);
  });

  onUnmounted(() => {
    if (clockTimer !== undefined) window.clearInterval(clockTimer);
    if (dataTimer !== undefined) window.clearInterval(dataTimer);
  });

  const source = computed(() => data.value.source);
  const clock = computed(() => clockText(state.clock));
  const signal = computed(() => `${t('sinyal')} ${data.value.machine.code} · ${clock.value}`);
  const factory = computed(() => data.value.machine.area ?? 'Factory 2');
  const today = computed(() => dateLabel(
    data.value.date || TODAY,
    currentLocale.value === 'EN' ? 'en-US' : 'id-ID',
  ));
  const statusLabel = computed(() => {
    if (data.value.source === 'demo') return state.status;
    const statuses: Record<string, string> = { DOWN: 'STOP', SETUP: 'WAIT', IDLE: 'IDLE', RUNNING: 'RUNNING' };
    return statuses[data.value.machine.status] ?? data.value.machine.status;
  });
  const action = computed(() => {
    if (statusLabel.value === 'STOP') return { label: 'SCW · STOP', note: t('Alarm aktif · operator isi penyebab') };
    if (statusLabel.value === 'WAIT') return { label: 'SCW · WAIT', note: t('Mode auto mati') };
    if (statusLabel.value === 'IDLE') return { label: 'IDLE', note: t('Mesin belum berproduksi') };
    if (statusLabel.value === 'DANDORI') return { label: 'TUNGGU SHOT', note: t('Dandori ditutup oleh shot pertama') };
    return { label: 'RUNNING', note: t('Tidak ada SCW terbuka') };
  });
  const runningFor = computed(() => {
    void nowTick.value;
    if (data.value.source === 'demo') return durText(state.clock - state.since);
    const at = data.value.machine.lastEventAt;
    if (!at) return '—';
    const minutes = (Date.now() - Date.parse(at)) / 60_000;
    return Number.isNaN(minutes) ? '—' : durText(minutes);
  });
  const outputPct = computed(() => {
    const target = data.value.machine.targetQty;
    return target > 0 ? Math.min(100, data.value.machine.totalOutput / target * 100) : 0;
  });
  const summary = computed(() => summarize(data.value.kpi));
  const kpiRows = computed(() => buildKpiRows(data.value.kpi));
  const gantt = computed(() => buildGantt(state.clock, data.value.shifts[0]?.minutes ?? toMin('16:15')));
  const downtime = computed(() => {
    if (data.value.source === 'api') {
      return f1(data.value.machine.downtimeMinutes || summary.value.stop);
    }
    const active = state.status === 'STOP' || state.status === 'WAIT' ? state.clock - state.since : 0;
    return f1(summary.value.stop + state.scwMinutes + active);
  });
  const weightSlots = computed(() => {
    const { std, lo, hi } = state.weight;
    const position = (value: number): number => Math.max(4, Math.min(96, (value - (std - lo * 2)) / ((lo + hi) * 2) * 100));
    return state.weight.slots.map((slot) => ({
      label: slot.label,
      value: slot.value,
      position: slot.value === null ? 0 : position(slot.value),
      delta: slot.value === null ? null : slot.value - std,
      ok: slot.value !== null && Math.abs(slot.value - std) <= hi,
    }));
  });
  const weightOk = computed(() => weightSlots.value.filter((slot) => slot.ok).length);
  const hasWeight = computed(() => data.value.weight !== null);
  const part = computed(() => ({
    code: data.value.machine.itemCode ?? '—',
    name: data.value.machine.itemName ?? '—',
    customer: data.value.source === 'demo' ? 'PT. TOYOTA MOTOR MANUFACTURING INDONESIA' : null,
    sebango: data.value.source === 'demo' ? 'U0-2931-118A' : null,
    mold: data.value.source === 'demo' ? 'MLD-D26A-05' : null,
    moldNo: data.value.source === 'demo' ? 3 : null,
  }));
  const sourceLabel = computed(() => (
    data.value.source === 'api'
      ? t('Live dari backend · refresh 5 detik')
      : t('Live dari sinyal DCS · simulasi ×10')
  ));

  return {
    action,
    clock,
    downtime,
    error: computed(() => data.value.error),
    factory,
    gantt,
    hasWeight,
    hours: HOURS,
    kpiRows,
    loading,
    outputPct,
    part,
    refresh,
    runningFor,
    signal,
    source,
    sourceLabel,
    state,
    statusLabel,
    summary,
    targetEff: TARGET_EFF,
    targetOk: TARGET_OK,
    today,
    weightOk,
    weightSlots,
  };
}
