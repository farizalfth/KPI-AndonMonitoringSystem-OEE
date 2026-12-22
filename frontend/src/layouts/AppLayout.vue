<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

import NavIcon from '@/components/ui/NavIcon.vue';
import { resetLocalData } from '@/services/local-data';
import { serverOffline } from '@/services/resource';
import { useAuthStore } from '@/stores/auth';
import { activeNavigationId, navigation, routeMeta, visibleSections } from '@/types/navigation';

const auth = useAuthStore();
const route = useRoute();
const router = useRouter();

const collapsed = ref(false);
const mobileOpen = ref(false);
const now = ref(new Date());
const expanded = reactive<Record<string, boolean>>({ md: true, 'md-org': true, 'md-ppl': true, 'md-shift': true, 'md-prod': true, 'md-qc': true, 'md-log': true, 'md-parts': true, 'md-iot': true });
let timer: ReturnType<typeof setInterval> | undefined;

const sections = computed(() => visibleSections(navigation, auth.permissions));
const activeId = computed(() => activeNavigationId(route.path, route.query.nav));
const activeMeta = computed(() => (activeId.value ? routeMeta[activeId.value] : undefined));
const crumbs = computed(() => activeMeta.value?.crumb.map((crumb) => crumb.label) ?? [String(route.meta.title ?? 'Dashboard')]);
const clock = computed(() =>
  now.value.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
);
const dateLabel = computed(() =>
  now.value.toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }),
);

function toggle(key: string): void {
  expanded[key] = !expanded[key];
}

function isOn(id: string): boolean {
  return activeId.value === id || (activeMeta.value?.crumb.some((crumb) => crumb.id === id) ?? false);
}

function tagLabel(tag?: 'baru' | 'imp'): string {
  return tag === 'baru' ? 'Baru' : tag === 'imp' ? 'Improve' : '';
}

watch(
  activeMeta,
  (meta) => {
    for (const key of meta?.open ?? []) expanded[key] = true;
  },
  { immediate: true },
);

watch(
  () => route.fullPath,
  () => {
    mobileOpen.value = false;
  },
);

onMounted(() => {
  timer = setInterval(() => {
    now.value = new Date();
  }, 1000);
});
onBeforeUnmount(() => clearInterval(timer));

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
  <div class="app" :class="{ slim: collapsed }">
    <aside class="rail" :class="{ open: mobileOpen }">
      <div class="brand">
        <div class="logo-mark">A</div>
        <div class="t">
          <div class="n">DCS Injection</div>
          <div class="s">Andon &amp; OEE System</div>
        </div>
        <button
          class="iconbtn"
          type="button"
          :title="collapsed ? 'Expand sidebar' : 'Collapse sidebar'"
          @click="collapsed = !collapsed"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
            <path v-if="collapsed" stroke-linecap="round" stroke-linejoin="round" d="M9 6l6 6-6 6" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" d="M15 6l-6 6 6 6" />
          </svg>
        </button>
      </div>

      <div v-if="auth.user" class="userline">
        <div class="un">{{ auth.user.fullName }}</div>
        <div class="uo">{{ auth.user.roleName }}</div>
      </div>

      <div class="navwrap">
        <template v-for="(section, idx) in sections" :key="section.sec">
          <div class="navlbl" :class="{ sep: idx > 0 }">{{ section.label }}</div>
          <nav class="menu">
            <template v-for="entry in section.items" :key="'group' in entry ? entry.group : entry.id">
              <RouterLink
                v-if="'to' in entry"
                :to="entry.to"
                class="navitem"
                :class="{ on: isOn(entry.id) }"
                :title="entry.label"
              >
                <span class="ic"><NavIcon :name="entry.icon" size="h-4 w-4" /></span>
                <span class="lb">{{ entry.label }}</span>
                <span v-if="entry.tag" class="ntag" :class="entry.tag">{{ tagLabel(entry.tag) }}</span>
              </RouterLink>

              <template v-else>
                <button
                  class="navitem navgroup"
                  type="button"
                  :class="{ on: isOn(entry.group) }"
                  :title="entry.label"
                  @click="toggle(entry.group)"
                >
                  <span class="ic"><NavIcon :name="entry.icon" size="h-4 w-4" /></span>
                  <span class="lb">{{ entry.label }}</span>
                  <span v-if="entry.tag" class="ntag" :class="entry.tag">{{ tagLabel(entry.tag) }}</span>
                  <span class="chev" :class="{ open: expanded[entry.group] }">›</span>
                </button>

                <div v-if="expanded[entry.group] && !collapsed" class="sublist">
                  <template v-for="sub in entry.subs ?? []" :key="sub.sub">
                    <button
                      class="navsub"
                      type="button"
                      :class="{ on: isOn(sub.sub) }"
                      @click="toggle(sub.sub)"
                    >
                      <span class="sb-ic"><NavIcon :name="sub.icon" size="h-3.5 w-3.5" /></span>
                      <span class="lb">{{ sub.label }}</span>
                      <span class="chev" :class="{ open: expanded[sub.sub] }">›</span>
                    </button>
                    <div v-if="expanded[sub.sub]" class="leaflist">
                      <RouterLink
                        v-for="subLeaf in sub.leaves"
                        :key="subLeaf.id"
                        :to="subLeaf.to"
                        class="navleaf"
                        :class="{ on: isOn(subLeaf.id) }"
                      >
                        <span class="dot" />
                        <span class="lb">{{ subLeaf.label }}</span>
                        <span v-if="subLeaf.tag" class="ntag" :class="subLeaf.tag">{{ tagLabel(subLeaf.tag) }}</span>
                      </RouterLink>
                    </div>
                  </template>

                  <RouterLink
                    v-for="groupLeaf in entry.leaves ?? []"
                    :key="groupLeaf.id"
                    :to="groupLeaf.to"
                    class="navleaf"
                    :class="{ on: isOn(groupLeaf.id) }"
                  >
                    <span class="dot" />
                    <span class="lb">{{ groupLeaf.label }}</span>
                    <span v-if="groupLeaf.tag" class="ntag" :class="groupLeaf.tag">{{ tagLabel(groupLeaf.tag) }}</span>
                  </RouterLink>
                </div>
              </template>
            </template>
          </nav>
        </template>
      </div>

      <div class="clock">
        <div class="c">{{ clock }}</div>
        <div class="d">{{ dateLabel }}</div>
        <button class="logout-link" type="button" @click="handleLogout">
          <NavIcon name="logout" size="h-4 w-4" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>

    <div v-if="mobileOpen" class="backdrop" @click="mobileOpen = false" />

    <main class="main">
      <header class="topbar">
        <div class="topbar-left">
          <button class="iconbtn mobile-menu" type="button" @click="mobileOpen = !mobileOpen" aria-label="Open menu">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
              <path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
          <div>
            <div class="crumbs">
              <span v-for="(crumb, index) in crumbs" :key="crumb">
                <span v-if="index > 0" class="crumb-sep">/</span>
                {{ crumb }}
              </span>
            </div>
            <h1>{{ crumbs[crumbs.length - 1] }}</h1>
          </div>
        </div>
        <div class="ctrls">
          <div class="pill-live"><span class="dot" />Live</div>
          <div v-if="auth.user" class="user-pill">
            <span class="user-pill-name">{{ auth.user.fullName }}</span>
            <span class="user-pill-role">{{ auth.user.roleCode }}</span>
          </div>
          <button class="btn-secondary btn-sm" type="button" @click="handleLogout">
            <NavIcon name="logout" size="h-4 w-4" />
            <span class="hide-sm">Sign out</span>
          </button>
        </div>
      </header>

      <div v-if="serverOffline" class="demo-banner" role="status">
        <span class="demo-tag">Demo mode</span>
        <span>Backend unreachable — records live in this browser only (localStorage).</span>
        <span class="demo-actions">
          <button class="demo-link" type="button" @click="reconnect">Retry connection</button>
          <button class="demo-link" type="button" @click="resetDemo">Reset demo data</button>
        </span>
      </div>

      <div class="content">
        <RouterView />
      </div>
    </main>
  </div>
</template>

<style scoped>
.app { display: flex; min-height: 100vh; background: var(--bg); }
.rail {
  width: 268px; flex: 0 0 268px; background: var(--card); border-right: 1px solid var(--line);
  padding: 16px 12px 18px max(16px, env(safe-area-inset-left, 0px));
  display: flex; flex-direction: column; gap: 12px;
  position: sticky; top: 0; height: 100vh; overflow-y: auto;
}
.brand { display: flex; align-items: center; gap: 10px; }
.logo-mark {
  width: 34px; height: 34px; border-radius: 10px; background: var(--accent); color: #fff;
  display: grid; place-items: center; font-weight: 800; font-size: 16px; flex-shrink: 0;
}
.brand .t { flex: 1; min-width: 0; }
.brand .n { font-size: 14.5px; font-weight: 800; letter-spacing: -.3px; line-height: 1.15; color: var(--ink); }
.brand .s { font-size: 11.5px; color: var(--sub); font-weight: 600; }
.iconbtn {
  width: 34px; height: 34px; flex-shrink: 0; border: 1px solid var(--line); background: var(--card);
  border-radius: 10px; display: grid; place-items: center; color: var(--sub); cursor: pointer;
}
.iconbtn:hover { border-color: var(--accent); color: var(--accent); }
.iconbtn svg { width: 16px; height: 16px; }
.userline { display:flex; flex-direction:column; gap:1px; padding-bottom:8px; margin-bottom:2px; border-bottom:1px dashed var(--line); }
.userline .un { font-size:12.5px; font-weight:800; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; color:var(--ink); }
.userline .uo { font-size:11px; color:var(--sub); font-weight:600; }
.navwrap { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.navlbl { font-size: 10.5px; font-weight: 800; color: var(--sub); letter-spacing: 1px; text-transform: uppercase; padding: 2px 8px 0; }
.navlbl.sep { border-top: 1px solid var(--line); padding-top: 12px; margin-top: 2px; }
.menu { display: flex; flex-direction: column; gap: 2px; }
.navitem {
  display: flex; align-items: center; gap: 10px; width: 100%; border: none; background: transparent;
  text-align: left; border-radius: 10px; padding: 8px 10px; font-size: 13.5px; font-weight: 600;
  color: var(--ink); text-decoration: none; cursor: pointer;
}
.navitem .ic {
  width: 28px; height: 28px; border-radius: 8px; flex-shrink: 0; display: grid; place-items: center;
  background: var(--panel); color: var(--sub);
}
.navitem .lb, .navsub .lb, .navleaf .lb { flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.navitem:hover { background: var(--panel); }
.navitem.on { background: var(--accent-soft); color: var(--accent-ink); font-weight: 700; }
.navitem.on .ic { background: var(--accent); color: #fff; }
.ntag { font-size: 9.5px; font-weight: 800; padding: 2px 5px; border-radius: 999px; flex-shrink: 0; }
.ntag.baru { background: #dcfce7; color: #15803d; }
.ntag.imp { background: #dbeafe; color: #1d4ed8; }
.chev { font-size: 16px; line-height: 1; color: var(--faint); transition: transform .15s ease; }
.chev.open { transform: rotate(90deg); }
.sublist { padding: 2px 0 4px 18px; display: flex; flex-direction: column; gap: 2px; border-left: 1px solid var(--line); margin-left: 23px; }
.navsub {
  display: flex; align-items: center; gap: 8px; border: 0; background: transparent; color: var(--sub);
  border-radius: 8px; padding: 6px 8px; font-size: 12.5px; font-weight: 700; text-align: left; cursor: pointer;
}
.navsub:hover { background: var(--panel); color: var(--ink); }
.navsub.on { color: var(--accent-ink); }
.sb-ic { display: grid; place-items: center; color: var(--sub); }
.leaflist { padding-left: 14px; display: flex; flex-direction: column; gap: 1px; }
.navleaf {
  display: flex; align-items: center; gap: 8px; padding: 6px 8px; border-radius: 8px; text-decoration: none;
  font-size: 12.5px; font-weight: 600; color: var(--sub);
}
.navleaf .dot { width: 5px; height: 5px; border-radius: 50%; background: #cbd5e1; flex-shrink: 0; }
.navleaf:hover { background: var(--panel); color: var(--ink); }
.navleaf.on { background: var(--accent-soft); color: var(--accent-ink); font-weight: 700; }
.navleaf.on .dot { background: var(--accent); }
.clock { margin-top: auto; border-top: 1px solid var(--line); padding: 12px 6px 0; display: flex; flex-direction: column; gap: 3px; }
.clock .c { font-size: 26px; font-weight: 800; letter-spacing: -.7px; font-variant-numeric: tabular-nums; color: var(--ink); }
.clock .d { font-size: 11.5px; color: var(--sub); font-weight: 600; }
.logout-link { margin-top: 10px; display:inline-flex; align-items:center; gap:8px; border:0; background:transparent; color:var(--sub); font-size:12.5px; font-weight:700; padding:4px 0; cursor:pointer; }
.logout-link:hover { color: var(--bad); }

.app.slim .rail { width: 72px; flex-basis: 72px; }
.app.slim .brand .t, .app.slim .navlbl, .app.slim .navitem .lb, .app.slim .navitem .ntag,
.app.slim .navitem .chev, .app.slim .sublist, .app.slim .clock .d, .app.slim .userline,
.app.slim .logout-link span { display: none; }
.app.slim .brand { flex-direction: column; }
.app.slim .navitem { justify-content: center; padding: 8px; }
.app.slim .clock .c { font-size: 13px; letter-spacing: 0; }
.app.slim .logout-link { justify-content: center; }

.main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.topbar {
  display: flex; align-items: center; justify-content: space-between; gap: 12px 16px; flex-wrap: wrap;
  background: var(--card); border-bottom: 1px solid var(--line); padding: 14px 20px;
}
.topbar-left { display:flex; align-items:center; gap:12px; min-width:0; }
.topbar h1 { margin: 0; font-size: 20.5px; font-weight: 800; letter-spacing: -.5px; color: var(--ink); }
.crumbs { font-size: 11.5px; color: var(--sub); font-weight: 600; margin-bottom: 2px; }
.crumb-sep { color: #cbd5e1; padding: 0 5px; }
.ctrls { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.pill-live { display:inline-flex; align-items:center; gap:8px; padding:7px 12px; border-radius:999px; background: var(--good-soft); color: var(--good); font-size:12px; font-weight:700; }
.pill-live .dot { width:8px; height:8px; border-radius:50%; background:#16a34a; box-shadow:0 0 0 4px rgba(22,163,74,.12); }
.user-pill { display:flex; align-items:center; gap:8px; padding:6px 10px; border:1px solid var(--line); border-radius:10px; background:var(--panel); }
.user-pill-name { font-size:13px; font-weight:700; color:var(--ink); }
.user-pill-role { font-size:10px; font-weight:800; padding:2px 6px; border-radius:999px; background:var(--accent-soft); color:var(--accent-ink); }
.btn-sm { padding: 7px 12px; font-size: 12.5px; }
.mobile-menu { display: none; }
.content { padding: 20px; flex: 1; min-width: 0; }
.demo-banner {
  display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px;
  border-bottom: 1px solid #fcd34d; background: #fffbeb; padding: 10px 20px; font-size: 12px; color: #92400e;
}
.demo-tag { font-weight: 800; text-transform: uppercase; letter-spacing: .4px; }
.demo-actions { margin-left: auto; display:flex; gap:12px; }
.demo-link { border:0; background:transparent; color:#92400e; font-weight:700; text-decoration:underline; cursor:pointer; padding:0; }
.backdrop { position: fixed; inset: 0; z-index: 40; background: rgba(15,23,42,.45); }

@media (max-width: 1023px) {
  .rail { position: fixed; top:0; left:0; bottom:0; z-index: 50; transform: translateX(-105%); transition: transform .2s ease; height: auto; }
  .rail.open { transform: translateX(0); }
  .mobile-menu { display: grid; }
  .content { padding: 16px; }
  .hide-sm { display: none; }
  .user-pill { display: none; }
}
</style>
