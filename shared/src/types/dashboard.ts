import type { DowntimeReasonType, MachineStatus } from '../constants/enums.js';

/**
 * Read models for the three reference-style dashboard screens.
 *
 * Every number is aggregated from production_logs / downtime_logs /
 * oee_records by the reporting module — nothing here is generated in the UI.
 */
export interface MachinePerformanceCard {
  id: string;
  code: string;
  name: string;
  area: string | null;
  status: MachineStatus;
  workOrderCode: string | null;
  itemCode: string | null;
  itemName: string | null;
  targetQty: number;
  totalOutput: number;
  okCount: number;
  ngCount: number;
  cycleTimePlan: number | null;
  cycleTimeActual: number | null;
  availability: number;
  performance: number;
  quality: number;
  oee: number;
  downtimeMinutes: number;
  lastEventAt: string | null;
}

export interface HourlyKpiPoint {
  hour: number;
  targetQty: number;
  totalOutput: number;
  okCount: number;
  ngCount: number;
  efficiency: number;
  okRatio: number;
  dandoriMinutes: number;
  lineStopMinutes: number;
}

export interface DowntimeRankRow {
  reason: string;
  category: string | null;
  minutes: number;
  occurrences: number;
}

export interface NgRankRow {
  defectId: string | null;
  name: string;
  count: number;
  percentage: number;
}

export interface DashboardTrendPoint {
  date: string;
  targetQty: number;
  totalOutput: number;
  okCount: number;
  ngCount: number;
}

export interface DashboardKpi {
  overallOee: number;
  availability: number;
  performance: number;
  quality: number;
  plannedMinutes: number;
  downtimeMinutes: number;
  targetQty: number;
  totalProduction: number;
  ngProducts: number;
  ngRatio: number;
}

export interface PerformanceDashboard {
  dateFrom: string;
  dateTo: string;
  kpi: DashboardKpi;
  machines: MachinePerformanceCard[];
  hourly: HourlyKpiPoint[];
  topDowntime: DowntimeRankRow[];
  topNg: NgRankRow[];
  trend: DashboardTrendPoint[];
}

export interface AndonDowntimeRow {
  id: string;
  machineId: string;
  machineCode: string;
  reasonType: DowntimeReasonType;
  reasonName: string | null;
  startTime: string;
  endTime: string | null;
  durationSeconds: number | null;
  remarks: string | null;
  open: boolean;
}

export interface AndonEventRow {
  id: string;
  occurredAt: string;
  machineCode: string;
  eventType: string;
  result: string | null;
  defectName: string | null;
  userName: string;
  source: string;
}

export interface AndonDashboard {
  machines: Array<MachinePerformanceCard & { signal: string; signalLabel: string }>;
  summary: {
    total: number;
    running: number;
    down: number;
    setup: number;
    idle: number;
  };
  downtime: AndonDowntimeRow[];
  recentEvents: AndonEventRow[];
}

export interface DashboardQuery {
  dateFrom?: string;
  dateTo?: string;
  machineId?: string;
  shiftId?: string;
  itemId?: string;
}

export interface WorkOrderStatusCounts {
  draft: number;
  pendingApproval: number;
  approved: number;
  running: number;
  completed: number;
  rejected: number;
  cancelled: number;
  total: number;
}

export interface RecentUser {
  id: string;
  fullName: string;
  email: string;
  roleName: string;
  lastLoginAt: string | null;
}

interface RoleHomeBase {
  generatedAt: string;
  dateFrom: string;
  dateTo: string;
}

export interface AdminHome extends RoleHomeBase {
  role: 'ADMIN';
  users: { total: number; active: number };
  roles: number;
  machines: AndonDashboard['summary'];
  production: DashboardKpi;
  workOrders: WorkOrderStatusCounts;
  recentUsers: RecentUser[];
}

export interface SupervisorHome extends RoleHomeBase {
  role: 'SUPERVISOR';
  production: DashboardKpi;
  machines: AndonDashboard['summary'];
  workOrders: WorkOrderStatusCounts;
  topDowntime: DowntimeRankRow[];
  topNg: NgRankRow[];
  machinePerformance: AndonDashboard['machines'];
}

export interface OperatorHome extends RoleHomeBase {
  role: 'OPERATOR';
  production: DashboardKpi;
  machines: AndonDashboard['summary'];
  workOrders: WorkOrderStatusCounts;
  machinePerformance: AndonDashboard['machines'];
  openDowntime: number;
  recentEvents: AndonEventRow[];
}

export type RoleHome = AdminHome | SupervisorHome | OperatorHome;
