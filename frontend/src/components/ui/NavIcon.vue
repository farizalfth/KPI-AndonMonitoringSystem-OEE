<script setup lang="ts">
import { computed } from 'vue';

/** Minimal inline icon set (heroicon-style outline paths, 24x24). */
const PATHS: Record<string, string> = {
  dashboard: 'M3 12h4l3 8 4-16 3 8h4',
  users: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
  shield: 'M12 4l8 4v5c0 4.5-3.2 8.3-8 9-4.8-.7-8-4.5-8-9V8l8-4z',
  machine: 'M4 20h16M6 20V9l6-4 6 4v11M10 20v-5h4v5',
  box: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4',
  clock: 'M12 8v4l3 2m6-2a9 9 0 11-18 0 9 9 0 0118 0z',
  defect: 'M12 9v4m0 4h.01M10.3 3.9L2 18a2 2 0 001.7 3h16.6a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
  warning: 'M12 9v2m0 4h.01M5.1 19h13.8a2 2 0 001.7-3L13.7 4a2 2 0 00-3.4 0L3.4 16a2 2 0 001.7 3z',
  settings:
    'M10.3 4.3L8.7 5.9 6.6 3.8 4 6.4l2.1 2.1-1.6 1.6a2 2 0 000 2.8l6.1 6.1a2 2 0 002.8 0l1.6-1.6 2.1 2.1 2.6-2.6-2.1-2.1 1.6-1.6a2 2 0 000-2.8L13.1 4.3a2 2 0 00-2.8 0z',
  clipboard: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4',
  play: 'M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.4-9.4a2 2 0 012.8 0l3.2 3.2a2 2 0 010 2.8L13 12l-4 1 1-4 5.6-3.6z',
  monitor: 'M9 19V6l12-3v13M9 19a3 3 0 11-6 0 3 3 0 016 0zm12-3a3 3 0 11-6 0 3 3 0 016 0z',
  chart: 'M4 19V9m5 10V5m5 14v-7m5 7V8',
  logout: 'M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1',
  plus: 'M12 5v14m-7-7h14',
  search: 'M21 21l-4.3-4.3M17 11a6 6 0 11-12 0 6 6 0 0112 0z',
  database: 'M4 6c0 1.7 3.6 3 8 3s8-1.3 8-3-3.6-3-8-3-8 1.3-8 3zm0 0v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  printer: 'M6 9V3h12v6M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v7H6z',
  calendar: 'M7 3v3m10-3v3M4 9h16M5 5h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z',
  scale: 'M12 3v18M7 21h10M5 8h14M7 8l-3 6h6L7 8zm10 0l-3 6h6l-3-6z',
  history: 'M3 12a9 9 0 109-9 9 9 0 00-6.4 2.6L3 8m0-5v5h5m4-1v5l3 2',
  flask: 'M9 3h6m-5 0v6L4.5 19a2 2 0 001.7 3h11.6a2 2 0 001.7-3L14 9V3M7.5 15h9',
  droplet: 'M12 3s6 6.7 6 11a6 6 0 11-12 0c0-4.3 6-11 6-11z',
  gauge: 'M12 14l4-4m-9 4a9 9 0 1118 0M5 18h14',
  boxes: 'M21 8l-9-5-9 5v8l9 5 9-5V8zm-9 5L3 8m18 0l-9 5m0 8v-8',
  cpu: 'M9 3v2m6-2v2M9 19v2m6-2v2M3 9h2m-2 6h2m14-6h2m-2 6h2M7 7h10v10H7z',
  check: 'M5 13l4 4L19 7',
  download: 'M12 3v12m0 0l-4-4m4 4l4-4M4 17v3a1 1 0 001 1h14a1 1 0 001-1v-3',
  building: 'M4 21V5a2 2 0 012-2h8a2 2 0 012 2v16M16 9h2a2 2 0 012 2v10M8 7h2m-2 4h2m-2 4h2m6-8h0m0 4h0',
  briefcase: 'M4 8h16v12H4zM9 8V5a2 2 0 012-2h2a2 2 0 012 2v3M4 13h16',
  network: 'M12 3v4m0 10v4M5 11a2 2 0 100 4 2 2 0 000-4zm14 0a2 2 0 100 4 2 2 0 000-4zm-7-4a2 2 0 100 4 2 2 0 000-4zm0 10a2 2 0 100 4 2 2 0 000-4zM7 13l3-2m4 0l3 2m-3 6l-3-2m3-6v4',
  factory: 'M3 21V10l6 4V10l6 4V6l6 3v12H3zM7 18h2m4 0h2m4 0h0',
  pin: 'M12 21s7-6.3 7-11a7 7 0 10-14 0c0 4.7 7 11 7 11zm0-9a2 2 0 100-4 2 2 0 000 4z',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM5 21a7 7 0 0114 0',
  sunmoon: 'M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4M15 12a3 3 0 11-6 0 3 3 0 016 0z',
  timer: 'M12 8v5l3 2m6-3a9 9 0 11-18 0 9 9 0 0118 0zM9 2h6',
  layers: 'M12 3l9 5-9 5-9-5 9-5zm9 9l-9 5-9-5m18 5l-9 5-9-5',
  alert: 'M12 9v4m0 4h.01M10.3 3.9L2 18a2 2 0 001.7 3h16.6a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z',
  bug: 'M8 6a4 4 0 118 0v2H8V6zM6 10h12v5a6 6 0 01-12 0v-5zM4 11h2m12 0h2M4 18l3-2m13 2l-3-2M9 22l2-3m4 3l-2-3',
  truck: 'M3 6h11v11H3zM14 9h4l3 4v4h-7V9zM7 19a2 2 0 100-4 2 2 0 000 4zm10 0a2 2 0 100-4 2 2 0 000 4z',
  handshake: 'M3 11l4-4 3 2 2-1 3 2 6-2-2 6-4 3H9l-4-3-2-3zM8 13l2 2m3-3l2 2',
  tag: 'M3 12l9-9h8v8l-9 9-8-8zm5-4h.01',
  beaker: 'M9 3h6m-5 0v5l-4 9a2 2 0 001.8 3h8.4a2 2 0 001.8-3l-4-9V3M7 14h10',
  route: 'M6 19a3 3 0 100-6 3 3 0 000 6zm12-8a3 3 0 100-6 3 3 0 000 6zM9 16h4a3 3 0 003-3V9',
  package: 'M12 2l8 4v12l-8 4-8-4V6l8-4zm0 20V12m0 0L4 6m8 6l8-6',
  zap: 'M13 2L4 14h7l-1 8 10-12h-7l1-8z',
  trend: 'M3 17l6-6 4 4 8-8m0 0h-5m5 0v5',
  target: 'M12 21a9 9 0 100-18 9 9 0 000 18zm0-4a5 5 0 100-10 5 5 0 000 10zm0-4a1 1 0 100-2 1 1 0 000 2z',
  book: 'M4 5a2 2 0 012-2h13v18H6a2 2 0 01-2-2V5zm2 13h13M9 7h6m-6 4h6',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6zm6-3v15m6-12v15',
  activity: 'M3 12h4l3-8 4 16 3-8h4',
};

const props = withDefaults(defineProps<{ name: string; size?: string }>(), { size: 'h-5 w-5' });

const path = computed(() => PATHS[props.name] ?? PATHS.dashboard);
</script>

<template>
  <svg
    :class="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    aria-hidden="true"
  >
    <path stroke-linecap="round" stroke-linejoin="round" :d="path" />
  </svg>
</template>