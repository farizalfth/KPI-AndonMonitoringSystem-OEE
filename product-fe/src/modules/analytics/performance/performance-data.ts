import type { HourlyKpiPoint, Item, Machine, MachinePerformanceCard, Shift } from '@andon/shared';

import { t } from '@/i18n';
import { getList } from '@/services/api';
import { getLiveOee, getPerformanceDashboard, rangeForDays } from '@/services/dashboard';
import { masterdataPath } from '@/services/paths';

import {
  HOURS,
  TODAY,
  createState,
  hourly as referenceHourly,
  toMin,
  type KpiValues,
  type WeightSlot,
} from './production-performance';

export interface PerformanceMachine {
  code: string;
  name: string;
  area: string | null;
  status: string;
  workOrderCode: string | null;
  itemCode: string | null;
  itemName: string | null;
  targetQty: number;
  totalOutput: number;
  cyclePlan: number | null;
  cycleActual: number | null;
  downtimeMinutes: number;
  lastEventAt: string | null;
}

export interface PerformanceData {
  source: 'api' | 'demo';
  date: string;
  generatedAt: string | null;
  error: string | null;
  machine: PerformanceMachine;
  kpi: KpiValues;
  shifts: Array<{ label: string; minutes: number }>;
  weight: WeightSlot[] | null;
}

export function referenceData(): PerformanceData {
  return {
    source: 'demo',
    date: TODAY,
    generatedAt: null,
    error: null,
    machine: {
      code: 'IOT-M1-01',
      name: 'Machine 1 · D26A',
      area: 'Factory 2 · F2 Injection',
      status: 'RUNNING',
      workOrderCode: null,
      itemCode: 'D26A',
      itemName: 'RR BOARD DOOR TRIM RH/LH',
      targetQty: 200,
      totalOutput: 198,
      cyclePlan: 63,
      cycleActual: 66,
      downtimeMinutes: 15.8,
      lastEventAt: null,
    },
    kpi: referenceHourly,
    shifts: [{ label: 'Shift 1', minutes: toMin('16:15') }],
    weight: createState().weight.slots,
  };
}

export function aggregateHourly(points: HourlyKpiPoint[]): KpiValues {
  const values: KpiValues = {
    eff: Array(HOURS.length).fill(null),
    ok: Array(HOURS.length).fill(null),
    plan: Array(HOURS.length).fill(null),
    actual: Array(HOURS.length).fill(null),
    stop: Array(HOURS.length).fill(null),
  };
  points.forEach((point) => {
    const index = point.hour - HOURS[0]!;
    if (index < 0 || index >= HOURS.length) return;
    values.eff[index] = point.efficiency;
    values.ok[index] = point.okRatio;
    values.actual[index] = point.dandoriMinutes;
    values.stop[index] = point.lineStopMinutes;
  });
  return values;
}

function shiftEnd(shift: Shift | undefined): number {
  if (!shift) return toMin('16:15');
  const start = toMin(shift.startTime);
  const end = toMin(shift.endTime);
  return end > start ? end : end + 24 * 60;
}

function cardMachine(
  card: MachinePerformanceCard | undefined,
  machines: Machine[],
  items: Item[],
): PerformanceMachine {
  const master = machines.find((machine) => machine.code === card?.code);
  const item = items.find((entry) => entry.code === card?.itemCode);
  return {
    code: card?.code ?? master?.code ?? '—',
    name: card?.name ?? master?.name ?? t('Mesin tidak ditemukan'),
    area: card?.area ?? master?.area ?? null,
    status: card?.status ?? master?.status ?? 'IDLE',
    workOrderCode: card?.workOrderCode ?? null,
    itemCode: card?.itemCode ?? null,
    itemName: card?.itemName ?? item?.name ?? null,
    targetQty: card?.targetQty ?? 0,
    totalOutput: card?.totalOutput ?? 0,
    cyclePlan: card?.cycleTimePlan ?? item?.standardCycleTime ?? master?.defaultCycleTime ?? null,
    cycleActual: card?.cycleTimeActual ?? null,
    downtimeMinutes: card?.downtimeMinutes ?? 0,
    lastEventAt: card?.lastEventAt ?? null,
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : t('Gagal memuat data dari backend.');
}

export async function loadPerformanceData(): Promise<PerformanceData> {
  try {
    const [dashboard, cards, machinesResult, itemsResult, shiftsResult] = await Promise.all([
      getPerformanceDashboard(rangeForDays(1)),
      getLiveOee(),
      getList<Machine>(masterdataPath('machines'), { params: { limit: 100 } }),
      getList<Item>(masterdataPath('items'), { params: { limit: 100 } }),
      getList<Shift>(masterdataPath('shifts'), { params: { limit: 100 } }),
    ]);

    const card = cards.find((entry) => entry.status === 'RUNNING') ?? cards[0];
    const activeShift = shiftsResult.data.find((shift) => shift.isActive) ?? shiftsResult.data[0];

    return {
      source: 'api',
      date: dashboard.dateTo,
      generatedAt: new Date().toISOString(),
      error: null,
      machine: cardMachine(card, machinesResult.data, itemsResult.data),
      kpi: aggregateHourly(dashboard.hourly),
      shifts: [{ label: activeShift?.name ?? 'Shift', minutes: shiftEnd(activeShift) }],
      weight: null,
    };
  } catch (error) {
    return { ...referenceData(), error: errorMessage(error) };
  }
}
