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
          orange: '#3B82F6',     // Warm Sienna (Katch primary, matte NYT-style ink)
          blue: '#38BDF8',       // Slate Blue (Active selection, secondary semantic)
          yellow: '#F59E0B',     // Warm Ochre (Warnings, achievements)
          lime: '#10B981',       // Muted Pine/Sage (Success, streaks)
          cream: '#F5F5F5',      // Crisp Off-White
          ink: '#111113',        // Matte Dark Charcoal
          white: '#FFFFFF',      // Pure white
        },
        bg: {
          deep: '#000000',       // Pure Black
          base: '#0A0A0A',       // Near-black base
          raised: '#111113',     // Matte Dark Card
          overlay: '#27272A',    // Elevated Neutral
          ink: '#111113',
          'ink-raised': '#27272A',
        },
        accent: {
          primary: '#3B82F6',    // Warm Sienna
          'primary-hover': '#60A5FA',
          'primary-muted': 'rgba(59, 130, 246, 0.18)',
          blue: '#38BDF8',       // Slate Blue
          'blue-hover': '#5D8CC6',
          yellow: '#F59E0B',     // Warm Ochre
          lime: '#10B981',       // Muted Pine
          secondary: '#38BDF8',
        },
        status: {
          success: '#10B981',
          'success-bg': 'rgba(77, 139, 111, 0.18)',
          warning: '#F59E0B',
          'warning-bg': 'rgba(201, 162, 63, 0.18)',
          danger: '#EF4444',
          'danger-bg': 'rgba(201, 74, 74, 0.18)',
          info: '#38BDF8',
        },
        text: {
          primary: '#111113',
          secondary: '#636366',
          tertiary: '#8E8E93',
          disabled: '#AEAEB2',
          inverse: '#FFFFFF',
          white: '#FFFFFF',
          ink: '#111113',
        },
        border: {
          default: 'rgba(255, 255, 255, 0.12)',
          subtle: 'rgba(255, 255, 255, 0.08)',
          emphasis: '#FFFFFF',
          accent: 'rgba(59, 130, 246, 0.45)',
          orange: '#3B82F6',
          blue: '#38BDF8',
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
        'tile-changed': '0 4px 14px rgba(59, 130, 246, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
        card: '0 8px 24px rgba(0, 0, 0, 0.28)',
        'card-ink': '0 12px 32px rgba(0, 0, 0, 0.45)',
        popup: '0 16px 40px rgba(0, 0, 0, 0.5)',
      },
    },
  },
  plugins: [],
} satisfies Config;
