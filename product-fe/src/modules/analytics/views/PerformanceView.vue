<script setup lang="ts">
import { t } from '@/i18n';

import { f1 } from '../performance/production-performance';
import { useProductionPerformance } from '../performance/useProductionPerformance';

const {
  action,
  downtime,
  error,
  factory,
  gantt,
  hasWeight,
  hours,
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
  targetEff,
  targetOk,
  today,
  weightOk,
  weightSlots,
} = useProductionPerformance();

function cellClass(value: number | null, kind: string): string {
  if (value === null) return 'pp-dim';
  if (kind === 'stop' && value > 0) return 'pp-bad';
  if (kind === 'eff' && value < targetEff) return 'pp-bad';
  if (kind === 'ok' && value < targetOk) return 'pp-bad';
  return '';
}

const bandLeft = state.weight.std - state.weight.lo;
const bandRight = state.weight.std + state.weight.hi;
const bandPosition = (value: number): number => Math.max(4, Math.min(96, (value - (state.weight.std - state.weight.lo * 2)) / ((state.weight.lo + state.weight.hi) * 2) * 100));
const bandStyle = {
  left: `${bandPosition(bandLeft)}%`,
  width: `${bandPosition(bandRight) - bandPosition(bandLeft)}%`,
};
</script>

<template>
  <div class="pp-page">
    <div class="pp-topbar">
      <div>
        <h1>{{ t('Production Performance') }}</h1>
        <div class="sub">
          {{ factory }} · {{ today }} · <span class="num">{{ signal }}</span>
        </div>
      </div>
      <div class="pp-ctrls">
        <button class="btn btn-secondary btn-sm" type="button" :disabled="loading" @click="refresh()">
          {{ loading ? t('Muat…') : t('Refresh') }}
        </button>
        <span class="chip" :class="source === 'api' ? 'chip-ok' : 'chip-warn'">
          <span class="dot dot-live"></span>{{ sourceLabel }}
        </span>
        <span v-if="error" class="pp-error" :title="error">{{ t('Backend tidak terjangkau · memakai data contoh') }}</span>
      </div>
    </div>

    <div class="pp-top">
      <div class="card pp-part">
        <div class="pp-info">
          <div class="pp-code">{{ part.code }}</div>
          <div class="pp-field"><span>{{ t('Part name') }}</span><b>{{ part.name }}</b></div>
          <div v-if="part.customer" class="pp-field wide"><span>{{ t('Customer') }}</span><b>{{ part.customer }}</b></div>
          <div v-if="part.sebango" class="pp-field wide"><span>{{ t('Sebango') }}</span><b class="num">{{ part.sebango }}</b></div>
        </div>
        <div class="pp-img">
          <svg viewBox="0 0 160 100" aria-hidden="true">
            <path d="M12 18 L148 18 L138 84 Q80 94 22 84 Z" fill="var(--eff)" />
            <path d="M56 18 Q80 36 104 18" fill="var(--panel)" />
            <rect x="68" y="66" width="24" height="9" rx="2" fill="var(--panel)" />
            <rect x="20" y="26" width="12" height="14" rx="2" fill="var(--panel)" opacity="0.85" />
            <rect x="128" y="26" width="12" height="14" rx="2" fill="var(--panel)" opacity="0.85" />
          </svg>
          <span>{{ part.mold ? `${part.mold} · Mold No ${part.moldNo}` : t('Mold belum dipetakan') }}</span>
        </div>
      </div>

      <div class="pp-col">
        <div class="pp-tile">
          <div class="pp-hd ct">{{ t('Cycle time') }}</div>
          <div class="ct-pair">
            <div><small>{{ t('Plan') }}</small><b>{{ state.cycle.plan }}s</b></div>
            <div :class="state.cycle.act <= state.cycle.plan ? 'pp-okct' : 'pp-over'">
              <small>{{ t('Actual') }}</small><b>{{ state.cycle.act }}s</b>
            </div>
          </div>
        </div>
        <div class="pp-tile">
          <div class="pp-hd">{{ t('Output') }} <small>(pcs)</small></div>
          <div class="pp-out">
            <div><small>{{ t('Act') }}</small><b>{{ state.output.act }}</b></div>
            <span>/</span>
            <div><small>{{ t('Plan') }}</small><b>{{ state.output.plan }}</b></div>
          </div>
          <div class="pp-progress"><i :style="{ width: `${outputPct}%` }"></i></div>
        </div>
      </div>

      <div class="pp-tile wt">
        <div class="pp-hd">{{ t('Weight monitoring') }}</div>
        <div class="wt-head">
          <span class="std">
            <b>{{ part.code }}</b> · {{ state.weight.std }} g
            <span>({{ bandLeft }}–{{ bandRight }})</span>
          </span>
          <span class="chip" :class="hasWeight && weightOk === 3 ? 'chip-ok' : 'chip-warn'">
            {{ hasWeight ? `${weightOk}/3 OK` : '—' }}
          </span>
        </div>
        <div v-if="!hasWeight" class="pp-nodata">{{ t('Data timbangan belum tersedia dari backend.') }}</div>
        <div class="wt-cells">
          <div
            v-for="slot in weightSlots"
            :key="slot.label"
            class="wc"
            :class="slot.value === null ? 'wait' : slot.ok ? 'ok' : 'ng'"
          >
            <small>{{ t(slot.label) }}</small>
            <span class="wbar">
              <i class="pp-band" :style="bandStyle"></i>
              <i v-if="slot.value !== null" class="pp-point" :style="{ left: `${slot.position}%` }"></i>
            </span>
            <span class="wv">
              <b>{{ slot.value === null ? '—' : f1(slot.value) }}</b>
              <em>{{ slot.delta === null ? t('belum') : `${slot.delta >= 0 ? '+' : ''}${f1(slot.delta)} g` }}</em>
            </span>
          </div>
        </div>
        <div class="wt-foot">SC-M1-01 · {{ t('lot') }} {{ state.lot }}</div>
      </div>

      <div class="pp-col">
        <div class="pp-tile" :class="`st-${statusLabel}`">
          <div class="pp-hd">{{ t('Machine status') }}</div>
          <div class="pp-state">{{ t(statusLabel) }}</div>
          <div class="pp-sub num">{{ runningFor }}</div>
        </div>
        <div class="pp-tile" :class="`st-${statusLabel}`">
          <div class="pp-hd">{{ t('Action progress') }}</div>
          <div class="pp-state sm">{{ t(action.label) }}</div>
          <div class="pp-sub">{{ t(action.note) }}</div>
        </div>
      </div>
    </div>

    <div class="card pp-planning">
      <div class="pp-cardhead">
        <div>
          <h2>{{ t('Planning') }}</h2>
          <p class="cap">
            {{ t('Monthly · Daily statis dari planning') }} · <b>{{ t('Actual mengikuti sinyal IoT node') }}</b>
            · {{ t('garis merah = Teiji, 2H, 4H · garis putus = sekarang') }}
          </p>
        </div>
      </div>
      <div class="pp-hscroll">
        <svg class="pp-gantt" :viewBox="`0 0 ${gantt.width} ${gantt.height}`" role="img" :aria-label="t('Planning monthly, daily dan actual')">
          <line
            v-for="line in gantt.grid"
            :key="`grid-${line.label}`"
            class="pp-grid"
            :x1="line.x"
            :x2="line.x"
            y1="28"
            y2="184"
          />
          <text v-for="line in gantt.grid" :key="`hour-${line.label}`" class="pp-hour" :x="line.x" y="202" text-anchor="middle">
            {{ line.label }}
          </text>
          <g v-for="row in gantt.rows" :key="row.label">
            <text class="pp-rowlbl" x="60" :y="row.y + 25" text-anchor="end">{{ t(row.label) }}</text>
            <g v-for="(bar, index) in row.bars" :key="`${row.label}-${index}`">
              <rect :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height" rx="3" :fill="bar.fill">
                <title>{{ bar.title }}</title>
              </rect>
              <text
                v-if="bar.label && bar.width > bar.label.length * 6.3"
                class="pp-barlabel"
                :x="bar.x + bar.width / 2"
                :y="bar.y + bar.height / 2 + 4"
                text-anchor="middle"
              >
                {{ bar.label }}
              </text>
            </g>
          </g>
          <g>
            <line v-for="marker in gantt.markers" :key="marker.label" :x1="marker.x" :x2="marker.x" y1="24" y2="184" stroke="var(--bad)" stroke-width="2" />
            <text v-for="marker in gantt.markers" :key="`label-${marker.label}`" class="pp-rowlbl" :x="marker.x" y="18" text-anchor="middle">
              {{ t(marker.label) }}
            </text>
          </g>
          <line class="pp-now" :x1="gantt.nowX" :x2="gantt.nowX" y1="30" y2="184" />
          <text class="pp-nowlbl" :x="gantt.nowX + 4" y="180">{{ gantt.nowLabel }}</text>
        </svg>
      </div>
      <div class="pp-legend">
        <span><i style="background: var(--pp-dandori)"></i>{{ t('Dandori') }}</span>
        <span><i style="background: var(--eff)"></i>D26A · RR BOARD DOOR TRIM RH/LH</span>
        <span><i style="background: var(--warn)"></i>{{ t('Break') }}</span>
        <span><i style="background: var(--bad)"></i>{{ t('Stop') }}</span>
        <span><i style="background: var(--tile-yellow)"></i>{{ t('Wait') }}</span>
      </div>
    </div>

    <div class="pp-bottom">
      <div class="card">
        <div class="pp-cardhead">
          <div>
            <h2>{{ t('KPI per jam') }}</h2>
            <p class="cap">{{ t('Target efficiency') }} {{ targetEff }}% · {{ t('target OK') }} {{ targetOk }}% {{ t('(Rumus EFF & Target Quality)') }}</p>
          </div>
          <span class="chip chip-acc">{{ t('Gap dandori') }} {{ f1(summary.gap) }} {{ t('min') }}</span>
        </div>
        <div class="pp-tbl">
          <table>
            <thead>
              <tr>
                <th class="pp-left">{{ t('KPI') }}</th>
                <th v-for="hour in hours" :key="hour">{{ hour }}</th>
                <th>{{ t('Rata-rata / Total') }}</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="(row, index) in kpiRows" :key="row.name">
                <tr v-if="index === 2">
                  <td class="pp-group" :colspan="hours.length + 2">{{ t('Dandori (menit)') }}</td>
                </tr>
                <tr>
                  <td class="pp-rowh">{{ t(row.name) }}</td>
                  <td v-for="(value, cellIndex) in row.values" :key="cellIndex" class="pp-num" :class="cellClass(value, row.kind)">
                    {{ value === null ? '—' : value }}
                  </td>
                  <td class="pp-num pp-avg">{{ row.average }}</td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </div>
      <div class="card pp-downtime">
        <div class="pp-label">{{ t('Total downtime') }}</div>
        <div class="pp-value num">{{ downtime }}<small> {{ t('min') }}</small></div>
        <div class="cap">{{ t('Line stop + SCW dari sinyal hari ini') }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pp-page {
  --pp-dandori: #b4508f;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
}

.pp-topbar,
.pp-cardhead {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.pp-topbar h1,
.pp-cardhead h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: var(--ink);
}

.pp-cardhead h2 {
  font-size: 16px;
}

.sub,
.cap {
  margin: 4px 0 0;
  color: var(--sub);
  font-size: 12px;
}

.cap b {
  color: var(--ink);
}

.pp-ctrls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.pp-error {
  max-width: 220px;
  color: var(--bad);
  font-size: 10px;
  text-align: right;
}

.pp-nodata {
  color: var(--sub);
  font-size: 10px;
  font-style: italic;
}

.pp-top {
  display: grid;
  grid-template-columns: minmax(260px, 1.4fr) minmax(180px, 0.75fr) minmax(320px, 1.5fr) minmax(180px, 0.75fr);
  gap: 12px;
  align-items: stretch;
}

.pp-part {
  display: flex;
  gap: 12px;
  padding: 14px;
}

.pp-info {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.pp-code {
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--accent);
}

.pp-field {
  display: flex;
  flex-direction: column;
}

.pp-field span {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--sub);
}

.pp-field b {
  color: var(--ink);
  font-size: 12px;
  overflow-wrap: anywhere;
}

.pp-img {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  width: 118px;
  flex: 0 0 118px;
  color: var(--sub);
  font-size: 10px;
  text-align: center;
}

.pp-img svg {
  width: 100%;
}

.pp-col {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pp-tile {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--card);
  box-shadow: 0 1px 3px rgb(15 27 45 / 0.08);
}

.pp-hd {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--sub);
}

.pp-hd.ct {
  color: #a05a00;
}

.pp-hd small {
  font-size: 10px;
  text-transform: none;
}

.ct-pair,
.pp-out {
  display: flex;
  align-items: flex-end;
  gap: 16px;
}

.ct-pair div,
.pp-out div {
  display: flex;
  flex-direction: column;
}

.ct-pair small,
.pp-out small {
  color: var(--sub);
  font-size: 10px;
}

.ct-pair b,
.pp-out b {
  color: var(--ink);
  font-size: 20px;
  line-height: 1.1;
}

.pp-okct b {
  color: var(--good);
}

.pp-over b {
  color: var(--bad);
}

.pp-out span {
  color: var(--sub);
  font-size: 18px;
}

.pp-progress {
  height: 6px;
  border-radius: 999px;
  background: var(--panel);
  overflow: hidden;
}

.pp-progress i {
  display: block;
  height: 100%;
  border-radius: inherit;
  background: var(--accent);
  transition: width 0.4s ease;
}

.wt {
  gap: 10px;
}

.wt-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.wt-head .std {
  color: var(--ink);
  font-size: 13px;
}

.wt-head .std span {
  color: var(--sub);
  font-size: 11px;
}

.wt-cells {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.wc {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 7px 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--panel);
}

.wc small {
  color: var(--sub);
  font-size: 10px;
}

.wbar {
  position: relative;
  display: block;
  height: 5px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--line) 70%, transparent);
}

.pp-band {
  position: absolute;
  top: 0;
  height: 100%;
  border-radius: inherit;
  background: color-mix(in srgb, var(--good) 35%, transparent);
}

.pp-point {
  position: absolute;
  top: -3px;
  width: 10px;
  height: 10px;
  margin-left: -5px;
  border-radius: 50%;
  border: 2px solid var(--card);
  background: var(--good);
}

.wc.ng .pp-point {
  background: var(--bad);
}

.wc.wait .wv b {
  color: var(--sub);
}

.wv {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px;
}

.wv b {
  color: var(--ink);
  font-size: 13px;
}

.wv em {
  color: var(--sub);
  font-size: 9px;
  font-style: normal;
}

.wt-foot {
  color: var(--sub);
  font-size: 10px;
}

.st-RUNNING {
  background: color-mix(in srgb, var(--good) 12%, var(--card));
}

.st-STOP {
  background: color-mix(in srgb, var(--bad) 12%, var(--card));
}

.st-IDLE {
  background: color-mix(in srgb, var(--sub) 12%, var(--card));
}

.st-WAIT {
  background: var(--tile-yellow);
}

.st-DANDORI {
  background: color-mix(in srgb, var(--eff) 12%, var(--card));
}

.pp-state {
  font-size: 22px;
  font-weight: 800;
  color: var(--ink);
}

.pp-state.sm {
  font-size: 14px;
}

.pp-sub {
  color: var(--sub);
  font-size: 11px;
}

.pp-planning {
  padding: 14px;
}

.pp-hscroll {
  overflow-x: auto;
  margin-top: 8px;
}

.pp-gantt {
  display: block;
  width: 100%;
  min-width: 880px;
  height: auto;
}

.pp-grid {
  stroke: var(--line);
  stroke-width: 1;
}

.pp-hour,
.pp-rowlbl {
  fill: var(--sub);
  font-size: 11px;
}

.pp-barlabel {
  fill: #0f1b2d;
  font-size: 10px;
  font-weight: 700;
}

.pp-now {
  stroke: var(--ink);
  stroke-width: 1.5;
  stroke-dasharray: 4 3;
}

.pp-nowlbl {
  fill: var(--ink);
  font-size: 10px;
  font-weight: 700;
}

.pp-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 6px;
  color: var(--sub);
  font-size: 10px;
}

.pp-legend span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.pp-legend i {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 2px;
}

.pp-bottom {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 180px;
  gap: 12px;
  align-items: start;
}

.pp-bottom > .card {
  padding: 14px;
}

.pp-tbl {
  overflow-x: auto;
  margin-top: 10px;
}

.pp-tbl table {
  width: 100%;
  border-collapse: collapse;
  font-size: 11px;
}

.pp-tbl th {
  padding: 6px 8px;
  color: var(--sub);
  background: var(--panel);
  border-bottom: 1px solid var(--line);
  font-weight: 700;
  text-align: center;
  white-space: nowrap;
}

.pp-tbl th.pp-left,
.pp-tbl td.pp-rowh {
  text-align: left;
}

.pp-tbl td {
  padding: 6px 8px;
  color: var(--ink);
  border-bottom: 1px solid var(--line);
  text-align: center;
  white-space: nowrap;
}

.pp-tbl tbody tr:last-child td {
  border-bottom: 0;
}

.pp-tbl .pp-group {
  color: var(--sub);
  background: var(--panel);
  font-weight: 700;
  text-align: left;
}

.pp-num {
  font-family: 'JetBrains Mono', ui-monospace, monospace;
  font-variant-numeric: tabular-nums;
}

.pp-dim {
  color: var(--sub);
}

.pp-bad {
  color: var(--bad);
  font-weight: 700;
}

.pp-avg {
  color: var(--accent);
  font-weight: 700;
  background: color-mix(in srgb, var(--accent) 8%, transparent);
}

.pp-downtime {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.pp-label {
  color: var(--sub);
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.pp-value {
  color: var(--ink);
  font-size: 36px;
  font-weight: 800;
  line-height: 1;
}

.pp-value small {
  color: var(--sub);
  font-size: 14px;
  font-weight: 600;
}

@media (max-width: 1280px) {
  .pp-top {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .pp-bottom {
    grid-template-columns: minmax(0, 1fr);
  }

  .pp-downtime {
    flex-direction: row;
    align-items: baseline;
    gap: 12px;
  }
}

@media (max-width: 720px) {
  .pp-top {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
