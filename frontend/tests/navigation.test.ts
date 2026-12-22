import { describe, expect, it } from 'vitest';

import { PERMISSIONS, ROLE_PERMISSIONS } from '@andon/shared';

import { router } from '@/router';
import { navigation, type NavigationEntry, visibleSections } from '@/types/navigation';

function leafLabels(entries: NavigationEntry[]): string[] {
  return entries.flatMap((entry) => {
    if ('to' in entry) return [entry.label];
    return [...(entry.leaves ?? []).map((leaf) => leaf.label), ...(entry.subs ?? []).flatMap((sub) => sub.leaves.map((leaf) => leaf.label))];
  });
}

function allEntries(entries: NavigationEntry[]): NavigationEntry[] {
  return entries.flatMap((entry) => {
    if ('to' in entry) return [entry];
    return [entry, ...(entry.leaves ?? []), ...(entry.subs ?? []).flatMap((sub) => sub.leaves)];
  });
}

describe('navigation', () => {
  it('hides sections the role cannot use', () => {
    const asOperator = visibleSections(navigation, ROLE_PERMISSIONS.OPERATOR);
    const labels = asOperator.flatMap((section) => leafLabels(section.items));

    expect(labels).toContain('Machine');
    expect(labels).toContain('Production Operator');
    expect(labels).not.toContain('Users');
    expect(labels).not.toContain('Production Performance');
  });

  it('gives administrators every entry', () => {
    const asAdmin = visibleSections(navigation, ROLE_PERMISSIONS.ADMIN);
    const total = navigation.reduce((sum, section) => sum + section.items.length, 0);

    expect(asAdmin.flatMap((section) => section.items)).toHaveLength(total);
  });

  it('only references declared permissions', () => {
    const known = new Set<string>(Object.values(PERMISSIONS));

    for (const section of navigation) {
      for (const entry of allEntries(section.items)) {
        if (!('to' in entry)) continue;
        for (const permission of entry.permissions ?? []) {
          expect(known.has(permission)).toBe(true);
        }
      }
    }
  });

  it('points every leaf at a registered route', () => {
    const paths = new Set(router.getRoutes().map((route) => route.path));

    for (const section of navigation) {
      for (const entry of allEntries(section.items)) {
        if ('to' in entry) {
          const path = typeof entry.to === 'string' ? entry.to : entry.to.path ?? '';
          expect(paths.has(path), `missing route for ${entry.id} (${path})`).toBe(true);
        }
      }
    }
  });
});
