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
          orange: '#FF613D',     // Electric orange (Primary action, active move)
          blue: '#405CFF',       // Electric blue (Player identity, secondary action)
          yellow: '#FFD84D',     // Citrus yellow (Achievements, special moments)
          lime: '#B8E66B',       // Fresh lime (Success, streaks)
          cream: '#FFF6E6',      // Warm cream (Main light background)
          ink: '#24232B',        // Deep ink (Text and dark surfaces)
          white: '#FFFFFF',      // Pure white (Tiles and cards)
        },
        bg: {
          deep: '#FFF6E6',       // Main background: Warm cream
          base: '#FFF6E6',       // Tabletop base
          raised: '#FFFFFF',     // Cards & panels: Pure white
          overlay: '#F7EFE1',    // Subtle elevated beige
          ink: '#24232B',        // Deep dark surfaces
          'ink-raised': '#312F3A',
        },
        accent: {
          primary: '#FF613D',    // Electric orange
          'primary-hover': '#E8522E',
          'primary-muted': 'rgba(255, 97, 61, 0.15)',
          blue: '#405CFF',       // Electric blue
          'blue-hover': '#324BD9',
          yellow: '#FFD84D',     // Citrus yellow
          lime: '#B8E66B',       // Fresh lime
          secondary: '#405CFF',  // Secondary: Electric blue
        },
        status: {
          success: '#B8E66B',
          'success-bg': 'rgba(184, 230, 107, 0.2)',
          warning: '#FFD84D',
          'warning-bg': 'rgba(255, 216, 77, 0.2)',
          danger: '#FF613D',
          'danger-bg': 'rgba(255, 97, 61, 0.15)',
          info: '#405CFF',
        },
        text: {
          primary: '#24232B',    // Deep ink on light bg
          secondary: '#5A5766',  // Medium slate ink
          tertiary: '#8E8A9C',   // Light muted ink
          disabled: '#BDB9C7',
          inverse: '#FFFFFF',    // White text on dark/orange surfaces
          white: '#FFFFFF',
          ink: '#24232B',
        },
        border: {
          default: '#EADDC9',    // Warm cream border
          subtle: '#F2E8DA',
          emphasis: '#24232B',   // Deep ink border
          accent: 'rgba(255, 97, 61, 0.4)',
          orange: '#FF613D',
          blue: '#405CFF',
        },
      },
      fontFamily: {
        display: ['Space Grotesk', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        tile: '0 6px 0 #E5D5C0, 0 8px 16px rgba(36, 35, 43, 0.06)',
        'tile-pressed': '0 1px 0 #E5D5C0',
        'tile-changed': '0 6px 0 #BF3716, 0 10px 20px rgba(255, 97, 61, 0.3)',
        card: '0 12px 32px rgba(36, 35, 43, 0.08), 0 2px 6px rgba(36, 35, 43, 0.04)',
        'card-ink': '0 16px 40px rgba(36, 35, 43, 0.25)',
        popup: '0 20px 48px rgba(36, 35, 43, 0.18)',
      },
    },
  },
  plugins: [],
} satisfies Config;
