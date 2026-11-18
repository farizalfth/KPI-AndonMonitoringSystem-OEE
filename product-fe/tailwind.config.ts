import type { Config } from 'tailwindcss';

/**
 * Reference palette (DCS Injection): cool grey canvas, white cards and a
 * single green accent. Status colours keep their existing Tailwind names so
 * the masterdata screens stay untouched.
 */
export default {
  content: ['./index.html', './src/**/*.{vue,ts}'],
  theme: {
    extend: {
      colors: {
        canvas: '#EEF2F7',
        panel: '#F4F7FB',
        ink: '#0F1B2D',
        sub: '#5A6B85',
        line: '#E3E9F1',
        brand: {
          50: '#EAF7EF',
          100: '#D6EFDF',
          200: '#ADDDBC',
          300: '#78C79A',
          400: '#45AE74',
          500: '#229A58',
          600: '#15803D',
          700: '#116734',
          800: '#0E522B',
          900: '#0B4224',
        },
        good: '#137333',
        bad: '#C00000',
        warn: '#975A16',
        eff: '#4472C4',
        loss: '#ED7D31',
        oee: '#7C5CD3',
        status: {
          running: '#16a34a',
          idle: '#64748b',
          down: '#dc2626',
          setup: '#d97706',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 8px 28px -20px rgb(15 27 45 / 0.35), 0 2px 6px -4px rgb(15 27 45 / 0.12)',
      },
      borderRadius: {
        card: '18px',
      },
    },
  },
  plugins: [],
} satisfies Config;
