import type { Config } from 'tailwindcss';

/**
 * Palette matched to the DCS Injection dashboard (injectionsugity.pages.dev).
 */
export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#16a34a',
          600: '#15803D',
          700: '#137333',
          800: '#166534',
          900: '#14532d',
        },
        ink: '#0F1B2D',
        sub: '#5A6B85',
        line: '#E3E9F1',
        panel: '#F4F7FB',
        ground: '#EEF2F7',
        status: {
          running: '#16a34a',
          idle: '#64748b',
          down: '#dc2626',
          setup: '#d97706',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(15,27,45,.05)',
        panel: '0 1px 3px rgba(15,27,45,.05)',
      },
    },
  },
  plugins: [],
} satisfies Config;