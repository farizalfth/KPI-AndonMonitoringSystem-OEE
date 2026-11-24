import { PERMISSIONS, type Permission } from '@andon/shared';

export type NavigationBadgeTone = 'new' | 'improve' | 'count';

export interface NavigationItem {
  label: string;
  to: string;
  icon: string;
  permissions?: Permission[];
  badge?: string;
  badgeTone?: NavigationBadgeTone;
  disabled?: boolean;
  children?: NavigationItem[];
}

export interface NavigationSection {
  label: string;
  items: NavigationItem[];
}

export const navigation: NavigationSection[] = [
  {
    label: 'Reports',
    items: [
      {
        label: 'Production Performance',
        to: '/performance',
        icon: 'monitor',
        permissions: [PERMISSIONS.ANDON_VIEW],
        badge: 'Improve',
        badgeTone: 'improve',
      },
      { label: 'Resin', to: '', icon: 'chart', badge: 'Baru', badgeTone: 'new', disabled: true },
      { label: 'Buffer Stock', to: '', icon: 'box', badge: 'Baru', badgeTone: 'new', disabled: true },
    ],
  },
  {
    label: 'Operations',
    items: [
      {
        label: 'Production Operator',
        to: '/operator',
        icon: 'play',
        permissions: [PERMISSIONS.PRODUCTION_EXECUTE],
        badge: 'Improve',
        badgeTone: 'improve',
      },
      { label: 'Material Input Resin', to: '', icon: 'box', badge: 'Baru', badgeTone: 'new', disabled: true },
      { label: 'Weight Part', to: '', icon: 'clipboard', badge: 'Baru', badgeTone: 'new', disabled: true },
      { label: 'Print Label Part', to: '', icon: 'monitor', badge: 'Improve', badgeTone: 'improve', disabled: true },
      {
        label: 'Monitor Sinyal DCS',
        to: '/andon',
        icon: 'activity',
        permissions: [PERMISSIONS.ANDON_VIEW],
        badge: 'Baru',
        badgeTone: 'new',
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
      { label: 'Work Order Approval', to: '', icon: 'shield', badge: '1', badgeTone: 'count', disabled: true },
      { label: 'Upload Monthly Planning', to: '', icon: 'chart', disabled: true },
    ],
  },
  {
    label: 'Setup',
    items: [
      {
        label: 'Master Data',
        to: '',
        icon: 'settings',
        children: [
          { label: 'Organization', to: '', icon: 'users', disabled: true },
          {
            label: 'People Management',
            to: '/masterdata/users',
            icon: 'users',
            permissions: [PERMISSIONS.USERS_MANAGE],
          },
          {
            label: 'Shift Management',
            to: '/masterdata/shifts',
            icon: 'clock',
            permissions: [PERMISSIONS.MASTERDATA_READ],
          },
          {
            label: 'Production',
            to: '/masterdata/machines',
            icon: 'factory',
            permissions: [PERMISSIONS.MASTERDATA_READ],
          },
          {
            label: 'Quality',
            to: '/masterdata/defects',
            icon: 'defect',
            permissions: [PERMISSIONS.MASTERDATA_READ],
          },
          { label: 'Logistic', to: '', icon: 'box', disabled: true },
          {
            label: 'Parts & Materials',
            to: '/masterdata/items',
            icon: 'box',
            permissions: [PERMISSIONS.MASTERDATA_READ],
          },
          { label: 'Device & IoT', to: '', icon: 'activity', disabled: true },
          {
            label: 'Configuration',
            to: '/masterdata/production-setups',
            icon: 'wrench',
            permissions: [PERMISSIONS.MASTERDATA_READ],
          },
          { label: 'Audit Trail', to: '', icon: 'shield', badge: 'Baru', badgeTone: 'new', disabled: true },
        ],
      },
    ],
  },
  {
    label: 'Bantuan',
    items: [
      { label: 'Guide Book', to: '', icon: 'search', badge: 'Improve', badgeTone: 'improve', disabled: true },
      { label: 'Peta Modul', to: '', icon: 'dashboard', disabled: true },
    ],
  },
];

function filterItem(item: NavigationItem, granted: string[]): NavigationItem | null {
  const children = item.children?.map((child) => filterItem(child, granted)).filter((child): child is NavigationItem => child !== null);
  if (item.children && !children?.length) return null;
  if (item.permissions && !item.permissions.some((permission) => granted.includes(permission))) return null;
  return children ? { ...item, children } : item;
}

export function visibleSections(
  sections: NavigationSection[],
  granted: string[],
): NavigationSection[] {
  return sections
    .map((section) => ({
      ...section,
      items: section.items
        .map((item) => filterItem(item, granted))
        .filter((item): item is NavigationItem => item !== null),
    }))
    .filter((section) => section.items.length > 0);
}
