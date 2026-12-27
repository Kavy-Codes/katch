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
          orange: '#C2532B',     // Warm Sienna (Katch primary, matte NYT-style ink)
          blue: '#4A7BB7',       // Slate Blue (Active selection, secondary semantic)
          yellow: '#C9A23F',     // Warm Ochre (Warnings, achievements)
          lime: '#4D8B6F',       // Muted Pine/Sage (Success, streaks)
          cream: '#F5F5F5',      // Crisp Off-White
          ink: '#1C1C1E',        // Matte Dark Charcoal
          white: '#FFFFFF',      // Pure white
        },
        bg: {
          deep: '#000000',       // Pure Black
          base: '#0A0A0A',       // Near-black base
          raised: '#1C1C1E',     // Matte Dark Card
          overlay: '#27272A',    // Elevated Neutral
          ink: '#1C1C1E',
          'ink-raised': '#27272A',
        },
        accent: {
          primary: '#C2532B',    // Warm Sienna
          'primary-hover': '#D46239',
          'primary-muted': 'rgba(194, 83, 43, 0.18)',
          blue: '#4A7BB7',       // Slate Blue
          'blue-hover': '#5D8CC6',
          yellow: '#C9A23F',     // Warm Ochre
          lime: '#4D8B6F',       // Muted Pine
          secondary: '#4A7BB7',
        },
        status: {
          success: '#4D8B6F',
          'success-bg': 'rgba(77, 139, 111, 0.18)',
          warning: '#C9A23F',
          'warning-bg': 'rgba(201, 162, 63, 0.18)',
          danger: '#C94A4A',
          'danger-bg': 'rgba(201, 74, 74, 0.18)',
          info: '#4A7BB7',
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
          accent: 'rgba(194, 83, 43, 0.45)',
          orange: '#C2532B',
          blue: '#4A7BB7',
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
        'tile-changed': '0 4px 14px rgba(194, 83, 43, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
        card: '0 8px 24px rgba(0, 0, 0, 0.28)',
        'card-ink': '0 12px 32px rgba(0, 0, 0, 0.45)',
        popup: '0 16px 40px rgba(0, 0, 0, 0.5)',
      },
    },
  },
  plugins: [],
} satisfies Config;
