import { describe, expect, it } from 'vitest';

import {
  TODAY,
  advance,
  buildGantt,
  buildKpiRows,
  clockText,
  createState,
  dateLabel,
  durText,
  f1,
  f2,
  summarize,
  toMin,
} from '@/modules/analytics/performance/production-performance';

describe('production performance simulation', () => {
  it('formats the reference clock, date and running duration', () => {
    const state = createState();
    expect(clockText(toMin('16:14:29'))).toBe('16:14:29');
    expect(dateLabel(TODAY)).toBe('Selasa, 27 Oktober 2026');
    expect(durText(state.clock - state.since)).toBe('212:29');
    expect(state.status).toBe('RUNNING');
    expect(state.output).toEqual({ act: 198, plan: 200 });
  });

  it('advances the simulated clock ten times faster', () => {
    const state = createState();
    advance(state, 1);
    expect(clockText(state.clock)).toBe('16:14:39');
    advance(state, 20);
    expect(state.output.act).toBe(200);
  });

  it('reproduces the reference KPI summary and downtime', () => {
    const summary = summarize();
    expect(f1(summary.eff)).toBe('96.5');
    expect(f1(summary.ok)).toBe('99.8');
    expect(summary.plan).toBe(80);
    expect(f2(summary.actual)).toBe('84.13');
    expect(f1(summary.gap)).toBe('-4.1');
    expect(summary.stop).toBe(5);
    expect(buildKpiRows()).toHaveLength(5);
  });

  it('builds the planning geometry with shift markers', () => {
    const geometry = buildGantt(toMin('16:14:29'));
    expect(geometry.rows).toHaveLength(3);
    expect(geometry.grid).toHaveLength(17);
    expect(geometry.markers.map((marker) => marker.label)).toEqual(['Teiji', '2H', '4H']);
    expect(geometry.rows[2]?.label).toBe('Actual');
  });
});
