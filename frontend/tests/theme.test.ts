import { Chart } from 'chart.js';
import { nextTick } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';

import { chartColors, setChartTheme } from '@/components/charts/charts';

afterEach(() => {
  setChartTheme('light');
  localStorage.removeItem('andon:ui-theme');
});

describe('chart theme', () => {
  it('uses light text and grid colors in light mode', async () => {
    setChartTheme('light');
    await nextTick();

    expect(document.documentElement.dataset.ui).toBe('light');
    expect(Chart.defaults.color).toBe('#5A6B85');
    expect(Chart.defaults.borderColor).toBe('#E3E9F1');
    expect(chartColors().accentFill).toBe('rgba(21, 128, 61, 0.12)');
  });

  it('uses dark text and grid colors in dark mode', async () => {
    setChartTheme('dark');
    await nextTick();

    expect(document.documentElement.dataset.ui).toBe('dark');
    expect(localStorage.getItem('andon:ui-theme')).toBe('dark');
    expect(Chart.defaults.color).toBe('#9BACC4');
    expect(Chart.defaults.borderColor).toBe('#26364E');
    expect(chartColors().accentFill).toBe('rgba(34, 180, 90, 0.12)');
  });
});
