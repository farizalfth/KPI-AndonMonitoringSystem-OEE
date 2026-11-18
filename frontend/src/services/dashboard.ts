import type {
  AnalyticsDashboard,
  AndonDashboard,
  DashboardQuery,
  MachinePerformanceCard,
  PerformanceDashboard,
  RoleHome,
} from '@andon/shared';

import { getOne } from '@/services/api';
import { API_PATHS } from '@/services/paths';

/** Date presets used by the reference dashboard filter bar. */
export function rangeForDays(days: number): { dateFrom: string; dateTo: string } {
  const to = new Date();
  const from = new Date(to);
  from.setDate(from.getDate() - (days - 1));
  const iso = (value: Date) => value.toISOString().slice(0, 10);
  return { dateFrom: iso(from), dateTo: iso(to) };
}

export function getRoleHome<T extends RoleHome = RoleHome>(query: DashboardQuery): Promise<T> {
  return getOne<T>(API_PATHS.dashboard.home, { params: { ...query } });
}

export function getPerformanceDashboard(query: DashboardQuery): Promise<PerformanceDashboard> {
  return getOne<PerformanceDashboard>(API_PATHS.dashboard.performance, { params: { ...query } });
}

export function getAndonDashboard(query: DashboardQuery): Promise<AndonDashboard> {
  return getOne<AndonDashboard>(API_PATHS.dashboard.andon, { params: { ...query } });
}

export function getAnalyticsDashboard(query: DashboardQuery): Promise<AnalyticsDashboard> {
  return getOne<AnalyticsDashboard>(API_PATHS.dashboard.analytics, { params: { ...query } });
}

export function getLiveOee(query: DashboardQuery = {}): Promise<MachinePerformanceCard[]> {
  return getOne<MachinePerformanceCard[]>(API_PATHS.dashboard.oeeLive, { params: { ...query } });
}
