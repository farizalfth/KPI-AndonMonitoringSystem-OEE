import { PERMISSIONS, type Permission } from '@andon/shared';

/**
 * Sidebar definition — the single place that maps permissions to navigation.
 * Section labels mirror the reference DCS Injection sidebar.
 */
export interface NavigationItem {
  label: string;
  to: string;
  icon: string;
  permissions?: Permission[];
  planned?: boolean;
}

export interface NavigationSection {
  label: string;
  items: NavigationItem[];
}

export const navigation: NavigationSection[] = [
  {
    label: 'Workspace',
    items: [{ label: 'Overview', to: '/', icon: 'dashboard' }],
  },
  {
    label: 'Reports',
    items: [
      {
        label: 'Production Performance',
        to: '/performance',
        icon: 'monitor',
        permissions: [PERMISSIONS.ANDON_VIEW],
      },
      {
        label: 'Production Analytics',
        to: '/analytics',
        icon: 'chart',
        permissions: [PERMISSIONS.ANALYTICS_VIEW],
      },
    ],
  },
  {
    label: 'Operations',
    items: [
      {
        label: 'Andon Monitoring',
        to: '/andon',
        icon: 'activity',
        permissions: [PERMISSIONS.ANDON_VIEW],
      },
      {
        label: 'Operator Playground',
        to: '/operator',
        icon: 'play',
        permissions: [PERMISSIONS.PRODUCTION_EXECUTE],
      },
    ],
  },
  {
    label: 'Production Management',
    items: [
      {
        label: 'Work Order Production',
        to: '/work-orders',
        icon: 'clipboard',
        permissions: [PERMISSIONS.WORKORDER_READ],
      },
    ],
  },
  {
    label: 'Setup',
    items: [
      { label: 'Users', to: '/masterdata/users', icon: 'users', permissions: [PERMISSIONS.USERS_MANAGE] },
      { label: 'Roles', to: '/masterdata/roles', icon: 'shield', permissions: [PERMISSIONS.MASTERDATA_READ] },
      { label: 'Machines', to: '/masterdata/machines', icon: 'factory', permissions: [PERMISSIONS.MASTERDATA_READ] },
      { label: 'Parts / Items', to: '/masterdata/items', icon: 'box', permissions: [PERMISSIONS.MASTERDATA_READ] },
      { label: 'Shift', to: '/masterdata/shifts', icon: 'clock', permissions: [PERMISSIONS.MASTERDATA_READ] },
      { label: 'Defect', to: '/masterdata/defects', icon: 'bug', permissions: [PERMISSIONS.MASTERDATA_READ] },
      {
        label: 'Abnormality',
        to: '/masterdata/abnormalities',
        icon: 'alert',
        permissions: [PERMISSIONS.MASTERDATA_READ],
      },
      {
        label: 'Production Setup',
        to: '/masterdata/production-setups',
        icon: 'wrench',
        permissions: [PERMISSIONS.MASTERDATA_READ],
      },
    ],
  },
];

export function visibleSections(
  sections: NavigationSection[],
  granted: string[],
): NavigationSection[] {
  return sections
    .map((section) => ({
      ...section,
      items: section.items.filter(
        (item) => !item.permissions || item.permissions.some((permission) => granted.includes(permission)),
      ),
    }))
    .filter((section) => section.items.length > 0);
}
