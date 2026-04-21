/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}', './public/**/*.html'],
  theme: {
    extend: {
      colors: {
        // Dark base layers
        base: '#0B0F1A',
        surface: '#111827',
        'surface-raised': '#1A2235',
        'surface-overlay': '#212D45',
        border: '#2A3550',
        'border-light': '#334163',
        // Coral / Salmon (primary warm accent)
        coral: '#FF7B7B',
        'coral-muted': '#E8696A',
        'coral-bg': '#3D2233',
        // Teal / Blue-green
        teal: '#4FD1C5',
        'teal-muted': '#38B2AC',
        'teal-bg': '#1A3038',
        // Soft blue (cards, highlights)
        blue: '#63B3ED',
        'blue-muted': '#4A9BD9',
        'blue-bg': '#1A2840',
        // Gold / Amber
        gold: '#F6C343',
        'gold-muted': '#D4A72C',
        'gold-bg': '#2D2A1A',
        // Green (success)
        green: '#68D391',
        'green-muted': '#4FBE79',
        'green-bg': '#1A2E24',
        // Purple
        purple: '#B794F4',
        'purple-bg': '#2A2040',
        // Text
        'text-primary': '#E8ECF4',
        'text-secondary': '#8896B3',
        'text-muted': '#5A6A8A',
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        soft: '0 2px 16px 0 rgba(0,0,0,0.25)',
        'soft-lg': '0 8px 32px 0 rgba(0,0,0,0.35)',
        'glow-coral': '0 0 20px rgba(255,123,123,0.15)',
        'glow-teal': '0 0 20px rgba(79,209,197,0.15)',
        'glow-blue': '0 0 20px rgba(99,179,237,0.15)',
        'glow-gold': '0 0 20px rgba(246,195,67,0.15)',
      },
      backgroundImage: {
        'gradient-header': 'linear-gradient(135deg, #1A2235 0%, #212D45 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'fade-in-up': 'fadeInUp 0.5s ease-out forwards',
        'slide-in': 'slideIn 0.4s ease-out forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideIn: {
          '0%': { opacity: '0', transform: 'translateX(-8px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};
