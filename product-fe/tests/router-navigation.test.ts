import type { AuthenticatedUser } from '@andon/shared';

import { flushPromises, mount } from '@vue/test-utils';
import { PERMISSIONS } from '@andon/shared';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import App from '@/App.vue';
import { setLocale } from '@/i18n';
import router from '@/router';
import { useAuthStore } from '@/stores/auth';

const user: AuthenticatedUser = {
  id: '10000000-0000-4000-8000-000000000001',
  email: 'admin@example.com',
  fullName: 'Andon Admin',
  roleId: '00000000-0000-4000-8000-000000000001',
  roleCode: 'ADMIN',
  roleName: 'Administrator',
  isActive: true,
  lastLoginAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  permissions: Object.values(PERMISSIONS),
};

Object.defineProperty(window, 'scrollTo', { configurable: true, value: () => undefined });

describe('sidebar navigation', () => {
  beforeEach(() => {
    setLocale('EN');
  });

  it('moves from Setup to Reports and Operations without a page reload', async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const auth = useAuthStore(pinia);
    auth.setSession('test-token', user);
    auth.initialised = true;

    window.history.replaceState({}, '', '/masterdata/machines');
    await router.replace('/masterdata/machines');
    await flushPromises();

    const wrapper = mount(App, { global: { plugins: [pinia, router] } });
    await flushPromises();

    async function clickSidebar(label: string, path: string): Promise<void> {
      const link = wrapper.findAll('a').find((candidate) => candidate.text().includes(label));
      expect(link, `sidebar link "${label}"`).toBeDefined();
      expect(link?.attributes('href')).toBe(path);
      await link?.trigger('click', { button: 0 });
      await vi.waitFor(() => expect(router.currentRoute.value.path).toBe(path));
    }

    await clickSidebar('Production Performance', '/performance');
    expect(router.currentRoute.value.name).toBe('performance');
    expect(wrapper.text()).toContain('Production Performance');

    await clickSidebar('Monitor DCS Signal', '/andon');
    expect(router.currentRoute.value.name).toBe('andon');
    expect(wrapper.text()).toContain('Monitor DCS Signal');

    wrapper.unmount();
  });
});
