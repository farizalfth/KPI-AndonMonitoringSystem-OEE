<script setup lang="ts">
import { computed } from 'vue';

type IconNode = { tag: string; attrs: Record<string, string | number> };

const p = (d: string): IconNode => ({ tag: 'path', attrs: { d } });
const c = (cx: number, cy: number, r: number): IconNode => ({ tag: 'circle', attrs: { cx, cy, r } });
const rect = (x: number, y: number, width: number, height: number, rx?: number): IconNode => ({
  tag: 'rect',
  attrs: rx === undefined ? { x, y, width, height } : { x, y, width, height, rx },
});

const MONITOR = [rect(2, 3, 20, 14, 2), p('M8 21h8'), p('M12 17v4')];
const CHART = [p('M3 3v18h18'), p('M7 16v-5'), p('M12 16V8'), p('M17 16v-9')];
const ACTIVITY = [
  p('M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2'),
];
const PLAY = [p('m6 3 14 9-14 9V3z')];
const CLIPBOARD = [
  rect(8, 2, 8, 4, 1),
  p('M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2'),
  p('M9 12h6'),
  p('M9 16h6'),
];
const USERS = [
  p('M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2'),
  c(9, 7, 4),
  p('M22 21v-2a4 4 0 0 0-3-3.87'),
  p('M16 3.13a4 4 0 0 1 0 7.75'),
];
const SHIELD = [
  p('M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z'),
  p('m9 12 2 2 4-4'),
];
const FACTORY = [
  p('M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z'),
  p('M17 18h1'),
  p('M12 18h1'),
  p('M7 18h1'),
];
const BOX = [
  p('m7.5 4.27 9 5.15'),
  p('M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z'),
  p('m3.3 7 8.7 5 8.7-5'),
  p('M12 22V12'),
];
const CLOCK = [c(12, 12, 10), p('M12 6v6l4 2')];
const BUG = [
  p('m8 2 1.88 1.88'),
  p('M14.12 3.88 16 2'),
  p('M9 7.13v-1a3 3 0 1 1 6 0v1'),
  p('M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6'),
  p('M12 20v-9'),
  p('M6.53 9C4.6 8.8 3 7.1 3 5'),
  p('M6 13H2'),
  p('M3 21c0-2.1 1.7-3.9 3.8-4'),
  p('M20.97 5c0 2.1-1.6 3.8-3.5 4'),
  p('M22 13h-4'),
  p('M17.2 17c2.1.1 3.8 1.9 3.8 4'),
];
const ALERT = [
  p('m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3'),
  p('M12 9v4'),
  p('M12 17h.01'),
];
const WRENCH = [
  p('M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z'),
];
const SETTINGS = [
  p('M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z'),
  c(12, 12, 3),
];
const COLLAPSE = [p('M3 19V5'), p('m13 6-6 6 6 6'), p('M7 12h14')];
const EXPAND = [p('M17 12H3'), p('m11 18 6-6-6-6'), p('M21 5v14')];
const MENU = [p('M4 6h16'), p('M4 12h16'), p('M4 18h16')];
const SUN = [
  c(12, 12, 4),
  p('M12 2v2'),
  p('M12 20v2'),
  p('M4.93 4.93l1.41 1.41'),
  p('M17.66 17.66l1.41 1.41'),
  p('M2 12h2'),
  p('M20 12h2'),
  p('M6.34 17.66l-1.41 1.41'),
  p('M19.07 4.93l-1.41 1.41'),
];
const MOON = [p('M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z')];
const LOGOUT = [
  p('M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4'),
  p('m16 17 5-5-5-5'),
  p('M21 12H9'),
];
const SEARCH = [c(11, 11, 8), p('m21 21-4.3-4.3')];
const PLUS = [p('M5 12h14'), p('M12 5v14')];

const ICONS: Record<string, IconNode[]> = {
  activity: ACTIVITY,
  alert: ALERT,
  box: BOX,
  chart: CHART,
  clipboard: CLIPBOARD,
  clock: CLOCK,
  collapse: COLLAPSE,
  dashboard: ACTIVITY,
  defect: BUG,
  expand: EXPAND,
  factory: FACTORY,
  logout: LOGOUT,
  machine: FACTORY,
  menu: MENU,
  monitor: MONITOR,
  moon: MOON,
  play: PLAY,
  plus: PLUS,
  search: SEARCH,
  settings: SETTINGS,
  shield: SHIELD,
  sun: SUN,
  users: USERS,
  warning: ALERT,
  wrench: WRENCH,
};

const props = withDefaults(defineProps<{ name: string; size?: string }>(), { size: 'h-5 w-5' });
const nodes = computed(() => ICONS[props.name] ?? MONITOR);
</script>

<template>
  <svg
    :class="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <component :is="node.tag" v-for="(node, index) in nodes" :key="index" v-bind="node.attrs" />
  </svg>
</template>
