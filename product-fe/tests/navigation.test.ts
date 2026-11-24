import { describe, expect, it } from 'vitest';

import { PERMISSIONS, ROLE_PERMISSIONS } from '@andon/shared';

import { navigation, visibleSections, type NavigationItem } from '@/types/navigation';

function allItems(items: NavigationItem[]): NavigationItem[] {
  return items.flatMap((item) => [item, ...(item.children ? allItems(item.children) : [])]);
}

describe('navigation', () => {
  it('hides sections the role cannot use', () => {
    const asOperator = visibleSections(navigation, ROLE_PERMISSIONS.OPERATOR);
    const labels = asOperator.flatMap((section) => allItems(section.items).map((item) => item.label));

    expect(labels).toContain('Production');
    expect(labels).toContain('Production Operator');
    expect(labels).not.toContain('People Management');
  });

  it('gives administrators every entry', () => {
    const asAdmin = visibleSections(navigation, ROLE_PERMISSIONS.ADMIN);
    const total = navigation.reduce((sum, section) => sum + allItems(section.items).length, 0);

    expect(asAdmin.flatMap((section) => allItems(section.items))).toHaveLength(total);
  });

  it('only references declared permissions', () => {
    const known = new Set<string>(Object.values(PERMISSIONS));
    const items = navigation.flatMap((section) => allItems(section.items));

    for (const item of items) {
      for (const permission of item.permissions ?? []) {
        expect(known.has(permission)).toBe(true);
      }
    }
  });

  it('uses the dev icon set for sidebar entries', () => {
    const icons = Object.fromEntries(
      navigation.flatMap((section) => allItems(section.items).map((item) => [item.label, item.icon])),
    );

    expect(icons).toMatchObject({
      'Production Performance': 'monitor',
      Resin: 'chart',
      'Buffer Stock': 'box',
      'Production Operator': 'play',
      'Monitor Sinyal DCS': 'activity',
      'Work Order Production': 'clipboard',
      'Master Data': 'settings',
      'People Management': 'users',
      'Shift Management': 'clock',
      'Parts & Materials': 'box',
      'Audit Trail': 'shield',
      'Guide Book': 'search',
    });
  });

  it('carries the Baru, Improve and count labels from the reference sidebar', () => {
    const badges = Object.fromEntries(
      navigation.flatMap((section) => allItems(section.items).map((item) => [item.label, item.badge])),
    );
    const tones = Object.fromEntries(
      navigation.flatMap((section) => allItems(section.items).map((item) => [item.label, item.badgeTone])),
    );

    expect(badges).toMatchObject({
      'Production Performance': 'Improve',
      Resin: 'Baru',
      'Buffer Stock': 'Baru',
      'Production Operator': 'Improve',
      'Weight Part': 'Baru',
      'Print Label Part': 'Improve',
      'Monitor Sinyal DCS': 'Baru',
      'Work Order Approval': '1',
      'Audit Trail': 'Baru',
      'Guide Book': 'Improve',
    });
    expect(tones['Work Order Approval']).toBe('count');
    expect(tones.Resin).toBe('new');
  });

  it('never renders an empty route as a link', () => {
    for (const item of navigation.flatMap((section) => allItems(section.items))) {
      if (item.disabled || item.children) expect(item.to).toBe('');
      else expect(item.to.startsWith('/')).toBe(true);
    }
  });
});
