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
          orange: '#FC4C02',     // Warm Sienna (Katch primary, matte NYT-style ink)
          blue: '#38BDF8',       // Slate Blue (Active selection, secondary semantic)
          yellow: '#FACC15',     // Warm Ochre (Warnings, achievements)
          lime: '#22C55E',       // Muted Pine/Sage (Success, streaks)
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
          primary: '#FC4C02',    // Warm Sienna
          'primary-hover': '#FF6320',
          'primary-muted': 'rgba(252, 76, 2, 0.18)',
          blue: '#38BDF8',       // Slate Blue
          'blue-hover': '#5D8CC6',
          yellow: '#FACC15',     // Warm Ochre
          lime: '#22C55E',       // Muted Pine
          secondary: '#38BDF8',
        },
        status: {
          success: '#22C55E',
          'success-bg': 'rgba(77, 139, 111, 0.18)',
          warning: '#FACC15',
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
          default: 'rgba(0, 0, 0, 0.1)',
          subtle: 'rgba(0, 0, 0, 0.06)',
          emphasis: '#111113',
          accent: 'rgba(252, 76, 2, 0.45)',
          orange: '#FC4C02',
          blue: '#38BDF8',
        },
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        tile: '0 1px 2px rgba(0, 0, 0, 0.05), 0 2px 6px rgba(0, 0, 0, 0.03)',
        'tile-pressed': '0 1px 2px rgba(0, 0, 0, 0.08)',
        'tile-changed': '0 2px 8px rgba(252, 76, 2, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.25)',
        card: '0 1px 2px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.03)',
        'card-ink': '0 8px 24px rgba(0, 0, 0, 0.25)',
        popup: '0 12px 32px rgba(0, 0, 0, 0.18)',
      },
    },
  },
  plugins: [],
} satisfies Config;
