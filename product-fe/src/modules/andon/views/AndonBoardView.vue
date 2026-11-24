<script setup lang="ts">
import type { AndonDashboard } from '@andon/shared';

import { computed, onMounted, ref } from 'vue';
import { useAutoRefresh } from '@/composables/useAutoRefresh';
import { currentLocale, t } from '@/i18n';
import { getAndonDashboard, rangeForDays } from '@/services/dashboard';

const DCS_PINS = [
  { relay: 'R1', signal: 'MSET', fungsi: 'Mold set' },
  { relay: 'R2', signal: 'AUTO', fungsi: 'Full auto' },
  { relay: 'R3', signal: 'ALRM', fungsi: 'MC alarm → STOP' },
  { relay: 'R4', signal: 'QMC', fungsi: 'QMC dandori' },
  { relay: 'R5', signal: 'STRB', fungsi: 'Data strobe' },
  { relay: 'R6', signal: 'CNTR', fungsi: 'Counter part' },
  { relay: 'R7–R12', signal: 'Mold bits', fungsi: '1 / 2 / 4 / 8 / 16 / 32' },
] as const;

const data = ref<AndonDashboard | null>(null);
const loading = ref(false);
const error = ref<string | null>(null);
const expanded = ref(false);

async function load(): Promise<void> {
  loading.value = true;
  error.value = null;
  try {
    data.value = await getAndonDashboard(rangeForDays(7));
  } catch (caught) {
    error.value = caught instanceof Error ? caught.message : t('Gagal memuat data Andon.');
  } finally {
    loading.value = false;
  }
}

onMounted(load);

const { enabled: autoRefresh, lastUpdated, refresh, toggle: toggleAutoRefresh } = useAutoRefresh(load, 10_000);

const summaryCards = computed(() => [
  { label: t('Total Mesin'), value: data.value?.summary.total ?? 0, tone: 'chip-mute' },
  { label: t('RUNNING'), value: data.value?.summary.running ?? 0, tone: 'chip-ok' },
  { label: t('STOP'), value: data.value?.summary.down ?? 0, tone: 'chip-bad' },
  { label: t('DANDORI'), value: data.value?.summary.setup ?? 0, tone: 'chip-warn' },
  { label: t('WAIT'), value: data.value?.summary.idle ?? 0, tone: 'chip-mute' },
]);

function tileTone(status: string): string {
  if (status === 'RUNNING') return 'tile-running';
  if (status === 'DOWN') return 'tile-stop';
  if (status === 'SETUP') return 'tile-dandori';
  return 'tile-wait';
}

function labelFor(status: string): string {
  if (status === 'RUNNING') return t('RUNNING');
  if (status === 'DOWN') return t('STOP');
  if (status === 'SETUP') return t('DANDORI');
  return t('WAIT');
}

function eventTone(eventType: string): string {
  if (eventType === 'NG' || eventType === 'ABNORMALITY') return 'chip-bad';
  if (eventType === 'PRODUCE') return 'chip-ok';
  return 'chip-mute';
}

function localeTag(): string {
  return currentLocale.value === 'EN' ? 'en-US' : 'id-ID';
}

function time(value: string | null): string {
  if (!value) return '-';
  return new Date(value).toLocaleString(localeTag(), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
}

function timeOnly(value: Date): string {
  return value.toLocaleTimeString(localeTag());
}
</script>

<template>
  <section class="space-y-5">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <div class="flex items-center gap-2">
          <span class="dot dot-live" aria-hidden="true" />
          <p class="text-[11px] font-bold uppercase tracking-[0.14em]" style="color: var(--sub)">{{ t('Live dari sinyal DCS') }}</p>
        </div>
        <h2 class="mt-1 text-xl font-extrabold tracking-tight" style="color: var(--ink)">{{ t('Andon Monitoring') }}</h2>
        <p class="text-xs" style="color: var(--sub)">
          {{ t('Kondisi mesin sekarang · sinyal panel DCS (R1–R12) · riwayat downtime dan kejadian.') }}
        </p>
        <p v-if="lastUpdated" class="num text-[11px]" style="color: var(--good)">
          {{ t('Diperbarui') }} {{ timeOnly(lastUpdated) }}
        </p>
      </div>
      <div class="flex items-center gap-2">
        <button class="btn-secondary btn-sm" type="button" @click="toggleAutoRefresh">
          {{ autoRefresh ? t('Auto 10s') : t('Auto mati') }}
        </button>
        <button class="btn-secondary btn-sm" type="button" @click="expanded = !expanded">
          {{ expanded ? t('Keluar layar penuh') : t('Layar penuh') }}
        </button>
        <button class="btn-primary btn-sm" type="button" @click="refresh">{{ t('Refresh') }}</button>
      </div>
    </div>

    <p v-if="error" class="card p-4 text-sm" style="color: var(--bad)">{{ error }}</p>
    <template v-else-if="data">
      <div class="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <div v-for="card in summaryCards" :key="card.label" class="kpi">
          <p class="kpi-label">{{ card.label }}</p>
          <p class="kpi-value" :style="{ color: card.tone === 'chip-bad' ? 'var(--bad)' : card.tone === 'chip-ok' ? 'var(--good)' : 'var(--ink)' }">
            {{ card.value }}
          </p>
        </div>
      </div>

      <div>
        <h3 class="mb-2 text-sm font-bold" style="color: var(--ink)">{{ t('Kondisi mesin sekarang') }}</h3>
        <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          <article v-for="machine in data.machines" :key="machine.id" class="tile" :class="tileTone(machine.status)">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="truncate text-base font-extrabold" style="color: var(--ink)">{{ machine.code }}</p>
                <p class="truncate text-xs" style="color: var(--sub)">{{ machine.name }} · {{ machine.itemName ?? t('No part') }}</p>
              </div>
              <span
                class="chip"
                :class="machine.status === 'RUNNING' ? 'chip-ok' : machine.status === 'DOWN' ? 'chip-bad' : machine.status === 'SETUP' ? 'chip-warn' : 'chip-mute'"
              >
                {{ labelFor(machine.status) }}
              </span>
            </div>
            <div class="mt-3 grid grid-cols-2 gap-2 text-xs">
              <div class="rounded-lg p-2" style="background: var(--card)">
                <p style="color: var(--sub)">{{ t('Sinyal') }}</p>
                <p class="num font-bold" style="color: var(--ink)">{{ machine.signal }}</p>
              </div>
              <div class="rounded-lg p-2" style="background: var(--card)">
                <p style="color: var(--sub)">{{ t('Fungsi panel') }}</p>
                <p class="font-semibold" style="color: var(--ink)">{{ machine.signalLabel }}</p>
              </div>
            </div>
            <div class="mt-2 flex items-center justify-between text-xs">
              <span class="num" style="color: var(--sub)">{{ t('Output') }} {{ machine.totalOutput.toLocaleString(localeTag()) }} {{ t('pcs') }}</span>
              <span class="num" style="color: var(--loss)">{{ t('DT') }} {{ machine.downtimeMinutes }} {{ t('m') }}</span>
            </div>
          </article>
        </div>
      </div>

      <div class="grid gap-4 lg:grid-cols-2">
        <div class="card overflow-hidden">
          <div class="flex items-center justify-between border-b px-4 py-3" style="border-color: var(--line)">
            <h3 class="text-sm font-bold" style="color: var(--ink)">{{ t('Riwayat downtime') }}</h3>
            <span class="chip chip-warn">{{ t('7 hari terakhir') }}</span>
          </div>
          <div class="max-h-80 overflow-auto">
            <table class="tbl">
              <thead>
                <tr><th>{{ t('Mulai') }}</th><th>{{ t('Mesin') }}</th><th>{{ t('Alasan') }}</th><th class="text-right">{{ t('Durasi') }}</th><th>{{ t('Status') }}</th></tr>
              </thead>
              <tbody>
                <tr v-for="row in data.downtime" :key="row.id">
                  <td class="num text-xs">{{ time(row.startTime) }}</td>
                  <td class="num font-semibold">{{ row.machineCode }}</td>
                  <td style="color: var(--ink)">{{ row.reasonName ?? row.reasonType }}</td>
                  <td class="num text-right">{{ row.durationSeconds ? Math.round(row.durationSeconds / 60) : 0 }} {{ t('m') }}</td>
                  <td><span class="chip" :class="row.open ? 'chip-bad' : 'chip-ok'">{{ row.open ? t('OPEN') : t('CLOSED') }}</span></td>
                </tr>
                <tr v-if="data.downtime.length === 0"><td colspan="5" class="text-center" style="color: var(--sub)">{{ t('Data not found') }}</td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="card overflow-hidden">
          <div class="border-b px-4 py-3" style="border-color: var(--line)">
            <h3 class="text-sm font-bold" style="color: var(--ink)">{{ t('Riwayat sinyal / event') }}</h3>
          </div>
          <div class="max-h-80 overflow-auto">
            <table class="tbl">
              <thead>
                <tr><th>{{ t('Waktu') }}</th><th>{{ t('Mesin') }}</th><th>{{ t('Event') }}</th><th>{{ t('Operator') }}</th></tr>
              </thead>
              <tbody>
                <tr v-for="row in data.recentEvents.slice(0, 40)" :key="row.id">
                  <td class="num text-xs">{{ time(row.occurredAt) }}</td>
                  <td class="num font-semibold">{{ row.machineCode }}</td>
                  <td><span class="chip" :class="eventTone(row.eventType)">{{ row.result ?? row.eventType }}</span></td>
                  <td class="text-xs">{{ row.userName }}</td>
                </tr>
                <tr v-if="data.recentEvents.length === 0"><td colspan="4" class="text-center" style="color: var(--sub)">{{ t('Data not found') }}</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card p-4">
        <h3 class="mb-2 text-sm font-bold" style="color: var(--ink)">{{ t('Peta sinyal panel DCS') }}</h3>
        <div class="grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div
            v-for="pin in DCS_PINS"
            :key="pin.relay"
            class="panel flex items-center gap-2 rounded-lg px-3 py-2"
          >
            <span class="num font-bold" style="color: var(--accent)">{{ pin.relay }}</span>
            <span class="font-semibold" style="color: var(--ink)">{{ pin.signal }}</span>
            <span style="color: var(--sub)">{{ t(pin.fungsi) }}</span>
          </div>
        </div>
      </div>
    </template>

    <div v-else-if="loading" class="card p-8 text-center text-sm" style="color: var(--sub)">{{ t('Memuat data Andon…') }}</div>

    <div v-if="expanded" class="andon-fullscreen p-4">
      <div class="mb-4 flex items-center justify-between">
        <h2 class="text-lg font-extrabold" style="color: var(--ink)">{{ t('Andon Board') }} · {{ t('Layar penuh') }}</h2>
        <button class="btn-secondary btn-sm" type="button" @click="expanded = false">{{ t('Tutup') }}</button>
      </div>
      <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <article v-for="machine in data?.machines ?? []" :key="machine.id" class="tile" :class="tileTone(machine.status)">
          <p class="text-2xl font-extrabold" style="color: var(--ink)">{{ machine.code }}</p>
          <p class="text-sm font-bold" style="color: var(--sub)">{{ labelFor(machine.status) }}</p>
          <p class="num mt-2 text-sm" style="color: var(--ink)">{{ machine.totalOutput.toLocaleString(localeTag()) }} {{ t('pcs') }}</p>
          <p class="text-xs" style="color: var(--sub)">{{ machine.signalLabel }}</p>
        </article>
      </div>
    </div>
  </section>
</template>
