import type {
  AdminHome,
  AnalyticsDashboard,
  DowntimeSummaryRow,
  ParetoDefectRow,
  ProductivityPoint,
  AndonDashboard,
  AndonDowntimeRow,
  AndonEventRow,
  DashboardKpi,
  DashboardQuery,
  DowntimeRankRow,
  HourlyKpiPoint,
  MachinePerformanceCard,
  NgRankRow,
  OperatorHome,
  PerformanceDashboard,
  RecentUser,
  RoleCode,
  RoleHome,
  SupervisorHome,
  WorkOrderStatusCounts,
  DashboardTrendPoint,
} from '@andon/shared';

import { query } from '../../config/db';

/**
 * Read-only aggregation for the production dashboards.
 *
 * The screens deliberately share one computation: OEE is always derived from
 * production_logs / downtime_logs and never from a value typed into the UI.
 * `oee_records` is used as a shortcut only when it already covers the range.
 */

const DEFAULT_DAYS = 7;

interface Range {
  from: Date;
  to: Date;
  fromSql: string;
  toSql: string;
}

interface MachineRow {
  id: string;
  code: string;
  name: string;
  area: string | null;
  status: MachinePerformanceCard['status'];
  work_order_code: string | null;
  target_qty: number;
  item_code: string | null;
  item_name: string | null;
  cycle_time_plan: number | null;
  cycle_time_actual: number | null;
  total_output: number;
  ok_count: number;
  ng_count: number;
  last_event_at: string | null;
}

interface AggregateRow {
  planned_seconds: number;
  total_output: number;
  ok_count: number;
  ng_count: number;
  ideal_cycle: number | null;
  downtime_seconds: number;
}

function isoDay(value: Date): string {
  return value.toISOString().slice(0, 10);
}

function resolveRange(filters: DashboardQuery): Range {
  const to = filters.dateTo ? new Date(`${filters.dateTo}T23:59:59.999Z`) : new Date();
  const from = filters.dateFrom
    ? new Date(`${filters.dateFrom}T00:00:00.000Z`)
    : new Date(to.getTime() - (DEFAULT_DAYS - 1) * 86_400_000);
  from.setUTCHours(0, 0, 0, 0);
  return { from, to, fromSql: from.toISOString(), toSql: to.toISOString() };
}

function ratio(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function percent(value: number): number {
  return Math.round(ratio(value) * 10000) / 100;
}

function optionalFilters(filters: DashboardQuery): { sql: string; params: unknown[] } {
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (filters.machineId) {
    params.push(filters.machineId);
    clauses.push(`m.id = $${params.length}`);
  }
  if (filters.shiftId) {
    params.push(filters.shiftId);
    clauses.push(`pl.shift_id = $${params.length}`);
  }
  if (filters.itemId) {
    params.push(filters.itemId);
    clauses.push(`pl.item_id = $${params.length}`);
  }
  return { sql: clauses.length ? ` AND ${clauses.join(' AND ')}` : '', params };
}

async function loadMachines(range: Range, filters: DashboardQuery): Promise<MachineRow[]> {
  const extra = optionalFilters(filters);
  return query<MachineRow>(
    `SELECT m.id, m.code, m.name, m.area, m.status,
            wo.code AS work_order_code, COALESCE(wo.target_qty, 0)::int AS target_qty,
            i.code AS item_code, i.name AS item_name,
            i.standard_cycle_time AS cycle_time_plan,
            AVG(pl.cycle_time_seconds) FILTER (
              WHERE pl.event_type IN ('PRODUCE', 'NG')
            ) AS cycle_time_actual,
            COUNT(pl.id) FILTER (
              WHERE pl.event_type IN ('PRODUCE', 'NG')
            )::int AS total_output,
            COUNT(pl.id) FILTER (WHERE pl.result = 'OK')::int AS ok_count,
            COUNT(pl.id) FILTER (WHERE pl.result = 'NG')::int AS ng_count,
            MAX(pl.occurred_at) AS last_event_at
       FROM machines m
       LEFT JOIN LATERAL (
         SELECT code, target_qty, item_id
           FROM work_orders
          WHERE machine_id = m.id
            AND status IN ('APPROVED', 'RUNNING', 'COMPLETED')
          ORDER BY period_start DESC
          LIMIT 1
       ) wo ON TRUE
       LEFT JOIN items i ON i.id = wo.item_id
       LEFT JOIN production_logs pl
         ON pl.machine_id = m.id
        AND pl.occurred_at >= $1 AND pl.occurred_at <= $2
      WHERE m.is_active = TRUE${extra.sql}
      GROUP BY m.id, wo.code, wo.target_qty, i.code, i.name, i.standard_cycle_time
      ORDER BY m.code`,
    [range.fromSql, range.toSql, ...extra.params],
  );
}

async function loadDowntimeByMachine(range: Range): Promise<Map<string, number>> {
  const rows = await query<{ machine_id: string; seconds: number }>(
    `SELECT machine_id,
            SUM(EXTRACT(EPOCH FROM (COALESCE(end_time, NOW()) - start_time)))::float8 AS seconds
       FROM downtime_logs
      WHERE start_time >= $1 AND start_time <= $2
        AND reason_type <> 'PLANNED'
      GROUP BY machine_id`,
    [range.fromSql, range.toSql],
  );
  return new Map(rows.map((row) => [row.machine_id, Number(row.seconds) || 0]));
}

async function loadAggregate(range: Range): Promise<AggregateRow> {
  const row = await queryOneAggregate(
    `SELECT COALESCE(SUM(EXTRACT(EPOCH FROM (COALESCE(d.end_time, NOW()) - d.start_time))), 0)::float8 AS downtime_seconds
       FROM downtime_logs d
      WHERE d.start_time >= $1 AND d.start_time <= $2 AND d.reason_type <> 'PLANNED'`,
    [range.fromSql, range.toSql],
  );
  const shots = await queryOneAggregate(
    `SELECT COUNT(*)::int AS total_output,
            COUNT(*) FILTER (WHERE result = 'OK')::int AS ok_count,
            COUNT(*) FILTER (WHERE result = 'NG')::int AS ng_count,
            AVG(cycle_time_seconds)::float8 AS ideal_cycle
       FROM production_logs
      WHERE event_type IN ('PRODUCE', 'NG')
        AND occurred_at >= $1 AND occurred_at <= $2`,
    [range.fromSql, range.toSql],
  );
  const days = Math.max(1, Math.ceil((range.to.getTime() - range.from.getTime()) / 86_400_000));
  const shift = await queryOneAggregate(
    `SELECT COALESCE(AVG(planned_minutes), 480)::float8 AS planned_minutes FROM shifts WHERE is_active = TRUE`,
  );
  return {
    planned_seconds: days * Number(shift.planned_minutes) * 60,
    downtime_seconds: Number(row.downtime_seconds) || 0,
    total_output: Number(shots.total_output) || 0,
    ok_count: Number(shots.ok_count) || 0,
    ng_count: Number(shots.ng_count) || 0,
    ideal_cycle: shots.ideal_cycle === null ? null : Number(shots.ideal_cycle),
  };
}

async function queryOneAggregate<T extends Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T> {
  const rows = await query<T>(text, params);
  return rows[0] ?? ({} as T);
}

async function loadHourly(range: Range, days: number, ideal: number, machineCount: number): Promise<HourlyKpiPoint[]> {
  const shots = await query<{
    hour: number;
    total_output: number;
    ok_count: number;
    ng_count: number;
  }>(
    `SELECT EXTRACT(HOUR FROM occurred_at)::int AS hour,
            COUNT(*)::int AS total_output,
            COUNT(*) FILTER (WHERE result = 'OK')::int AS ok_count,
            COUNT(*) FILTER (WHERE result = 'NG')::int AS ng_count
       FROM production_logs
      WHERE event_type IN ('PRODUCE', 'NG')
        AND occurred_at >= $1 AND occurred_at <= $2
      GROUP BY 1`,
    [range.fromSql, range.toSql],
  );
  const stops = await query<{ hour: number; dandori: number; line_stop: number }>(
    `SELECT EXTRACT(HOUR FROM start_time)::int AS hour,
            COALESCE(SUM(EXTRACT(EPOCH FROM (COALESCE(end_time, NOW()) - start_time)) / 60)
              FILTER (WHERE reason_type = 'SETUP'), 0)::float8 AS dandori,
            COALESCE(SUM(EXTRACT(EPOCH FROM (COALESCE(end_time, NOW()) - start_time)) / 60)
              FILTER (WHERE reason_type NOT IN ('SETUP', 'PLANNED')), 0)::float8 AS line_stop
       FROM downtime_logs
      WHERE start_time >= $1 AND start_time <= $2
      GROUP BY 1`,
    [range.fromSql, range.toSql],
  );

  const stopMap = new Map(stops.map((row) => [row.hour, row]));
  const hourlyTarget = ideal > 0 ? (3600 / ideal) * Math.max(1, machineCount) : 0;

  return Array.from({ length: 24 }, (_, hour) => {
    const shot = shots.find((row) => Number(row.hour) === hour);
    const stop = stopMap.get(hour);
    const total = Math.round(Number(shot?.total_output ?? 0) / days);
    const ok = Math.round(Number(shot?.ok_count ?? 0) / days);
    return {
      hour,
      targetQty: Math.round(hourlyTarget),
      totalOutput: total,
      okCount: ok,
      ngCount: Math.round(Number(shot?.ng_count ?? 0) / days),
      efficiency: hourlyTarget > 0 ? Math.round((total / hourlyTarget) * 10000) / 100 : 0,
      okRatio: total > 0 ? Math.round((ok / total) * 10000) / 100 : 0,
      dandoriMinutes: Math.round((Number(stop?.dandori ?? 0) / days) * 10) / 10,
      lineStopMinutes: Math.round((Number(stop?.line_stop ?? 0) / days) * 10) / 10,
    };
  });
}

async function loadTopDowntime(range: Range): Promise<DowntimeRankRow[]> {
  const rows = await query<{
    reason: string;
    category: string | null;
    minutes: number;
    occurrences: number;
  }>(
    `SELECT COALESCE(a.name, d.reason_type) AS reason,
            d.category,
            SUM(EXTRACT(EPOCH FROM (COALESCE(d.end_time, NOW()) - d.start_time)) / 60)::float8 AS minutes,
            COUNT(*)::int AS occurrences
       FROM downtime_logs d
       LEFT JOIN abnormalities a ON a.id = d.abnormality_id
      WHERE d.start_time >= $1 AND d.start_time <= $2 AND d.reason_type <> 'PLANNED'
      GROUP BY 1, 2
      ORDER BY minutes DESC
      LIMIT 5`,
    [range.fromSql, range.toSql],
  );
  return rows.map((row) => ({
    reason: row.reason,
    category: row.category,
    minutes: Math.round(Number(row.minutes) * 10) / 10,
    occurrences: Number(row.occurrences),
  }));
}

async function loadTopNg(range: Range): Promise<NgRankRow[]> {
  const rows = await query<{ defect_id: string | null; name: string; count: number; total: number }>(
    `SELECT d.id AS defect_id, COALESCE(d.name, 'Unknown') AS name,
            COUNT(*)::int AS count,
            SUM(COUNT(*)) OVER ()::int AS total
       FROM production_logs pl
       LEFT JOIN defects d ON d.id = pl.defect_id
      WHERE pl.event_type = 'NG' AND pl.occurred_at >= $1 AND pl.occurred_at <= $2
      GROUP BY d.id, d.name
      ORDER BY count DESC
      LIMIT 3`,
    [range.fromSql, range.toSql],
  );
  return rows.map((row) => ({
    defectId: row.defect_id,
    name: row.name,
    count: Number(row.count),
    percentage: Number(row.total) > 0 ? Math.round((Number(row.count) / Number(row.total)) * 1000) / 10 : 0,
  }));
}

async function loadTrend(range: Range): Promise<DashboardTrendPoint[]> {
  const rows = await query<{
    date: string;
    total_output: number;
    ok_count: number;
    ng_count: number;
    target_qty: number;
  }>(
    `WITH shots AS (
       SELECT occurred_at::date::text AS date,
              COUNT(*)::int AS total_output,
              COUNT(*) FILTER (WHERE result = 'OK')::int AS ok_count,
              COUNT(*) FILTER (WHERE result = 'NG')::int AS ng_count
         FROM production_logs
        WHERE event_type IN ('PRODUCE', 'NG')
          AND occurred_at >= $1 AND occurred_at <= $2
        GROUP BY 1
     ), plans AS (
       SELECT period_start::text AS date, SUM(target_qty)::int AS target_qty
         FROM work_orders
        WHERE period_type = 'DAILY' AND period_start >= $1 AND period_start <= $2
          AND status IN ('APPROVED', 'RUNNING', 'COMPLETED')
        GROUP BY 1
     )
     SELECT COALESCE(s.date, p.date) AS date,
            COALESCE(s.total_output, 0)::int AS total_output,
            COALESCE(s.ok_count, 0)::int AS ok_count,
            COALESCE(s.ng_count, 0)::int AS ng_count,
            COALESCE(p.target_qty, 0)::int AS target_qty
       FROM shots s FULL OUTER JOIN plans p ON s.date = p.date
      ORDER BY 1`,
    [range.fromSql, range.toSql],
  );
  return rows.map((row) => ({
    date: row.date,
    targetQty: Number(row.target_qty),
    totalOutput: Number(row.total_output),
    okCount: Number(row.ok_count),
    ngCount: Number(row.ng_count),
  }));
}

function computeCard(
  row: MachineRow,
  downtimeSeconds: number,
  plannedSeconds: number,
): MachinePerformanceCard {
  const planned = Math.max(1, plannedSeconds);
  const total = Number(row.total_output) || 0;
  const ok = Number(row.ok_count) || 0;
  const ng = Number(row.ng_count) || 0;
  const runSeconds = Math.max(0, planned - downtimeSeconds);
  const ideal = Number(row.cycle_time_actual ?? row.cycle_time_plan ?? 0) || 0;
  const availability = ratio(runSeconds / planned);
  const performance = runSeconds > 0 && ideal > 0 ? ratio((total * ideal) / runSeconds) : 0;
  const quality = total > 0 ? ok / total : 0;
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    area: row.area,
    status: row.status,
    workOrderCode: row.work_order_code,
    itemCode: row.item_code,
    itemName: row.item_name,
    targetQty: Number(row.target_qty) || 0,
    totalOutput: total,
    okCount: ok,
    ngCount: ng,
    cycleTimePlan: row.cycle_time_plan === null ? null : Number(row.cycle_time_plan),
    cycleTimeActual: row.cycle_time_actual === null ? null : Number(row.cycle_time_actual),
    availability: percent(availability),
    performance: percent(performance),
    quality: percent(quality),
    oee: percent(availability * performance * quality),
    downtimeMinutes: Math.round((downtimeSeconds / 60) * 10) / 10,
    lastEventAt: row.last_event_at ? new Date(row.last_event_at).toISOString() : null,
  };
}

function signalFor(card: MachinePerformanceCard): { signal: string; signalLabel: string } {
  switch (card.status) {
    case 'RUNNING':
      return { signal: 'R1,R2', signalLabel: 'MSET + AUTO · RUNNING' };
    case 'DOWN':
      return { signal: 'R3', signalLabel: 'ALRM ON · STOP' };
    case 'SETUP':
      return { signal: 'R4', signalLabel: 'QMC · DANDORI' };
    default:
      return { signal: '—', signalLabel: 'AUTO OFF · WAIT' };
  }
}

export async function getPerformanceDashboard(filters: DashboardQuery): Promise<PerformanceDashboard> {
  const range = resolveRange(filters);
  const rangeDays = Math.max(1, Math.ceil((range.to.getTime() - range.from.getTime()) / 86_400_000));
  const [aggregate, machineRows] = await Promise.all([loadAggregate(range), loadMachines(range, filters)]);
  const activeMachineCount = machineRows.filter(
    (row) => Number(row.target_qty) > 0 || Number(row.total_output) > 0,
  ).length;
  const [downtimeByMachine, hourly, topDowntime, topNg, trend] = await Promise.all([
    loadDowntimeByMachine(range),
    loadHourly(range, rangeDays, aggregate.ideal_cycle ?? 0, activeMachineCount),
    loadTopDowntime(range),
    loadTopNg(range),
    loadTrend(range),
  ]);

  const machines = machineRows.map((row) =>
    computeCard(row, downtimeByMachine.get(row.id) ?? 0, aggregate.planned_seconds),
  );
  const plannedMinutes = Math.round(aggregate.planned_seconds / 60);
  const downtimeMinutes = Math.round((aggregate.downtime_seconds / 60) * 10) / 10;
  const runSeconds = Math.max(0, aggregate.planned_seconds - aggregate.downtime_seconds);
  const availability = ratio(runSeconds / aggregate.planned_seconds);
  const activeMachines = machines.filter((machine) => machine.targetQty > 0 || machine.totalOutput > 0);
  const performance =
    activeMachines.length > 0
      ? activeMachines.reduce((sum, machine) => sum + machine.performance, 0) / activeMachines.length / 100
      : 0;
  const quality = aggregate.total_output > 0 ? aggregate.ok_count / aggregate.total_output : 0;

  const kpi: DashboardKpi = {
    overallOee: percent(availability * performance * quality),
    availability: percent(availability),
    performance: percent(performance),
    quality: percent(quality),
    plannedMinutes,
    downtimeMinutes,
    targetQty: machines.reduce((sum, machine) => sum + machine.targetQty, 0),
    totalProduction: aggregate.total_output,
    ngProducts: aggregate.ng_count,
    ngRatio: aggregate.total_output > 0 ? percent(aggregate.ng_count / aggregate.total_output) : 0,
  };

  return {
    dateFrom: isoDay(range.from),
    dateTo: isoDay(range.to),
    kpi,
    machines,
    hourly,
    topDowntime,
    topNg,
    trend,
  };
}

export async function getAndonDashboard(filters: DashboardQuery): Promise<AndonDashboard> {
  const range = resolveRange(filters);
  const [machineRows, downtimeByMachine, aggregate, downtimeRows, eventRows] = await Promise.all([
    loadMachines(range, filters),
    loadDowntimeByMachine(range),
    loadAggregate(range),
    query<{
      id: string;
      machine_id: string;
      machine_code: string;
      reason_type: AndonDowntimeRow['reasonType'];
      reason_name: string | null;
      start_time: string;
      end_time: string | null;
      duration_seconds: number | null;
      remarks: string | null;
    }>(
      `SELECT d.id, d.machine_id, m.code AS machine_code, d.reason_type,
              a.name AS reason_name, d.start_time, d.end_time,
              d.duration_seconds, d.remarks
         FROM downtime_logs d
         JOIN machines m ON m.id = d.machine_id
         LEFT JOIN abnormalities a ON a.id = d.abnormality_id
        WHERE d.start_time >= $1 AND d.start_time <= $2
        ORDER BY d.start_time DESC
        LIMIT 100`,
      [range.fromSql, range.toSql],
    ),
    query<{
      id: string;
      occurred_at: string;
      machine_code: string;
      event_type: string;
      result: string | null;
      defect_name: string | null;
      user_name: string;
      source: string;
    }>(
      `SELECT pl.id, pl.occurred_at, m.code AS machine_code, pl.event_type, pl.result,
              d.name AS defect_name, u.full_name AS user_name, pl.source
         FROM production_logs pl
         JOIN machines m ON m.id = pl.machine_id
         LEFT JOIN defects d ON d.id = pl.defect_id
         LEFT JOIN users u ON u.id = pl.user_id
        WHERE pl.occurred_at >= $1 AND pl.occurred_at <= $2
        ORDER BY pl.occurred_at DESC
        LIMIT 100`,
      [range.fromSql, range.toSql],
    ),
  ]);

  const machines = machineRows.map((row) => {
    const card = computeCard(row, downtimeByMachine.get(row.id) ?? 0, aggregate.planned_seconds);
    return { ...card, ...signalFor(card) };
  });

  const downtime: AndonDowntimeRow[] = downtimeRows.map((row) => ({
    id: row.id,
    machineId: row.machine_id,
    machineCode: row.machine_code,
    reasonType: row.reason_type,
    reasonName: row.reason_name,
    startTime: new Date(row.start_time).toISOString(),
    endTime: row.end_time ? new Date(row.end_time).toISOString() : null,
    durationSeconds: row.duration_seconds === null ? null : Number(row.duration_seconds),
    remarks: row.remarks,
    open: row.end_time === null,
  }));

  const recentEvents: AndonEventRow[] = eventRows.map((row) => ({
    id: row.id,
    occurredAt: new Date(row.occurred_at).toISOString(),
    machineCode: row.machine_code,
    eventType: row.event_type,
    result: row.result,
    defectName: row.defect_name,
    userName: row.user_name,
    source: row.source,
  }));

  return {
    machines,
    summary: {
      total: machines.length,
      running: machines.filter((machine) => machine.status === 'RUNNING').length,
      down: machines.filter((machine) => machine.status === 'DOWN').length,
      setup: machines.filter((machine) => machine.status === 'SETUP').length,
      idle: machines.filter((machine) => machine.status === 'IDLE').length,
    },
    downtime,
    recentEvents,
  };
}

/** Live snapshot used by the Andon board poll (today only). */
export async function getLiveOee(filters: DashboardQuery): Promise<MachinePerformanceCard[]> {
  const today = new Date().toISOString().slice(0, 10);
  const dashboard = await getPerformanceDashboard({ ...filters, dateFrom: today, dateTo: today });
  return dashboard.machines;
}

/** Aggregates backing the documented `GET /api/analytics/dashboard` contract. */
export async function getAnalyticsDashboard(filters: DashboardQuery): Promise<AnalyticsDashboard> {
  const range = resolveRange(filters);
  const [performance, productivityRows, defects, downtime, oeeTrend] = await Promise.all([
    getPerformanceDashboard(filters),
    query<{
      bucket: string;
      machine_code: string;
      machine_name: string;
      shift_name: string | null;
      target_qty: number;
      total_output: number;
      ok_count: number;
      ng_count: number;
    }>(
      `SELECT wo.period_start::text AS bucket, m.code AS machine_code, m.name AS machine_name,
              s.name AS shift_name, wo.target_qty,
              COUNT(pl.id) FILTER (WHERE pl.event_type IN ('PRODUCE', 'NG'))::int AS total_output,
              COUNT(pl.id) FILTER (WHERE pl.result = 'OK')::int AS ok_count,
              COUNT(pl.id) FILTER (WHERE pl.result = 'NG')::int AS ng_count
         FROM work_orders wo
         JOIN machines m ON m.id = wo.machine_id
         LEFT JOIN shifts s ON s.id = wo.shift_id
         LEFT JOIN production_logs pl
           ON pl.work_order_id = wo.id
          AND pl.occurred_at >= $1 AND pl.occurred_at <= $2
        WHERE wo.status IN ('APPROVED', 'RUNNING', 'COMPLETED')
          AND wo.period_start <= $2 AND wo.period_end >= $1
        GROUP BY wo.id, m.id, s.name
        ORDER BY bucket DESC, m.code`,
      [range.fromSql, range.toSql],
    ),
    query<{ defect_id: string | null; defect_name: string; defect_code: string | null; count: number; total: number }>(
      `SELECT d.id AS defect_id, COALESCE(d.name, 'Unknown') AS defect_name, d.code AS defect_code,
              COUNT(*)::int AS count, SUM(COUNT(*)) OVER ()::int AS total
         FROM production_logs pl
         LEFT JOIN defects d ON d.id = pl.defect_id
        WHERE pl.event_type = 'NG' AND pl.occurred_at >= $1 AND pl.occurred_at <= $2
        GROUP BY d.id, d.name, d.code
        ORDER BY count DESC`,
      [range.fromSql, range.toSql],
    ),
    query<{
      reason_type: string;
      category: string | null;
      abnormality_name: string | null;
      machine_code: string;
      occurrences: number;
      total_seconds: number;
      average_seconds: number;
    }>(
      `SELECT d.reason_type, d.category, a.name AS abnormality_name, m.code AS machine_code,
              COUNT(*)::int AS occurrences,
              COALESCE(SUM(EXTRACT(EPOCH FROM (COALESCE(d.end_time, NOW()) - d.start_time))), 0)::float8 AS total_seconds,
              COALESCE(AVG(EXTRACT(EPOCH FROM (COALESCE(d.end_time, NOW()) - d.start_time))), 0)::float8 AS average_seconds
         FROM downtime_logs d
         JOIN machines m ON m.id = d.machine_id
         LEFT JOIN abnormalities a ON a.id = d.abnormality_id
        WHERE d.start_time >= $1 AND d.start_time <= $2 AND d.reason_type <> 'PLANNED'
        GROUP BY d.reason_type, d.category, a.name, m.code
        ORDER BY total_seconds DESC`,
      [range.fromSql, range.toSql],
    ),
    query<{
      date: string;
      shift_name: string | null;
      availability: number;
      performance: number;
      quality: number;
      oee: number;
    }>(
      `SELECT o.period_date::text AS date, s.name AS shift_name,
              o.availability, o.performance, o.quality, o.oee
         FROM oee_records o
         LEFT JOIN shifts s ON s.id = o.shift_id
        WHERE o.granularity = 'DAY' AND o.period_date >= $1 AND o.period_date <= $2
        ORDER BY o.period_date DESC`,
      [isoDay(range.from), isoDay(range.to)],
    ),
  ]);

  const productivity: ProductivityPoint[] = productivityRows.map((row) => ({
    bucket: row.bucket,
    machineCode: row.machine_code,
    machineName: row.machine_name,
    shiftName: row.shift_name,
    targetQty: Number(row.target_qty),
    totalOutput: Number(row.total_output),
    okCount: Number(row.ok_count),
    ngCount: Number(row.ng_count),
    achievementPercent:
      Number(row.target_qty) > 0 ? Math.round((Number(row.total_output) / Number(row.target_qty)) * 10000) / 100 : 0,
  }));

  const paretoDefect: ParetoDefectRow[] = defects.map((row) => ({
    defectId: row.defect_id,
    defectName: row.defect_name,
    defectCode: row.defect_code,
    count: Number(row.count),
    percentage: Number(row.total) > 0 ? Math.round((Number(row.count) / Number(row.total)) * 1000) / 10 : 0,
    cumulativePercentage: 0,
  }));
  let cumulative = 0;
  for (const row of paretoDefect) {
    cumulative += row.percentage;
    row.cumulativePercentage = Math.round(cumulative * 10) / 10;
  }

  const downtimeSummary: DowntimeSummaryRow[] = downtime.map((row) => ({
    reasonType: row.reason_type,
    category: row.category,
    abnormalityName: row.abnormality_name,
    machineCode: row.machine_code,
    occurrences: Number(row.occurrences),
    totalSeconds: Number(row.total_seconds),
    averageSeconds: Number(row.average_seconds),
  }));

  const kpi = performance.kpi;
  return {
    kpi: {
      oee: kpi.overallOee / 100,
      availability: kpi.availability / 100,
      performance: kpi.performance / 100,
      quality: kpi.quality / 100,
      qualityRate: kpi.quality / 100,
      totalProduction: kpi.totalProduction,
      totalOk: kpi.totalProduction - kpi.ngProducts,
      totalNg: kpi.ngProducts,
      totalDowntimeSeconds: Math.round(kpi.downtimeMinutes * 60),
      plannedSeconds: kpi.plannedMinutes * 60,
      runSeconds: Math.max(0, kpi.plannedMinutes * 60 - kpi.downtimeMinutes * 60),
    },
    productivity,
    productionTrend: performance.trend.map((point) => ({
      date: point.date,
      shiftId: null,
      shiftName: null,
      totalOutput: point.totalOutput,
      okCount: point.okCount,
      ngCount: point.ngCount,
      qualityRate: point.totalOutput > 0 ? point.okCount / point.totalOutput : 0,
    })),
    okVsNg: performance.trend.map((point) => ({
      date: point.date,
      okCount: point.okCount,
      ngCount: point.ngCount,
    })),
    paretoDefect,
    downtimeSummary,
    oeeTrend: oeeTrend.map((row) => ({
      date: row.date,
      shiftName: row.shift_name,
      availability: Number(row.availability),
      performance: Number(row.performance),
      quality: Number(row.quality),
      oee: Number(row.oee),
    })),
  };
}

async function loadWorkOrderStatusCounts(): Promise<WorkOrderStatusCounts> {
  const rows = await query<{ status: string; count: number }>(
    'SELECT status, COUNT(*)::int AS count FROM work_orders GROUP BY status',
  );

  const counts: WorkOrderStatusCounts = {
    draft: 0,
    pendingApproval: 0,
    approved: 0,
    running: 0,
    completed: 0,
    rejected: 0,
    cancelled: 0,
    total: 0,
  };
  const keys: Record<string, keyof Omit<WorkOrderStatusCounts, 'total'>> = {
    DRAFT: 'draft',
    PENDING_APPROVAL: 'pendingApproval',
    APPROVED: 'approved',
    RUNNING: 'running',
    COMPLETED: 'completed',
    REJECTED: 'rejected',
    CANCELLED: 'cancelled',
  };

  for (const row of rows) {
    const key = keys[row.status];
    if (key) counts[key] = Number(row.count);
    counts.total += Number(row.count);
  }
  return counts;
}

async function loadUserSummary(): Promise<{ total: number; active: number }> {
  const [row] = await query<{ total: number; active: number }>(
    `SELECT COUNT(*)::int AS total,
            COUNT(*) FILTER (WHERE is_active)::int AS active
       FROM users`,
  );
  return { total: Number(row?.total ?? 0), active: Number(row?.active ?? 0) };
}

async function loadRoleCount(): Promise<number> {
  const [row] = await query<{ count: number }>('SELECT COUNT(*)::int AS count FROM roles');
  return Number(row?.count ?? 0);
}

async function loadRecentUsers(): Promise<RecentUser[]> {
  const rows = await query<{
    id: string;
    full_name: string;
    email: string;
    role_name: string;
    last_login_at: string | null;
  }>(
    `SELECT u.id, u.full_name, u.email, r.name AS role_name, u.last_login_at
       FROM users u
       JOIN roles r ON r.id = u.role_id
      ORDER BY u.last_login_at DESC NULLS LAST, u.created_at DESC
      LIMIT 5`,
  );

  return rows.map((row) => ({
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    roleName: row.role_name,
    lastLoginAt: row.last_login_at ? new Date(row.last_login_at).toISOString() : null,
  }));
}

/** Role-aware landing payload. Every field is read from PostgreSQL on each request. */
export async function getRoleHome(role: RoleCode, filters: DashboardQuery): Promise<RoleHome> {
  const range = resolveRange(filters);
  const base = {
    generatedAt: new Date().toISOString(),
    dateFrom: isoDay(range.from),
    dateTo: isoDay(range.to),
  };

  if (role === 'ADMIN') {
    const [performance, andon, workOrders, users, roles, recentUsers] = await Promise.all([
      getPerformanceDashboard(filters),
      getAndonDashboard(filters),
      loadWorkOrderStatusCounts(),
      loadUserSummary(),
      loadRoleCount(),
      loadRecentUsers(),
    ]);
    const admin: AdminHome = {
      ...base,
      role: 'ADMIN',
      users,
      roles,
      machines: andon.summary,
      production: performance.kpi,
      workOrders,
      recentUsers,
    };
    return admin;
  }

  if (role === 'SUPERVISOR') {
    const [performance, andon, workOrders] = await Promise.all([
      getPerformanceDashboard(filters),
      getAndonDashboard(filters),
      loadWorkOrderStatusCounts(),
    ]);
    const supervisor: SupervisorHome = {
      ...base,
      role: 'SUPERVISOR',
      production: performance.kpi,
      machines: andon.summary,
      workOrders,
      topDowntime: performance.topDowntime.slice(0, 5),
      topNg: performance.topNg.slice(0, 5),
      machinePerformance: andon.machines.slice(0, 8),
    };
    return supervisor;
  }

  const [performance, andon, workOrders] = await Promise.all([
    getPerformanceDashboard(filters),
    getAndonDashboard(filters),
    loadWorkOrderStatusCounts(),
  ]);
  const operator: OperatorHome = {
    ...base,
    role: 'OPERATOR',
    production: performance.kpi,
    machines: andon.summary,
    workOrders,
    machinePerformance: andon.machines.slice(0, 8),
    openDowntime: andon.downtime.filter((row) => row.open).length,
    recentEvents: andon.recentEvents.slice(0, 8),
  };
  return operator;
}
