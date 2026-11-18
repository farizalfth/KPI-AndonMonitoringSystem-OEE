<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import { setChartTheme } from '@/components/charts/charts';
import NavIcon from '@/components/ui/NavIcon.vue';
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
      class="sticky top-0 hidden h-screen shrink-0 flex-col overflow-hidden rounded-r-card border-r p-2 transition-all lg:flex"
      :class="collapsed ? 'w-[76px]' : 'w-[268px]'"
      style="background: var(--card); border-color: var(--line)"
    >
      <div class="flex items-center gap-3 px-2 py-3">
        <div
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold text-white"
          style="background: var(--accent)"
        >
          S
        </div>
        <div v-if="!collapsed" class="min-w-0">
          <p class="truncate text-sm font-extrabold tracking-tight" style="color: var(--ink)">SUGITY CREATIVES</p>
          <p class="truncate text-xs font-semibold" style="color: var(--accent)">DCS Injection</p>
        </div>
      </div>

      <nav class="flex-1 space-y-4 overflow-y-auto px-1 py-2" aria-label="Main navigation">
        <div v-for="section in sections" :key="section.label">
          <p
            v-if="!collapsed"
            class="px-3 pb-1 text-[10px] font-bold uppercase tracking-[0.14em]"
            style="color: var(--sub)"
          >
            {{ section.label }}
          </p>
          <ul class="space-y-0.5">
            <li v-for="item in section.items" :key="item.to">
              <RouterLink
                :to="item.to"
                class="group flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors"
                :class="route.path === item.to ? 'shadow-sm' : ''"
                :style="
                  route.path === item.to
                    ? { background: 'color-mix(in srgb, var(--accent) 12%, transparent)', color: 'var(--accent)' }
                    : { color: 'var(--ink)' }
                "
                :title="item.label"
              >
                <NavIcon :name="item.icon" size="h-[18px] w-[18px]" />
                <span v-if="!collapsed" class="truncate">{{ item.label }}</span>
                <span
                  v-if="!collapsed && item.planned"
                  class="ml-auto rounded px-1.5 py-0.5 text-[9px] font-bold uppercase"
                  style="background: var(--panel); color: var(--sub)"
                >
                  planned
                </span>
              </RouterLink>
            </li>
          </ul>
        </div>
      </nav>

      <div class="space-y-1 border-t pt-2" style="border-color: var(--line)">
        <button class="btn-secondary w-full justify-start" type="button" @click="toggleTheme">
          <NavIcon :name="dark ? 'sun' : 'moon'" size="h-4 w-4" />
          <span v-if="!collapsed">{{ dark ? 'Mode terang' : 'Mode gelap' }}</span>
        </button>
        <button class="btn-secondary w-full justify-start" type="button" @click="collapsed = !collapsed">
          <NavIcon :name="collapsed ? 'expand' : 'collapse'" size="h-5 w-5" />
          <span v-if="!collapsed">{{ collapsed ? 'Buka sidebar' : 'Ciutkan sidebar' }}</span>
        </button>
      </div>
    </aside>

    <div v-if="mobileOpen" class="fixed inset-0 z-40 bg-slate-900/40 lg:hidden" @click="mobileOpen = false" />
    <aside
      v-if="mobileOpen"
      class="fixed inset-y-0 left-0 z-50 w-[268px] overflow-y-auto p-3 shadow-2xl lg:hidden"
      style="background: var(--card)"
    >
      <div class="flex items-center gap-3 px-2 py-3">
        <div
          class="flex h-10 w-10 items-center justify-center rounded-xl text-lg font-extrabold text-white"
          style="background: var(--accent)"
        >
          S
        </div>
        <div>
          <p class="text-sm font-extrabold" style="color: var(--ink)">SUGITY CREATIVES</p>
          <p class="text-xs font-semibold" style="color: var(--accent)">DCS Injection</p>
        </div>
      </div>
      <div v-for="section in sections" :key="section.label" class="mb-4">
        <p class="px-3 pb-1 text-[10px] font-bold uppercase tracking-widest" style="color: var(--sub)">
          {{ section.label }}
        </p>
        <RouterLink
          v-for="item in section.items"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm"
          :style="{ color: 'var(--ink)' }"
        >
          <NavIcon :name="item.icon" size="h-[18px] w-[18px]" />
          {{ item.label }}
        </RouterLink>
      </div>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header
        class="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b px-4 lg:px-6"
        style="background: var(--card); border-color: var(--line)"
      >
        <button class="btn-secondary px-2 py-1.5 lg:hidden" type="button" @click="mobileOpen = true">
          <NavIcon name="menu" size="h-4 w-4" />
          <span class="sr-only">Buka menu</span>
        </button>

        <div class="min-w-0">
          <p class="truncate text-[15px] font-bold" style="color: var(--ink)">
            {{ route.meta.title ?? 'Production Performance' }}
          </p>
          <p class="truncate text-[11px]" style="color: var(--sub)">DCS Injection · Andon &amp; OEE</p>
        </div>

        <div class="ml-auto flex items-center gap-2">
          <button class="btn-secondary px-2 py-1.5 lg:hidden" type="button" @click="toggleTheme">
            <NavIcon :name="dark ? 'sun' : 'moon'" size="h-4 w-4" />
          </button>
          <div v-if="auth.user" class="hidden text-right sm:block">
            <p class="text-xs font-semibold leading-tight" style="color: var(--ink)">{{ auth.user.fullName }}</p>
            <p class="text-[11px] leading-tight" style="color: var(--sub)">{{ auth.user.roleName }}</p>
          </div>
          <button class="btn-secondary px-2 py-1.5" type="button" title="Sign out" @click="handleLogout">
            <NavIcon name="logout" size="h-4 w-4" />
            <span class="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </header>

      <div
        v-if="serverOffline"
        class="flex flex-wrap items-center gap-x-3 gap-y-1 border-b px-4 py-2 text-xs"
        style="border-color: var(--warn); color: var(--warn); background: color-mix(in srgb, var(--warn) 12%, var(--card))"
        role="status"
      >
        <span class="font-semibold uppercase tracking-wide">Mode demo</span>
        <span>Backend tidak dapat dijangkau — data disimpan di browser ini saja.</span>
        <span class="ml-auto flex items-center gap-3">
          <button class="font-semibold underline underline-offset-2" type="button" @click="reconnect">Coba lagi</button>
          <button class="font-semibold underline underline-offset-2" type="button" @click="resetDemo">
            Reset data demo
          </button>
        </span>
      </div>

      <main class="min-w-0 flex-1 overflow-y-auto p-4 lg:p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
