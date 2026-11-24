import type {
  HourlyKpiPoint,
  Item,
  Machine,
  MachinePerformanceCard,
  PerformanceDashboard,
  PaginationMeta,
  Shift,
} from '@andon/shared';

import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getList } from '@/services/api';
import { getLiveOee, getPerformanceDashboard } from '@/services/dashboard';

import { aggregateHourly, loadPerformanceData } from '@/modules/analytics/performance/performance-data';

vi.mock('@/services/api', () => ({ getList: vi.fn() }));
vi.mock('@/services/dashboard', () => ({
  getLiveOee: vi.fn(),
  getPerformanceDashboard: vi.fn(),
  rangeForDays: vi.fn(() => ({ dateFrom: '2026-11-24', dateTo: '2026-11-24' })),
}));

const meta: PaginationMeta = { page: 1, limit: 100, total: 1, totalPages: 1 };
const entity = { createdAt: '2026-11-24T00:00:00.000Z', updatedAt: '2026-11-24T00:00:00.000Z' };

const machines: Machine[] = [{
  ...entity,
  id: 'm1',
  code: 'MCH-01',
  name: 'Machine 01',
  area: 'F2 Injection',
  status: 'RUNNING',
  defaultCycleTime: 60,
  description: null,
  isActive: true,
}];

const items: Item[] = [{
  ...entity,
  id: 'i1',
  code: 'D26A',
  name: 'RR BOARD DOOR TRIM RH/LH',
  category: 'Panel',
  unit: 'pcs',
  standardCycleTime: 63,
  description: null,
  isActive: true,
}];

const shifts: Shift[] = [{
  ...entity,
  id: 's1',
  code: 'S1',
  name: 'Shift 1',
  startTime: '07:15',
  endTime: '16:15',
  plannedMinutes: 540,
  description: null,
  isActive: true,
}];

const card: MachinePerformanceCard = {
  id: 'm1',
  code: 'MCH-01',
  name: 'Machine 01',
  area: 'F2 Injection',
  status: 'RUNNING',
  workOrderCode: 'WO-1',
  itemCode: 'D26A',
  itemName: 'RR BOARD DOOR TRIM RH/LH',
  targetQty: 500,
  totalOutput: 198,
  okCount: 196,
  ngCount: 2,
  cycleTimePlan: 63,
  cycleTimeActual: 66,
  availability: 98,
  performance: 96,
  quality: 99,
  oee: 93,
  downtimeMinutes: 12.5,
  lastEventAt: '2026-11-24T16:14:29.000Z',
};

const hourlyPoints: HourlyKpiPoint[] = [{
  hour: 7,
  targetQty: 50,
  totalOutput: 49,
  okCount: 48,
  ngCount: 1,
  efficiency: 98,
  okRatio: 97.9,
  dandoriMinutes: 20,
  lineStopMinutes: 3,
}];

describe('production performance data', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    const dashboard = {
      dateFrom: '2026-11-24',
      dateTo: '2026-11-24',
      machines: [card],
      hourly: hourlyPoints,
    } as PerformanceDashboard;
    vi.mocked(getPerformanceDashboard).mockResolvedValue(dashboard);
    vi.mocked(getLiveOee).mockResolvedValue([card]);
    vi.mocked(getList)
      .mockResolvedValueOnce({ data: machines, meta } as never)
      .mockResolvedValueOnce({ data: items, meta } as never)
      .mockResolvedValueOnce({ data: shifts, meta } as never);
  });

  it('maps deployed masterdata, live card and hourly aggregates', async () => {
    const data = await loadPerformanceData();
    expect(data.source).toBe('api');
    expect(data.date).toBe('2026-11-24');
    expect(data.machine.code).toBe('MCH-01');
    expect(data.machine.itemName).toBe('RR BOARD DOOR TRIM RH/LH');
    expect(data.machine.cyclePlan).toBe(63);
    expect(data.kpi.eff[0]).toBe(98);
    expect(data.kpi.stop[0]).toBe(3);
    expect(data.shifts[0]?.minutes).toBe(16 * 60 + 15);
    expect(data.weight).toBeNull();
  });

  it('falls back to the reference simulation when the backend cannot be reached', async () => {
    vi.mocked(getPerformanceDashboard).mockRejectedValueOnce(new Error('Cannot reach the server.'));
    const data = await loadPerformanceData();
    expect(data.source).toBe('demo');
    expect(data.error).toBe('Cannot reach the server.');
    expect(data.machine.itemCode).toBe('D26A');
    expect(data.weight).not.toBeNull();
  });

  it('keeps unmapped hours empty instead of inventing numbers', () => {
    const values = aggregateHourly([...hourlyPoints, { ...hourlyPoints[0]!, hour: 30 }]);
    expect(values.eff[0]).toBe(98);
    expect(values.eff[1]).toBeNull();
    expect(values.ok[13]).toBeNull();
  });
});
