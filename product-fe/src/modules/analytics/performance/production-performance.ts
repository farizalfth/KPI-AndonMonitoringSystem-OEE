export const TODAY = '2026-10-27';
export const FACTORY = 'Factory 2';
export const SPEED = 10;
export const TARGET_EFF = 98;
export const TARGET_OK = 97.5;

export const HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];

export type SignalStatus = 'RUNNING' | 'STOP' | 'WAIT' | 'DANDORI';

export interface WeightSlot {
  label: 'Awal' | 'Tengah' | 'Akhir';
  value: number | null;
}

export interface ProductionState {
  clock: number;
  since: number;
  status: SignalStatus;
  output: { act: number; plan: number };
  cycle: { plan: number; act: number };
  weight: { std: number; lo: number; hi: number; slots: WeightSlot[] };
  lot: string;
  scwMinutes: number;
  cycles: number;
}

export type KpiValues = Record<'eff' | 'ok' | 'plan' | 'actual' | 'stop', Array<number | null>>;

export interface KpiRow {
  name: string;
  values: Array<number | null>;
  average: string;
  kind: 'eff' | 'ok' | 'plan' | 'actual' | 'stop';
}

export interface KpiSummary {
  eff: number;
  ok: number;
  plan: number;
  actual: number;
  stop: number;
  gap: number;
}

export interface GanttSegment {
  start: string;
  end: string;
  kind: 'dnd' | 'brk' | 'D26A' | 'stop' | 'wait';
  label?: string;
}

export interface GanttRow {
  label: string;
  segments: GanttSegment[];
}

export interface GanttBar {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  label: string;
  title: string;
}

export interface GanttGeometry {
  width: number;
  height: number;
  grid: Array<{ x: number; label: string }>;
  rows: Array<{ label: string; y: number; bars: GanttBar[] }>;
  markers: Array<{ x: number; label: string }>;
  nowX: number;
  nowLabel: string;
}

export const hourly: KpiValues = {
  eff: [98.8, 97.6, 99.7, 99.4, 96.5, 97.7, 99.8, 96.4, 82.2, null, null, null, null, null],
  ok: [100, 100, 100, 100, 98.6, 100, 100, 100, 100, null, null, null, null, null],
  plan: [20, 30, 30, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  actual: [21.33, 26.82, 35.98, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  stop: [0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0],
};

export const ganttRows: GanttRow[] = [
  {
    label: 'Monthly',
    segments: [
      { start: '07:15', end: '07:35', kind: 'dnd', label: '20′' },
      { start: '07:35', end: '11:35', kind: 'D26A', label: '260′ · 495 pcs' },
      { start: '11:35', end: '12:20', kind: 'brk', label: '45′' },
      { start: '12:20', end: '15:05', kind: 'D26A', label: '185′ · 352 pcs' },
      { start: '15:05', end: '16:20', kind: 'dnd', label: '135′ · 257 pcs' },
    ],
  },
  {
    label: 'Daily',
    segments: [
      { start: '07:15', end: '07:35', kind: 'dnd', label: '20′' },
      { start: '07:35', end: '11:35', kind: 'D26A', label: '260′ · 495 pcs' },
      { start: '11:35', end: '12:20', kind: 'brk', label: '45′' },
      { start: '12:20', end: '15:05', kind: 'D26A', label: '185′ · 352 pcs' },
      { start: '15:05', end: '16:20', kind: 'dnd', label: '135′ · 257 pcs' },
    ],
  },
  {
    label: 'Actual',
    segments: [
      { start: '07:15', end: '07:41', kind: 'dnd', label: '26′' },
      { start: '07:41', end: '09:12', kind: 'D26A', label: '91′ · 173 pcs' },
      { start: '09:12', end: '10:50', kind: 'D26A', label: '158′ · 302 pcs' },
      { start: '10:50', end: '11:37', kind: 'dnd', label: '47′' },
      { start: '11:37', end: '15:20', kind: 'D26A', label: '183′ · 348 pcs' },
    ],
  },
];

export function toMin(value: string): number {
  const parts = value.split(':').map(Number);
  const h = parts[0] ?? 0;
  const m = parts[1] ?? 0;
  const s = parts[2] ?? 0;
  return h * 60 + m + s / 60;
}

export function fromMin(minutes: number): string {
  const safe = Math.max(0, Math.min(24 * 60, minutes));
  const h = Math.floor(safe / 60) % 24;
  const m = Math.floor(safe % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function clockText(minutes: number): string {
  const safe = ((minutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const total = Math.floor(safe * 60);
  const h = Math.floor(total / 3600) % 24;
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function durText(minutes: number): string {
  const total = Math.max(0, Math.round(minutes * 60));
  return `${String(Math.floor(total / 60)).padStart(1, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function f1(value: number): string {
  return value.toFixed(1);
}

export function f2(value: number): string {
  return value.toFixed(2);
}

export function dateLabel(iso: string, locale = 'id-ID'): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`));
}

export function createState(): ProductionState {
  const clock = toMin('16:14:29');
  return {
    clock,
    since: clock - (212 + 29 / 60),
    status: 'RUNNING',
    output: { act: 198, plan: 200 },
    cycle: { plan: 63, act: 66 },
    weight: {
      std: 842,
      lo: 8,
      hi: 8,
      slots: [
        { label: 'Awal', value: 840.8 },
        { label: 'Tengah', value: null },
        { label: 'Akhir', value: null },
      ],
    },
    lot: '261027-M1-S1-0003',
    scwMinutes: 10.8,
    cycles: 0,
  };
}

export function advance(state: ProductionState, realSeconds: number): void {
  const simulated = realSeconds * SPEED;
  state.clock += simulated / 60;
  state.cycles += simulated;
  while (state.cycles >= state.cycle.act && state.output.act < state.output.plan) {
    state.output.act += 1;
    state.cycles -= state.cycle.act;
  }
}

function sum(values: Array<number | null>): number {
  return values.reduce<number>((acc, value) => acc + (value ?? 0), 0);
}

function avg(values: Array<number | null>): number {
  const present = values.filter((value): value is number => value !== null);
  return present.length ? sum(present) / present.length : 0;
}

export function summarize(values: KpiValues = hourly): KpiSummary {
  const eff = avg(values.eff);
  const ok = avg(values.ok);
  const plan = sum(values.plan);
  const actual = sum(values.actual);
  return { eff, ok, plan, actual, stop: sum(values.stop), gap: plan - actual };
}

export function buildKpiRows(values: KpiValues = hourly): KpiRow[] {
  const s = summarize(values);
  return [
    { name: 'Efficiency (%)', values: values.eff, average: `${f1(s.eff)} %`, kind: 'eff' },
    { name: 'OK Ratio (%)', values: values.ok, average: `${f1(s.ok)} %`, kind: 'ok' },
    { name: 'Dandori · Plan', values: values.plan, average: `${f2(s.plan)} min`, kind: 'plan' },
    { name: 'Dandori · Actual', values: values.actual, average: `${f2(s.actual)} min`, kind: 'actual' },
    { name: 'Line Stop (menit)', values: values.stop, average: `${s.stop} min`, kind: 'stop' },
  ];
}

export function buildGantt(nowMinutes: number, shiftEnd = toMin('16:15')): GanttGeometry {
  const width = 1180;
  const left = 70;
  const right = 18;
  const top = 34;
  const rowHeight = 42;
  const gap = 12;
  const start = toMin('07:15');
  const end = toMin('22:15');
  const x = (minutes: number): number => left + (Math.min(end, Math.max(start, minutes)) - start) / (end - start) * (width - left - right);

  return {
    width,
    height: top + 3 * (rowHeight + gap) + 22,
    grid: Array.from({ length: 17 }, (_, index) => {
      const minutes = start + index * 60;
      return { x: x(minutes), label: fromMin(minutes) };
    }),
    rows: ganttRows.map((row, index) => ({
      label: row.label,
      y: top + index * (rowHeight + gap),
      bars: row.segments.map((segment) => {
        const a = x(toMin(segment.start));
        const b = x(toMin(segment.end));
        const fill = segment.kind === 'dnd'
          ? 'var(--pp-dandori)'
          : segment.kind === 'brk'
            ? 'var(--warn)'
            : segment.kind === 'stop'
              ? 'var(--bad)'
              : segment.kind === 'wait'
                ? 'var(--tile-yellow)'
                : 'var(--eff)';
        const title = `${segment.start}–${segment.end} · ${segment.kind} ${segment.label ?? ''}`.trim();
        return {
          x: a,
          y: top + index * (rowHeight + gap),
          width: Math.max(b - a - 1.2, 1.5),
          height: rowHeight,
          fill,
          label: segment.label ?? '',
          title,
        };
      }),
    })),
    markers: [
      { label: 'Teiji', minutes: shiftEnd },
      { label: '2H', minutes: shiftEnd + 120 },
      { label: '4H', minutes: shiftEnd + 270 },
    ]
      .filter((marker) => marker.minutes <= end)
      .map((marker) => ({ x: x(marker.minutes), label: marker.label })),
    nowX: x(nowMinutes),
    nowLabel: fromMin(nowMinutes),
  };
}
