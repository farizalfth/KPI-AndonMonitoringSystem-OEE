import type { ChartOptions, ChartType } from 'chart.js';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import { ref, watch } from 'vue';

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
);

export { Bar, Doughnut, Line } from 'vue-chartjs';

export type ChartMode = 'light' | 'dark';

export const chartMode = ref<ChartMode>('light');

const LIGHT_FALLBACK = {
  ink: '#0F1B2D',
  slate: '#5A6B85',
  card: '#FFFFFF',
  line: '#E3E9F1',
  accent: '#15803D',
  good: '#137333',
  warn: '#975A16',
  bad: '#C00000',
  eff: '#4472C4',
  loss: '#ED7D31',
  oee: '#7C5CD3',
  plan: '#AFC4E8',
} as const;

const DARK_FALLBACK = {
  ink: '#E8EEF7',
  slate: '#9BACC4',
  card: '#121C2B',
  line: '#26364E',
  accent: '#22B45A',
  good: '#4BD18A',
  warn: '#F0BD58',
  bad: '#FF7B72',
  eff: '#7AA5E8',
  loss: '#F0A06A',
  oee: '#A990E8',
  plan: '#3F5A86',
} as const;

function cssVar(name: string, fallback: string): string {
  if (typeof document === 'undefined') return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

export function setChartTheme(mode: ChartMode): void {
  chartMode.value = mode;
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.ui = mode;
  localStorage.setItem('andon:ui-theme', mode);
}

function withAlpha(color: string, alpha: number): string {
  const hex = color.replace('#', '');
  if (hex.length !== 6) return color;
  const red = Number.parseInt(hex.slice(0, 2), 16);
  const green = Number.parseInt(hex.slice(2, 4), 16);
  const blue = Number.parseInt(hex.slice(4, 6), 16);
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function chartColors() {
  const fallback = chartMode.value === 'dark' ? DARK_FALLBACK : LIGHT_FALLBACK;
  const accent = cssVar('--accent', fallback.accent);
  const oee = cssVar('--oee', fallback.oee);
  return {
    ink: cssVar('--ink', fallback.ink),
    slate: cssVar('--sub', fallback.slate),
    card: cssVar('--card', fallback.card),
    grid: cssVar('--line', fallback.line),
    accent,
    accentFill: withAlpha(accent, 0.12),
    good: cssVar('--good', fallback.good),
    warn: cssVar('--warn', fallback.warn),
    bad: cssVar('--bad', fallback.bad),
    eff: cssVar('--eff', fallback.eff),
    loss: cssVar('--loss', fallback.loss),
    oee,
    oeeFill: withAlpha(oee, 0.12),
    plan: cssVar('--plan', fallback.plan),
  };
}

function applyChartDefaults(): void {
  const colors = chartColors();
  ChartJS.defaults.font.family = 'Inter, Segoe UI, system-ui, sans-serif';
  ChartJS.defaults.color = colors.slate;
  ChartJS.defaults.borderColor = colors.grid;
  ChartJS.defaults.plugins.tooltip.backgroundColor = colors.ink;
  ChartJS.defaults.plugins.tooltip.titleColor = colors.card;
  ChartJS.defaults.plugins.tooltip.bodyColor = colors.card;
}

watch(chartMode, applyChartDefaults, { immediate: true });

export function chartBaseOptions<T extends ChartType>(): ChartOptions<T> {
  const colors = chartColors();
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: colors.ink,
        titleColor: colors.card,
        bodyColor: colors.card,
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: { grid: { display: false }, ticks: { font: { size: 10 } } },
      y: { grid: { color: colors.grid }, ticks: { font: { size: 10 } } },
    },
  } as ChartOptions<T>;
}
