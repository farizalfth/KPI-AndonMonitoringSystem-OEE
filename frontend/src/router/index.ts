import type { Permission } from '@andon/shared';

import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';

import { useAuthStore } from '@/stores/auth';

declare module 'vue-router' {
  interface RouteMeta {
    permissions?: Permission[];
    public?: boolean;
    title?: string;
  }
}

const portal = (path: string, resource: string, title: string, description?: string): RouteRecordRaw => ({
  path,
  name: `masterdata.${resource}`,
  component: () => import('@/modules/masterdata/views/PortalCrudView.vue'),
  props: { resource, title, description },
  meta: { title, permissions: ['masterdata:read'] },
});

const info = (path: string, title: string): RouteRecordRaw => ({
  path,
  name: `info.${path.replace(/[^a-z]+/gi, '.')}`,
  component: () => import('@/views/PortalInfoView.vue'),
  meta: { title, permissions: ['masterdata:read'] },
});

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/LoginView.vue'),
    meta: { public: true, title: 'Sign in' },
  },
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    children: [
      {
        path: '',
        name: 'dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: 'Production Performance' },
      },
      { path: 'dashboard', redirect: { name: 'dashboard' } },
      portal('masterdata/departments', 'departments', 'Department'),
      portal('masterdata/divisions', 'divisions', 'Division'),
      portal('masterdata/plant-factories', 'plant-factories', 'Plant / Factory'),
      portal('masterdata/area-lines', 'area-lines', 'Area / Line'),
      portal('masterdata/employees', 'employees', 'Employee'),
      {
        path: 'masterdata/roles',
        name: 'masterdata.roles',
        component: () => import('@/modules/masterdata/views/RolesView.vue'),
        meta: { title: 'Role', permissions: ['masterdata:read'] },
      },
      {
        path: 'masterdata/roles/:id',
        name: 'masterdata.role-detail',
        component: () => import('@/modules/masterdata/views/PortalCrudView.vue'),
        props: { resource: 'portal-roles', title: 'Role Detail' },
        meta: { title: 'Role Detail', permissions: ['masterdata:read'] },
      },
      {
        path: 'masterdata/users',
        name: 'masterdata.users',
        component: () => import('@/modules/masterdata/views/UsersView.vue'),
        meta: { title: 'Users', permissions: ['users:manage'] },
      },
      {
        path: 'masterdata/shifts',
        name: 'masterdata.shifts',
        component: () => import('@/modules/masterdata/views/ShiftsView.vue'),
        meta: { title: 'Shift Production', permissions: ['masterdata:read'] },
      },
      portal('masterdata/shift-details', 'shift-details', 'Shift Detail'),
      portal('masterdata/shift-detail-categories', 'shift-detail-categories', 'Shift Detail Category'),
      portal('masterdata/shift-numbers', 'shift-numbers', 'Shift Number'),
      portal('masterdata/shift-types', 'shift-types', 'Shift Type'),
      portal('masterdata/calendar-workdays', 'calendar-workdays', 'Calendar Workday'),
      {
        path: 'masterdata/machines',
        name: 'masterdata.machines',
        component: () => import('@/modules/masterdata/views/MachinesView.vue'),
        meta: { title: 'Machine', permissions: ['masterdata:read'] },
      },
      {
        path: 'masterdata/machines/:id/parts',
        name: 'masterdata.machine-part-detail',
        component: () => import('@/modules/masterdata/views/PortalCrudView.vue'),
        props: { resource: 'mapping-mold', title: 'Machine Part Detail' },
        meta: { title: 'Machine Part Detail', permissions: ['masterdata:read'] },
      },
      portal('masterdata/mapping-mold', 'mapping-mold', 'Mapping Mold'),
      portal('masterdata/dandori', 'dandori', 'Production Setup (Dandori)'),
      {
        path: 'masterdata/abnormalities',
        name: 'masterdata.abnormalities',
        component: () => import('@/modules/masterdata/views/AbnormalitiesView.vue'),
        meta: { title: 'Abnormality', permissions: ['masterdata:read'] },
      },
      portal('masterdata/defect-area', 'defect-area', 'Defect & Area'),
      portal('masterdata/suppliers', 'suppliers', 'Supplier'),
      portal('masterdata/customers', 'customers', 'Customer'),
      portal('masterdata/material-categories', 'material-categories', 'Material Category'),
      {
        path: 'masterdata/items',
        name: 'masterdata.items',
        component: () => import('@/modules/masterdata/views/ItemsView.vue'),
        meta: { title: 'Material Production', permissions: ['masterdata:read'] },
      },
      portal('masterdata/tank-materials', 'tank-materials', 'Tank Material'),
      portal('masterdata/parts', 'parts', 'Parts'),
      portal('masterdata/part-materials', 'part-materials', 'Part Materials'),
      portal('masterdata/part-processes', 'part-processes', 'Part Process'),
      portal('masterdata/standard-packaging', 'standard-packaging', 'Standard Packaging'),
      portal('masterdata/part-weights', 'part-weights', 'Standar Berat Part'),
      portal('masterdata/box-iot-nodes', 'box-iot-nodes', 'Box IoT Node'),
      portal('masterdata/scales', 'scales', 'Timbangan'),
      portal('masterdata/printers', 'printers', 'Printer Label'),
      portal('masterdata/defect-categories', 'defect-categories', 'Defect Category'),
      portal('masterdata/machine-categories', 'machine-categories', 'Machine Category'),
      portal('masterdata/uoms', 'uoms', 'UOM'),
      {
        path: 'masterdata/defects',
        name: 'masterdata.defects',
        component: () => import('@/modules/masterdata/views/DefectsView.vue'),
        meta: { title: 'Defects', permissions: ['masterdata:read'] },
      },
      {
        path: 'masterdata/production-setups',
        name: 'masterdata.production-setups',
        component: () => import('@/modules/masterdata/views/ProductionSetupsView.vue'),
        meta: { title: 'Production Setup', permissions: ['masterdata:read'] },
      },
      {
        path: 'work-orders',
        name: 'work-orders',
        component: () => import('@/modules/workorder/views/WorkOrdersView.vue'),
        meta: { title: 'Work Order Production', permissions: ['workorder:read'] },
      },
      {
        path: 'operator',
        name: 'operator',
        component: () => import('@/modules/operator/views/OperatorLogsView.vue'),
        meta: { title: 'Production Operator', permissions: ['production:execute'] },
      },
      {
        path: 'andon',
        name: 'andon',
        component: () => import('@/modules/andon/views/AndonEventsView.vue'),
        meta: { title: 'Monitor Sinyal DCS', permissions: ['andon:view'] },
      },
      {
        path: 'analytics',
        name: 'analytics',
        component: () => import('@/modules/analytics/views/KpiSnapshotsView.vue'),
        meta: { title: 'Production Performance', permissions: ['analytics:view'] },
      },
      info('configuration', 'Configuration'),
      info('audit-trail', 'Audit Trail'),
      info('guide', 'Guide Book'),
      info('module-map', 'Peta Modul'),
      {
        path: 'forbidden',
        name: 'forbidden',
        component: () => import('@/views/ForbiddenView.vue'),
        meta: { title: 'Access denied' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/NotFoundView.vue'),
    meta: { public: true, title: 'Page not found' },
  },
];

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior: () => ({ top: 0 }),
});

router.beforeEach(async (to) => {
  const auth = useAuthStore();

  if (!auth.initialised) await auth.restore();

  if (to.meta.public) {
    if (to.name === 'login' && auth.isAuthenticated) return { name: 'dashboard' };
    return true;
  }

  if (!auth.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } };
  }

  const required = to.meta.permissions ?? [];
  if (required.length > 0 && !auth.hasPermission(...required)) {
    return { name: 'forbidden' };
  }

  return true;
});

router.afterEach((to) => {
  const title = to.meta.title ? `${to.meta.title} · Andon OEE` : 'Andon Monitoring System & OEE';
  document.title = title;
});

export default router;
