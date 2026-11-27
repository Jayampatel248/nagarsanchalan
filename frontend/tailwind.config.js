/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // NagarSanchalan Bespoke Civic Palette
        gov: {
          navy: '#122c4f',       // Primary municipal navy
          navyDark: '#0a192f',   // Dark charcoal navy for top strip & sidebar
          charcoal: '#1e293b',   // Operations telemetry dark slate
          saffron: '#e87722',    // Civic saffron accent / warning
          teal: '#0e6b5e',       // Civic emerald teal for verified actions
          crimson: '#b91c1c',    // Alert crimson for breakdowns / anomalies
          surface: '#f8fafc',    // Off-white civic surface background
          border: '#e2e8f0',     // Crisp structural border
          card: '#ffffff',       // Crisp white cards
          muted: '#64748b',      // Secondary text
          lightNavy: '#1a3a64',  // Light hover navy
        },
        brand: {
          50: '#F0F5FA',
          100: '#E1EBF5',
          200: '#C3D7EC',
          300: '#95BCE0',
          400: '#5F9CD0',
          500: '#122C4F', // NagarSanchalan Navy
          600: '#0E2442',
          700: '#0A1A30',
          800: '#071221',
          900: '#03080F',
        },
        civic: {
          green: '#0e6b5e',
          emerald: '#0e6b5e',
          amber: '#e87722',
          red: '#b91c1c',
          sky: '#122c4f',
          navy: '#0a192f',
        },
        sidebar: {
          bg: '#0a192f',
          hover: '#122c4f',
          active: '#1e293b',
          text: '#f8fafc',
          textMuted: '#94a3b8',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Noto Sans Gujarati', 'Noto Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'civic': '0 1px 3px 0 rgba(18, 44, 79, 0.08), 0 1px 2px -1px rgba(18, 44, 79, 0.08)',
        'civic-card': '0 2px 8px -2px rgba(10, 25, 47, 0.08), 0 1px 3px -1px rgba(10, 25, 47, 0.04)',
        'civic-lift': '0 6px 16px -4px rgba(18, 44, 79, 0.12), 0 2px 6px -2px rgba(18, 44, 79, 0.06)',
      },
      borderRadius: {
        'gov': '4px',
        'gov-md': '6px',
        'gov-lg': '8px',
      }
    },
  },
  plugins: [],
}
