<script setup lang="ts">
import { reactive, ref } from 'vue';
import { RouterLink } from 'vue-router';

import { currentLocale, setLocale, t, type Locale } from '@/i18n';
import NavIcon from '@/components/ui/NavIcon.vue';
import type { NavigationItem, NavigationSection } from '@/types/navigation';

const props = defineProps<{
  sections: NavigationSection[];
  activePath: string;
  collapsed: boolean;
  userName: string;
  roleName: string;
  dark: boolean;
}>();

const emit = defineEmits<{
  (event: 'toggle-collapse'): void;
  (event: 'toggle-theme'): void;
  (event: 'logout'): void;
  (event: 'reset-demo'): void;
}>();

const expanded = reactive(new Set<string>(['Master Data']));
const legendOpen = ref(false);
const lang = currentLocale;

function toggleGroup(label: string): void {
  if (expanded.has(label)) expanded.delete(label);
  else expanded.add(label);
}

function isGroupActive(item: NavigationItem): boolean {
  return item.children?.some((child) => child.to === props.activePath) ?? false;
}

function rowTag(item: NavigationItem): string | typeof RouterLink {
  if (item.children) return 'button';
  if (item.disabled || !item.to) return 'span';
  return RouterLink;
}

function rowTo(item: NavigationItem): string | undefined {
  return !item.children && !item.disabled && item.to ? item.to : undefined;
}
</script>

<template>
  <div class="sidebar" :class="{ 'is-collapsed': collapsed }">
    <div class="brand">
      <div class="brand-mark">F</div>
      <div v-if="!collapsed" class="brand-copy">
        <p class="brand-name">Factory</p>
        <p class="brand-sub">Stechoq Suite</p>
      </div>
    </div>

    <nav class="nav" :aria-label="t('Main navigation')">
      <div v-for="section in sections" :key="section.label" class="nav-section">
        <p v-if="!collapsed" class="section-label">{{ t(section.label) }}</p>
        <ul class="nav-list">
          <li v-for="item in section.items" :key="item.label || item.to" class="nav-item">
            <component
              :is="rowTag(item)"
              class="nav-row"
              :class="{
                'is-active': activePath === item.to || isGroupActive(item),
                'is-disabled': item.disabled,
                'is-group': Boolean(item.children),
              }"
              :to="rowTo(item)"
              :type="item.children ? 'button' : undefined"
              :title="t(item.label)"
              @click="item.children ? toggleGroup(item.label) : undefined"
            >
              <NavIcon :name="item.icon" size="h-[18px] w-[18px]" />
              <span v-if="!collapsed" class="nav-text">{{ t(item.label) }}</span>
              <span
                v-if="!collapsed && item.badge"
                class="nav-badge"
                :class="`badge-${item.badgeTone ?? 'new'}`"
              >{{ t(item.badge) }}</span>
              <span
                v-if="!collapsed && item.children"
                class="nav-chevron"
                :class="{ 'is-open': expanded.has(item.label) }"
              >›</span>
            </component>

            <ul v-if="item.children && expanded.has(item.label) && !collapsed" class="subnav">
              <li v-for="child in item.children" :key="child.label || child.to">
                <component
                  :is="rowTag(child)"
                  class="nav-row nav-child"
                  :class="{ 'is-active': activePath === child.to, 'is-disabled': child.disabled }"
                  :to="rowTo(child)"
                  :type="child.children ? 'button' : undefined"
                  :title="t(child.label)"
                >
                  <NavIcon :name="child.icon" size="h-4 w-4" />
                  <span class="nav-text">{{ t(child.label) }}</span>
                  <span
                    v-if="child.badge"
                    class="nav-badge"
                    :class="`badge-${child.badgeTone ?? 'new'}`"
                  >{{ t(child.badge) }}</span>
                </component>
              </li>
            </ul>
          </li>
        </ul>
      </div>
    </nav>

    <div class="sidebar-footer">
      <div v-if="!collapsed" class="lang-row">
        <span>{{ t('Bahasa') }}</span>
        <div class="lang-switch">
          <button v-for="option in (['ID', 'EN'] as Locale[])" :key="option" type="button" :class="{ active: lang === option }" @click="setLocale(option)">
            {{ option }}
          </button>
        </div>
      </div>

      <div class="user-row">
        <div class="avatar">A</div>
        <div v-if="!collapsed" class="user-copy">
          <p class="user-name">{{ userName }}</p>
          <p class="user-role">{{ roleName }}</p>
        </div>
      </div>

      <div class="utility">
        <button class="utility-btn" type="button" :title="t(dark ? 'Mode terang' : 'Mode gelap')" @click="emit('toggle-theme')">
          <NavIcon :name="dark ? 'sun' : 'moon'" size="h-4 w-4" />
          <span v-if="!collapsed">{{ t(dark ? 'Mode terang' : 'Mode gelap') }}</span>
        </button>
        <button class="utility-btn" type="button" @click="emit('toggle-collapse')">
          <NavIcon :name="collapsed ? 'expand' : 'collapse'" size="h-4 w-4" />
          <span v-if="!collapsed">{{ t(collapsed ? 'Buka sidebar' : 'Ciutkan sidebar') }}</span>
        </button>
        <button v-if="!collapsed" class="utility-btn" type="button" @click="legendOpen = !legendOpen">
          <NavIcon name="alert" size="h-4 w-4" />
          <span>{{ t('Label Baru/Improve') }}</span>
        </button>
        <div v-if="!collapsed && legendOpen" class="legend">
          <span class="nav-badge badge-new">{{ t('Baru') }}</span>
          <span class="nav-badge badge-improve">{{ t('Improve') }}</span>
          <span class="nav-badge badge-count">1</span>
          <small>{{ t('Menandakan items baru, perbaikan, dan jumlah menunggu.') }}</small>
        </div>
        <button v-if="!collapsed" class="utility-btn" type="button" disabled :title="t('Segera hadir')">
          <NavIcon name="search" size="h-4 w-4" />
          <span>{{ t('Guide Book') }}</span>
          <span class="nav-badge badge-improve">{{ t('Improve') }}</span>
        </button>
        <button v-if="!collapsed" class="utility-btn" type="button" @click="emit('reset-demo')">
          <NavIcon name="settings" size="h-4 w-4" />
          <span>{{ t('Reset data demo') }}</span>
        </button>
        <button class="utility-btn" type="button" :title="t('Keluar')" @click="emit('logout')">
          <NavIcon name="logout" size="h-4 w-4" />
          <span v-if="!collapsed">{{ t('Keluar') }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sidebar {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  gap: 8px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 8px;
}

.brand-mark {
  display: flex;
  flex: 0 0 40px;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--accent);
  color: #fff;
  font-size: 18px;
  font-weight: 800;
}

.brand-name {
  margin: 0;
  color: var(--ink);
  font-size: 14px;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.brand-sub {
  margin: 0;
  color: var(--accent);
  font-size: 11px;
  font-weight: 700;
}

.nav {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0 4px 8px;
}

.nav-section + .nav-section {
  margin-top: 14px;
}

.section-label {
  margin: 0 0 4px;
  padding: 0 10px;
  color: var(--sub);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.nav-list,
.subnav {
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.subnav {
  margin-left: 18px;
  padding-left: 10px;
  border-left: 1px solid var(--line);
}

.nav-row {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--ink);
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  text-decoration: none;
  transition: background 0.15s ease, color 0.15s ease;
}

.nav-row:hover {
  background: var(--panel);
}

.nav-row.is-active {
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  color: var(--accent);
  font-weight: 700;
}

.nav-row.is-disabled {
  color: var(--sub);
  cursor: default;
  opacity: 0.75;
}

.nav-row.is-group {
  cursor: pointer;
}

.nav-text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.nav-child {
  padding-top: 6px;
  padding-bottom: 6px;
  font-size: 12px;
}

.nav-badge {
  flex: 0 0 auto;
  padding: 1px 6px;
  border-radius: 999px;
  font-size: 9px;
  font-weight: 800;
  line-height: 1.5;
  text-transform: uppercase;
}

.badge-new {
  color: var(--good);
  background: color-mix(in srgb, var(--good) 14%, transparent);
}

.badge-improve {
  color: var(--warn);
  background: color-mix(in srgb, var(--warn) 16%, transparent);
}

.badge-count {
  min-width: 18px;
  color: var(--card);
  background: var(--bad);
  text-align: center;
}

.nav-chevron {
  color: var(--sub);
  font-size: 18px;
  line-height: 1;
  transform: rotate(0deg);
  transition: transform 0.15s ease;
}

.nav-chevron.is-open {
  transform: rotate(90deg);
}

.sidebar-footer {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px 6px 4px;
  border-top: 1px solid var(--line);
}

.lang-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 6px;
  color: var(--sub);
  font-size: 11px;
  font-weight: 700;
}

.lang-switch {
  display: inline-flex;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--panel);
}

.lang-switch button {
  padding: 2px 8px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--sub);
  font-size: 10px;
  font-weight: 800;
}

.lang-switch button.active {
  background: var(--card);
  color: var(--accent);
  box-shadow: 0 1px 2px rgb(15 27 45 / 0.12);
}

.user-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px;
  border-radius: 8px;
  background: var(--panel);
}

.avatar {
  display: flex;
  flex: 0 0 32px;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--eff);
  color: #fff;
  font-size: 13px;
  font-weight: 800;
}

.user-name {
  margin: 0;
  color: var(--ink);
  font-size: 12px;
  font-weight: 700;
}

.user-role {
  margin: 0;
  color: var(--sub);
  font-size: 10px;
}

.utility {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.utility-btn {
  display: flex;
  width: 100%;
  align-items: center;
  gap: 8px;
  padding: 6px 8px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--ink);
  font-size: 11px;
  text-align: left;
}

.utility-btn:hover:not(:disabled) {
  background: var(--panel);
}

.utility-btn:disabled {
  color: var(--sub);
  cursor: default;
  opacity: 0.7;
}

.legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  padding: 6px 8px;
  border-radius: 8px;
  background: var(--panel);
}

.legend small {
  width: 100%;
  color: var(--sub);
  font-size: 9px;
}

.is-collapsed .brand {
  justify-content: center;
  padding: 12px 0;
}

.is-collapsed .nav-row {
  justify-content: center;
  padding: 10px 0;
}

.is-collapsed .sidebar-footer {
  align-items: center;
}

.is-collapsed .user-row,
.is-collapsed .utility-btn {
  justify-content: center;
  width: auto;
}
</style>
