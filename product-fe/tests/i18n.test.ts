import { beforeEach, describe, expect, it } from 'vitest';

import { currentLocale, setLocale, t } from '@/i18n';

describe('i18n', () => {
  beforeEach(() => {
    setLocale('ID');
  });

  it('translates navigation and interface labels to English', () => {
    setLocale('EN');

    expect(t('Bahasa')).toBe('Language');
    expect(t('Monitor Sinyal DCS')).toBe('Monitor DCS Signal');
    expect(t('KPI per jam')).toBe('Hourly KPI');
  });

  it('keeps Indonesian labels by default', () => {
    expect(t('Bahasa')).toBe('Bahasa');
    expect(currentLocale.value).toBe('ID');
  });

  it('falls back to the source label when no translation exists', () => {
    setLocale('EN');

    expect(t('Production Performance')).toBe('Production Performance');
  });

  it('persists the selected locale', () => {
    setLocale('EN');
    expect(localStorage.getItem('andon:lang')).toBe('EN');

    setLocale('ID');
    expect(localStorage.getItem('andon:lang')).toBe('ID');
  });
});
