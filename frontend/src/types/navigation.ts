import { PERMISSIONS, type Permission } from '@andon/shared';
import type { RouteLocationRaw } from 'vue-router';

export interface NavigationLeaf {
  id: string;
  label: string;
  to: RouteLocationRaw;
  icon: string;
  tag?: 'baru' | 'imp';
  permissions?: Permission[];
}

export interface NavigationSub {
  sub: string;
  label: string;
  icon: string;
  leaves: NavigationLeaf[];
}

export interface NavigationGroup {
  group: string;
  label: string;
  icon: string;
  tag?: 'baru' | 'imp';
  leaves?: NavigationLeaf[];
  subs?: NavigationSub[];
}

export type NavigationEntry = NavigationLeaf | NavigationGroup;

export interface NavigationSection {
  sec: string;
  label: string;
  items: NavigationEntry[];
}

function leaf(
  id: string,
  label: string,
  path: string,
  icon: string,
  permissions: Permission[] = [PERMISSIONS.MASTERDATA_READ],
  tag?: 'baru' | 'imp',
): NavigationLeaf {
  return { id, label, to: { path, query: { nav: id } }, icon, permissions, tag };
}

function master(id: string, label: string, path: string, icon: string, tag?: 'baru' | 'imp'): NavigationLeaf {
  return leaf(id, label, path, icon, [PERMISSIONS.MASTERDATA_READ], tag);
}

export const navigation: NavigationSection[] = [
  {
    sec: 'reports',
    label: 'Reports',
    items: [
      leaf('perf', 'Production Performance', '/analytics', 'monitor', [PERMISSIONS.ANALYTICS_VIEW], 'imp'),
      {
        group: 'resin',
        label: 'Resin',
        icon: 'flask',
        tag: 'baru',
        leaves: [
          leaf('r-d-mat', 'KPI Material', '/analytics', 'droplet', [PERMISSIONS.ANALYTICS_VIEW], 'baru'),
          leaf('r-d-eff', 'Efficiency', '/analytics', 'gauge', [PERMISSIONS.ANALYTICS_VIEW], 'baru'),
          leaf('r-d-ok', 'OK Ratio', '/analytics', 'shield', [PERMISSIONS.ANALYTICS_VIEW], 'baru'),
          leaf('r-d-an', 'Production Analytics', '/analytics', 'chart', [PERMISSIONS.ANALYTICS_VIEW], 'imp'),
        ],
      },
      {
        group: 'resin-monthly',
        label: 'Resin Monthly',
        icon: 'flask',
        tag: 'baru',
        leaves: [
          leaf('r-m-mat', 'KPI Material', '/analytics', 'droplet', [PERMISSIONS.ANALYTICS_VIEW], 'baru'),
          leaf('r-m-eff', 'Efficiency', '/analytics', 'gauge', [PERMISSIONS.ANALYTICS_VIEW], 'baru'),
          leaf('r-m-ok', 'OK Ratio', '/analytics', 'shield', [PERMISSIONS.ANALYTICS_VIEW], 'baru'),
          leaf('r-m-an', 'Production Analytics', '/analytics', 'chart', [PERMISSIONS.ANALYTICS_VIEW], 'imp'),
        ],
      },
      {
        group: 'buffer',
        label: 'Buffer Stock',
        icon: 'boxes',
        tag: 'baru',
        leaves: [
          leaf('buf-resin', 'Resin', '/analytics', 'flask', [PERMISSIONS.ANALYTICS_VIEW], 'baru'),
        ],
      },
    ],
  },
  {
    sec: 'operations',
    label: 'Operations',
    items: [
      leaf('prod-op', 'Production Operator', '/operator', 'cpu', [PERMISSIONS.PRODUCTION_EXECUTE], 'imp'),
      leaf('matin', 'Material Input Resin', '/operator', 'flask', [PERMISSIONS.PRODUCTION_EXECUTE], 'baru'),
      leaf('weight', 'Weight Part', '/operator', 'scale', [PERMISSIONS.PRODUCTION_EXECUTE], 'baru'),
      leaf('label', 'Print Label Part', '/operator', 'printer', [PERMISSIONS.PRODUCTION_EXECUTE], 'imp'),
      leaf('signal', 'Monitor Sinyal DCS', '/andon', 'activity', [PERMISSIONS.ANDON_VIEW], 'baru'),
    ],
  },
  {
    sec: 'production-management',
    label: 'Production Management',
    items: [
      leaf('wo', 'Work Order Production', '/work-orders', 'clipboard', [PERMISSIONS.WORKORDER_READ]),
      leaf('wo-appr', 'Work Order Approval', '/work-orders', 'check', [PERMISSIONS.WORKORDER_APPROVE]),
      leaf('mplan', 'Monthly Planning', '/work-orders', 'download', [PERMISSIONS.WORKORDER_READ]),
    ],
  },
  {
    sec: 'setup',
    label: 'Setup',
    items: [
      {
        group: 'md',
        label: 'Master Data',
        icon: 'database',
        subs: [
          {
            sub: 'md-org',
            label: 'Organization',
            icon: 'building',
            leaves: [
              master('dept', 'Department', '/masterdata/departments', 'briefcase'),
              master('div', 'Division', '/masterdata/divisions', 'network'),
              master('plant', 'Plant / Factory', '/masterdata/plant-factories', 'factory'),
              master('area', 'Area / Line', '/masterdata/area-lines', 'pin'),
            ],
          },
          {
            sub: 'md-ppl',
            label: 'People Management',
            icon: 'users',
            leaves: [
              master('emp', 'Employee', '/masterdata/employees', 'user'),
              master('role', 'Role', '/masterdata/roles', 'shield'),
            ],
          },
          {
            sub: 'md-shift',
            label: 'Shift Management',
            icon: 'clock',
            leaves: [
              master('shift', 'Shift Production', '/masterdata/shifts', 'sunmoon'),
              master('shiftd', 'Shift Detail', '/masterdata/shift-details', 'timer'),
              master('cal', 'Calendar Workday', '/masterdata/calendar-workdays', 'calendar'),
            ],
          },
          {
            sub: 'md-prod',
            label: 'Production',
            icon: 'cpu',
            leaves: [
              master('machine', 'Machine', '/masterdata/machines', 'factory', 'imp'),
              master('mold', 'Mapping Mold', '/masterdata/mapping-mold', 'layers', 'baru'),
              master('abn', 'Abnormality', '/masterdata/abnormalities', 'alert'),
              master('dnd', 'Production Setup (Dandori)', '/masterdata/dandori', 'settings'),
            ],
          },
          {
            sub: 'md-qc',
            label: 'Quality',
            icon: 'shield',
            leaves: [master('defect', 'Defect & Area', '/masterdata/defect-area', 'bug')],
          },
          {
            sub: 'md-log',
            label: 'Logistic',
            icon: 'boxes',
            leaves: [
              master('sup', 'Supplier', '/masterdata/suppliers', 'truck'),
              master('cus', 'Customer', '/masterdata/customers', 'handshake'),
            ],
          },
          {
            sub: 'md-parts',
            label: 'Parts & Materials',
            icon: 'box',
            leaves: [
              master('matcat', 'Material Category', '/masterdata/material-categories', 'tag'),
              master('matprod', 'Material Production', '/masterdata/items', 'flask', 'imp'),
              master('tank', 'Tank Material', '/masterdata/tank-materials', 'flask', 'baru'),
              master('parts', 'Parts', '/masterdata/parts', 'puzzle', 'imp'),
              master('partmat', 'Part Materials', '/masterdata/part-materials', 'beaker', 'imp'),
              master('partproc', 'Part Process', '/masterdata/part-processes', 'route'),
              master('pack', 'Standard Packaging', '/masterdata/standard-packaging', 'package'),
              master('wstd', 'Standar Berat Part', '/masterdata/part-weights', 'scale', 'baru'),
            ],
          },
          {
            sub: 'md-iot',
            label: 'Device & IoT',
            icon: 'zap',
            leaves: [
              master('box', 'Box IoT Node', '/masterdata/box-iot-nodes', 'zap', 'imp'),
              master('scale', 'Timbangan', '/masterdata/scales', 'scale', 'baru'),
              master('printer', 'Printer Label', '/masterdata/printers', 'printer', 'imp'),
            ],
          },
        ],
      },
      {
        group: 'cfg',
        label: 'Configuration',
        icon: 'settings',
        tag: 'baru',
        leaves: [
          leaf('cfg-eff', 'Rumus EFF', '/configuration', 'trend', [PERMISSIONS.MASTERDATA_READ], 'baru'),
          leaf('cfg-target', 'Target Quality', '/configuration', 'target', [PERMISSIONS.MASTERDATA_READ], 'baru'),
          leaf('cfg-scale', 'Aturan Timbangan', '/configuration', 'scale', [PERMISSIONS.MASTERDATA_READ], 'baru'),
          leaf('cfg-printer', 'Format Label', '/configuration', 'printer', [PERMISSIONS.MASTERDATA_READ], 'imp'),
          leaf('cfg-signal', 'Ambang Sinyal', '/configuration', 'timer', [PERMISSIONS.MASTERDATA_READ], 'baru'),
        ],
      },
      leaf('audit', 'Audit Trail', '/audit-trail', 'history', [PERMISSIONS.MASTERDATA_READ], 'baru'),
    ],
  },
  {
    sec: 'bantuan',
    label: 'Bantuan',
    items: [
      leaf('guide', 'Guide Book', '/guide', 'book', [PERMISSIONS.MASTERDATA_READ], 'imp'),
      leaf('map', 'Peta Modul', '/module-map', 'map', [PERMISSIONS.MASTERDATA_READ]),
    ],
  },
];

export interface NavigationCrumb {
  id: string;
  label: string;
}

export interface RouteMeta {
  crumb: NavigationCrumb[];
  open: string[];
  tag?: 'baru' | 'imp';
}

function buildRoutes(): Record<string, RouteMeta> {
  const routes: Record<string, RouteMeta> = {};

  const register = (entry: NavigationLeaf, crumb: NavigationCrumb[], open: string[]): void => {
    routes[entry.id] = { crumb: [...crumb, { id: entry.id, label: entry.label }], open, tag: entry.tag };
  };

  for (const section of navigation) {
    for (const item of section.items) {
      if ('to' in item) {
        register(item as NavigationLeaf, [{ id: section.sec, label: section.label }], []);
        continue;
      }
      const group = item as NavigationGroup;
      const groupCrumb: NavigationCrumb[] = [
        { id: section.sec, label: section.label },
        { id: group.group, label: group.label },
      ];
      for (const subLeaf of group.leaves ?? []) register(subLeaf, groupCrumb, [group.group]);
      for (const sub of group.subs ?? []) {
        const subCrumb = [...groupCrumb, { id: sub.sub, label: sub.label }];
        for (const subLeaf of sub.leaves) register(subLeaf, subCrumb, [group.group, sub.sub]);
      }
    }
  }

  const hidden: Record<string, [string, string]> = {
    'role-detail': ['role', 'Role Detail'],
    'mc-part': ['machine', 'Machine Part Detail'],
  };
  for (const [id, [parent, label]] of Object.entries(hidden)) {
    const parentRoute = routes[parent];
    if (parentRoute) routes[id] = { crumb: [...parentRoute.crumb, { id, label }], open: parentRoute.open.slice() };
  }
  return routes;
}

export const routeMeta = buildRoutes();

export function activeNavigationId(path: string, nav: unknown): string | null {
  if (typeof nav === 'string' && nav in routeMeta) return nav;
  if (path.includes('/masterdata/roles/')) return 'role-detail';
  if (path.includes('/masterdata/machines/') && path.endsWith('/parts')) return 'mc-part';
  const fallback: Record<string, string> = {
    '/analytics': 'perf',
    '/operator': 'prod-op',
    '/andon': 'signal',
    '/work-orders': 'wo',
    '/masterdata/departments': 'dept',
    '/masterdata/divisions': 'div',
    '/masterdata/plant-factories': 'plant',
    '/masterdata/area-lines': 'area',
    '/masterdata/employees': 'emp',
    '/masterdata/roles': 'role',
    '/masterdata/shifts': 'shift',
    '/masterdata/shift-details': 'shiftd',
    '/masterdata/calendar-workdays': 'cal',
    '/masterdata/machines': 'machine',
    '/masterdata/mapping-mold': 'mold',
    '/masterdata/abnormalities': 'abn',
    '/masterdata/dandori': 'dnd',
    '/masterdata/defect-area': 'defect',
    '/masterdata/suppliers': 'sup',
    '/masterdata/customers': 'cus',
    '/masterdata/material-categories': 'matcat',
    '/masterdata/items': 'matprod',
    '/masterdata/tank-materials': 'tank',
    '/masterdata/parts': 'parts',
    '/masterdata/part-materials': 'partmat',
    '/masterdata/part-processes': 'partproc',
    '/masterdata/standard-packaging': 'pack',
    '/masterdata/part-weights': 'wstd',
    '/masterdata/box-iot-nodes': 'box',
    '/masterdata/scales': 'scale',
    '/masterdata/printers': 'printer',
    '/configuration': 'cfg-eff',
    '/audit-trail': 'audit',
    '/guide': 'guide',
    '/module-map': 'map',
  };
  return fallback[path] ?? null;
}

function hasAccess(permissions: Permission[] | undefined, granted: string[]): boolean {
  if (!permissions || permissions.length === 0) return true;
  return permissions.some((permission) => granted.includes(permission));
}

export function visibleSections(sections: NavigationSection[], granted: string[]): NavigationSection[] {
  const filterLeaf = (entry: NavigationLeaf): boolean => hasAccess(entry.permissions, granted);
  const map = (entry: NavigationEntry): NavigationEntry | null => {
    if ('to' in entry) return filterLeaf(entry as NavigationLeaf) ? entry : null;
    const group = entry as NavigationGroup;
    const leaves = (group.leaves ?? []).filter(filterLeaf);
    const subs = (group.subs ?? [])
      .map((sub) => ({ ...sub, leaves: sub.leaves.filter(filterLeaf) }))
      .filter((sub) => sub.leaves.length > 0);
    if (leaves.length === 0 && subs.length === 0) return null;
    return { ...group, leaves, subs };
  };

  return sections
    .map((section) => ({ ...section, items: section.items.map(map).filter((item): item is NavigationEntry => item !== null) }))
    .filter((section) => section.items.length > 0);
}
