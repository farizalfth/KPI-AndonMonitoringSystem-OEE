import type {
  AdminHome,
  AuthenticatedUser,
  DashboardKpi,
  OperatorHome,
  RoleCode,
  RoleHome,
  SupervisorHome,
  WorkOrderStatusCounts,
} from '@andon/shared';

import { flushPromises, mount } from '@vue/test-utils';
import { PERMISSIONS, permissionsForRole } from '@andon/shared';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import DashboardView from '@/views/DashboardView.vue';
import { setLocale } from '@/i18n';
import { getRoleHome } from '@/services/dashboard';
import { useAuthStore } from '@/stores/auth';

vi.mock('@/services/dashboard', async (importOriginal) => {
  const actual = (await importOriginal()) as Record<string, unknown>;
  return { ...actual, getRoleHome: vi.fn() };
});

const kpi: DashboardKpi = {
  overallOee: 64.46,
  availability: 82.41,
  performance: 80.72,
  quality: 96.9,
  plannedMinutes: 3360,
  downtimeMinutes: 591,
  targetQty: 8500,
  totalProduction: 26254,
  ngProducts: 813,
  ngRatio: 3.1,
};

const machineSummary = { total: 3, running: 1, down: 0, setup: 1, idle: 1 };
const workOrders: WorkOrderStatusCounts = {
  draft: 1,
  pendingApproval: 2,
  approved: 3,
  running: 1,
  completed: 4,
  rejected: 0,
  cancelled: 0,
  total: 11,
};
const base = {
  generatedAt: '2026-11-18T00:00:00.000Z',
  dateFrom: '2026-11-18',
  dateTo: '2026-11-18',
};
const machine = {
  id: 'machine-1',
  code: 'MCH-01',
  name: 'Machine 01',
  area: 'Injection',
  status: 'RUNNING' as const,
  workOrderCode: 'WO-001',
  itemCode: 'ITEM-01',
  itemName: 'Part 01',
  targetQty: 100,
  totalOutput: 80,
  okCount: 78,
  ngCount: 2,
  cycleTimePlan: 10,
  cycleTimeActual: 9.5,
  availability: 90,
  performance: 80,
  quality: 97.5,
  oee: 70.2,
  downtimeMinutes: 12,
  lastEventAt: null,
  signal: 'HEALTHY',
  signalLabel: 'Sehat',
};

function homepageFor(role: RoleCode): RoleHome {
  if (role === 'ADMIN') {
    const admin: AdminHome = {
      ...base,
      role: 'ADMIN',
      users: { total: 4, active: 4 },
      roles: 3,
      machines: machineSummary,
      production: kpi,
      workOrders,
      recentUsers: [],
    };
    return admin;
  }

  if (role === 'SUPERVISOR') {
    const supervisor: SupervisorHome = {
      ...base,
      role: 'SUPERVISOR',
      production: kpi,
      machines: machineSummary,
      workOrders,
      topDowntime: [],
      topNg: [],
      machinePerformance: [machine],
    };
    return supervisor;
  }

  const operator: OperatorHome = {
    ...base,
    role: 'OPERATOR',
    production: kpi,
    machines: machineSummary,
    workOrders,
    machinePerformance: [machine],
    openDowntime: 0,
    recentEvents: [],
  };
  return operator;
}

function userFor(roleCode: RoleCode): AuthenticatedUser {
  return {
    id: `user-${roleCode.toLowerCase()}`,
    email: `${roleCode.toLowerCase()}@example.com`,
    fullName: `${roleCode} User`,
    roleId: `role-${roleCode.toLowerCase()}`,
    roleCode,
    roleName: roleCode,
    isActive: true,
    lastLoginAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    permissions: permissionsForRole(roleCode),
  };
}

describe('role-specific landing pages', () => {
  beforeEach(() => {
    setLocale('EN');
    vi.clearAllMocks();
  });

  it.each([
    ['ADMIN', 'Administrator workspace'],
    ['SUPERVISOR', 'Supervisor workspace'],
    ['OPERATOR', 'Operator workspace'],
  ] as const)('renders the %s workspace from the API', async (roleCode, title) => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const auth = useAuthStore(pinia);
    auth.setSession('test-token', userFor(roleCode));
    vi.mocked(getRoleHome).mockResolvedValue(homepageFor(roleCode));

    const wrapper = mount(DashboardView, {
      global: {
        plugins: [pinia],
        stubs: { RouterLink: { template: '<a><slot /></a>' } },
      },
    });
    await flushPromises();

    expect(wrapper.text()).toContain(title);
    expect(getRoleHome).toHaveBeenCalledOnce();
    expect(wrapper.text()).not.toContain('Phase 4');
    expect(wrapper.text()).not.toContain('Phase 5');

    wrapper.unmount();
  });

  it('does not expose admin controls to an operator', async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const auth = useAuthStore(pinia);
    auth.setSession('test-token', userFor('OPERATOR'));
    vi.mocked(getRoleHome).mockResolvedValue(homepageFor('OPERATOR'));

    const wrapper = mount(DashboardView, {
      global: {
        plugins: [pinia],
        stubs: { RouterLink: { template: '<a><slot /></a>' } },
      },
    });
    await flushPromises();

    expect(wrapper.text()).not.toContain('Kelola pengguna');
    expect(wrapper.text()).toContain('Log production event');
    expect(PERMISSIONS.USERS_MANAGE).toBe('users:manage');

    wrapper.unmount();
  });
});
