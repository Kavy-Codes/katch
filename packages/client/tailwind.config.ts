import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#FF9F0A',     // Apple System Orange (Primary action, active move)
          blue: '#0A84FF',       // Apple System Blue (Selection, secondary semantic)
          yellow: '#FFD60A',     // Apple System Yellow (Warnings, achievements)
          lime: '#30D158',       // Apple System Green (Success, streaks)
          cream: '#F5F5F7',      // Apple Light Neutral
          ink: '#1C1C1E',        // Apple Dark Elevated Surface / Ink
          white: '#FFFFFF',      // Pure white
        },
        bg: {
          deep: '#000000',       // Pure Black
          base: '#0A0A0A',       // Near-black base
          raised: '#1C1C1E',     // Apple SystemGray6 dark
          overlay: '#2C2C2E',    // Apple SystemGray5 dark
          ink: '#1C1C1E',
          'ink-raised': '#2C2C2E',
        },
        accent: {
          primary: '#FF9F0A',    // Apple System Orange
          'primary-hover': '#FFB340',
          'primary-muted': 'rgba(255, 159, 10, 0.16)',
          blue: '#0A84FF',       // Apple System Blue
          'blue-hover': '#409CFF',
          yellow: '#FFD60A',     // Apple System Yellow
          lime: '#30D158',       // Apple System Green
          secondary: '#0A84FF',
        },
        status: {
          success: '#30D158',
          'success-bg': 'rgba(48, 209, 88, 0.16)',
          warning: '#FFD60A',
          'warning-bg': 'rgba(255, 214, 10, 0.16)',
          danger: '#FF453A',
          'danger-bg': 'rgba(255, 69, 58, 0.16)',
          info: '#0A84FF',
        },
        text: {
          primary: '#1C1C1E',
          secondary: '#636366',
          tertiary: '#8E8E93',
          disabled: '#AEAEB2',
          inverse: '#FFFFFF',
          white: '#FFFFFF',
          ink: '#1C1C1E',
        },
        border: {
          default: 'rgba(255, 255, 255, 0.12)',
          subtle: 'rgba(255, 255, 255, 0.08)',
          emphasis: '#FFFFFF',
          accent: 'rgba(255, 159, 10, 0.45)',
          orange: '#FF9F0A',
          blue: '#0A84FF',
        },
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        tile: '0 2px 8px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.6)',
        'tile-pressed': '0 1px 2px rgba(0, 0, 0, 0.12)',
        'tile-changed': '0 4px 14px rgba(255, 159, 10, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
        card: '0 8px 24px rgba(0, 0, 0, 0.28)',
        'card-ink': '0 12px 32px rgba(0, 0, 0, 0.45)',
        popup: '0 16px 40px rgba(0, 0, 0, 0.5)',
      },
    },
  },
  plugins: [],
} satisfies Config;
