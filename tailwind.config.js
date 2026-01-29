/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{html,js,ts,jsx,tsx}",
    "./public/**/*.{html,js,ts,jsx,tsx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Fredoka"', '"Nunito"', 'sans-serif'],
        display: ['"Fredoka"', 'sans-serif'],
        body: ['"Nunito"', 'sans-serif'],
      },
      colors: {
        // Cute indigo palette
        primary: {
          50: '#EEF2FF',
          100: '#E0E7FF',
          200: '#C7D2FE',
          300: '#A5B4FC',
          400: '#818CF8',
          500: '#4F46E5',
          600: '#4338CA',
          DEFAULT: '#4F46E5',
        },
        secondary: {
          DEFAULT: '#818CF8',
        },
        // Energetic orange accent
        accent: {
          50: '#FFF7ED',
          100: '#FFEDD5',
          200: '#FED7AA',
          300: '#FDBA74',
          400: '#FB923C',
          500: '#F97316',
          600: '#EA580C',
          DEFAULT: '#F97316',
        },
        background: '#EEF2FF',
        'text-primary': '#1E1B4B',
        'text-muted': '#6B7280',
        // Cute pastel colors for overlay types
        'overlay-warm': '#FFB385',
        'overlay-gray': '#9CA3AF',
        'overlay-sepia': '#E5C4A8',
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(79, 70, 229, 0.12)',
        'glass-lg': '0 12px 48px rgba(79, 70, 229, 0.15)',
        'glow': '0 0 20px rgba(79, 70, 229, 0.3)',
        'glow-accent': '0 0 20px rgba(249, 115, 22, 0.3)',
        'sm': '0 1px 2px rgba(0,0,0,0.05)',
        'md': '0 4px 6px rgba(0,0,0,0.1)',
        'lg': '0 10px 15px rgba(0,0,0,0.1)',
        'xl': '0 20px 25px rgba(0,0,0,0.15)',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.25rem',
        '3xl': '1.5rem',
      },
      transitionDuration: {
        '200': '200ms',
        '300': '300ms',
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'wiggle': 'wiggle 0.5s ease-in-out',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
      },
    },
  },
  plugins: [],
}
