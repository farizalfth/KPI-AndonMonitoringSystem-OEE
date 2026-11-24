<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { setChartTheme } from '@/components/charts/charts';
import NavIcon from '@/components/ui/NavIcon.vue';
import SidebarNav from '@/components/ui/SidebarNav.vue';
import { t } from '@/i18n';
import { resetLocalData } from '@/services/local-data';
import { serverOffline } from '@/services/resource';
import { useAuthStore } from '@/stores/auth';
import { navigation, visibleSections } from '@/types/navigation';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const collapsed = ref(false);
const mobileOpen = ref(false);
const dark = ref(false);

const sections = computed(() => visibleSections(navigation, auth.permissions));
const userName = computed(() => auth.user?.fullName ?? 'Arina');
const roleName = computed(() => auth.user?.roleName ?? 'Admin');

onMounted(() => {
  dark.value = localStorage.getItem('andon:ui-theme') === 'dark';
  applyTheme();
});

watch(dark, applyTheme);

function applyTheme(): void {
  setChartTheme(dark.value ? 'dark' : 'light');
}

function toggleTheme(): void {
  dark.value = !dark.value;
}

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false;
  },
);

async function handleLogout(): Promise<void> {
  await auth.logout();
  await router.push({ name: 'login' });
}

function resetDemo(): void {
  resetLocalData();
  window.location.reload();
}

function reconnect(): void {
  serverOffline.value = false;
  window.location.reload();
}
</script>

<template>
  <div class="flex h-full min-h-screen" style="background: var(--bg)">
    <aside
      class="sticky top-0 hidden h-screen shrink-0 overflow-hidden border-r transition-all lg:block"
      :class="collapsed ? 'w-[76px]' : 'w-[288px]'"
      style="background: var(--card); border-color: var(--line)"
    >
      <SidebarNav
        :sections="sections"
        :active-path="route.path"
        :collapsed="collapsed"
        :user-name="userName"
        :role-name="roleName"
        :dark="dark"
        @toggle-collapse="collapsed = !collapsed"
        @toggle-theme="toggleTheme"
        @logout="handleLogout"
        @reset-demo="resetDemo"
      />
    </aside>

    <div v-if="mobileOpen" class="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" @click="mobileOpen = false" />
    <aside
      v-if="mobileOpen"
      class="fixed inset-y-0 left-0 z-50 w-[288px] overflow-hidden shadow-2xl lg:hidden"
      style="background: var(--card)"
    >
      <SidebarNav
        :sections="sections"
        :active-path="route.path"
        :collapsed="false"
        :user-name="userName"
        :role-name="roleName"
        :dark="dark"
        @toggle-theme="toggleTheme"
        @logout="handleLogout"
        @reset-demo="resetDemo"
      />
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b px-4 lg:px-6"
        style="background: var(--card); border-color: var(--line)"
      >
        <button class="btn-secondary px-2 py-1.5 lg:hidden" type="button" @click="mobileOpen = true">
          <NavIcon name="menu" size="h-4 w-4" />
          <span class="sr-only">{{ t('Buka menu') }}</span>
        </button>

        <div class="min-w-0">
          <p class="truncate text-[15px] font-bold" style="color: var(--ink)">
            {{ t(String(route.meta.title ?? 'Production Performance')) }}
          </p>
          <p class="truncate text-[11px]" style="color: var(--sub)">{{ t('DCS Injection · Andon & OEE') }}</p>
        </div>

        <div class="ml-auto flex items-center gap-2">
          <button class="btn-secondary px-2 py-1.5 lg:hidden" type="button" @click="toggleTheme">
            <NavIcon :name="dark ? 'sun' : 'moon'" size="h-4 w-4" />
          </button>
        </div>
      </header>

      <div
        v-if="serverOffline"
        class="flex flex-wrap items-center gap-x-3 gap-y-1 border-b px-4 py-2 text-xs"
        style="border-color: var(--warn); color: var(--warn); background: color-mix(in srgb, var(--warn) 12%, var(--card))"
        role="status"
      >
        <span class="font-semibold uppercase tracking-wide">{{ t('Mode demo') }}</span>
        <span>{{ t('Backend tidak dapat dijangkau — data disimpan di browser ini saja.') }}</span>
        <span class="ml-auto flex items-center gap-3">
          <button class="font-semibold underline underline-offset-2" type="button" @click="reconnect">{{ t('Coba lagi') }}</button>
          <button class="font-semibold underline underline-offset-2" type="button" @click="resetDemo">
            {{ t('Reset data demo') }}
          </button>
        </span>
      </div>

      <main class="min-w-0 flex-1 overflow-y-auto p-4 lg:p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
