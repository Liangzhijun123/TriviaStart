/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Bright, energetic game colors
        'game-primary': '#fbbf24', // Bright yellow
        'game-secondary': '#a855f7', // Bright purple  
        'game-accent': '#3b82f6', // Bright blue
        'game-success': '#10b981', // Bright green
        'game-warning': '#f59e0b', // Bright orange
        'game-error': '#ef4444', // Bright red
        'game-pink': '#ec4899', // Bright pink
        'game-cyan': '#06b6d4', // Bright cyan
        'game-lime': '#84cc16', // Bright lime
        'game-indigo': '#6366f1', // Bright indigo
      },
      fontFamily: {
        'game': ['Comic Neue', 'cursive'],
        'display': ['Fredoka One', 'cursive'],
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'pulse-slow': 'pulse 3s infinite',
        'spin-slow': 'spin 3s linear infinite',
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'bounce-in': 'bounce-in 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'slide-in-up': 'slide-in-up 0.5s ease-out',
        'fade-in': 'fade-in 0.5s ease-out',
        'wiggle': 'wiggle 1s ease-in-out infinite',
        'rainbow-glow': 'rainbow-glow 3s ease-in-out infinite',
        'sparkle': 'sparkle 2s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          'from': { boxShadow: '0 0 5px rgba(59, 130, 246, 0.5)' },
          'to': { boxShadow: '0 0 20px rgba(59, 130, 246, 0.8)' },
        },
        'bounce-in': {
          '0%': { transform: 'scale(0.3)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        'slide-in-up': {
          'from': { transform: 'translateY(100%)', opacity: '0' },
          'to': { transform: 'translateY(0)', opacity: '1' },
        },
        'fade-in': {
          'from': { opacity: '0' },
          'to': { opacity: '1' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-5deg) scale(1)' },
          '25%': { transform: 'rotate(5deg) scale(1.05)' },
          '50%': { transform: 'rotate(-3deg) scale(1.02)' },
          '75%': { transform: 'rotate(3deg) scale(1.05)' },
        },
        'rainbow-glow': {
          '0%': { boxShadow: '0 0 20px rgba(251, 191, 36, 0.8)' },
          '33%': { boxShadow: '0 0 20px rgba(168, 85, 247, 0.8)' },
          '66%': { boxShadow: '0 0 20px rgba(59, 130, 246, 0.8)' },
          '100%': { boxShadow: '0 0 20px rgba(251, 191, 36, 0.8)' },
        },
        sparkle: {
          '0%, 100%': { opacity: '0', transform: 'scale(0) rotate(0deg)' },
          '50%': { opacity: '1', transform: 'scale(1) rotate(180deg)' },
        },
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      borderWidth: {
        '3': '3px',
        '5': '5px',
        '6': '6px',
      },
      boxShadow: {
        'game': '0 10px 25px rgba(0, 0, 0, 0.1)',
        'game-lg': '0 20px 40px rgba(0, 0, 0, 0.15)',
        'inner-lg': 'inset 0 4px 8px rgba(0, 0, 0, 0.1)',
        'glow': '0 0 20px rgba(59, 130, 246, 0.5)',
        'glow-lg': '0 0 40px rgba(59, 130, 246, 0.6)',
      },
      backdropBlur: {
        'xs': '2px',
      },
      scale: {
        '102': '1.02',
        '103': '1.03',
      },
      zIndex: {
        '60': '60',
        '70': '70',
        '80': '80',
        '90': '90',
        '100': '100',
      },
      screens: {
        'xs': '475px',
        '3xl': '1600px',
      },
      aspectRatio: {
        '4/3': '4 / 3',
        '3/2': '3 / 2',
        '2/3': '2 / 3',
        '9/16': '9 / 16',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/aspect-ratio'),
    // Custom plugin for game-specific utilities
    function({ addUtilities }) {
      const newUtilities = {
        '.text-shadow-sm': {
          textShadow: '1px 1px 2px rgba(0, 0, 0, 0.1)',
        },
        '.text-shadow': {
          textShadow: '2px 2px 4px rgba(0, 0, 0, 0.1)',
        },
        '.text-shadow-lg': {
          textShadow: '3px 3px 6px rgba(0, 0, 0, 0.2)',
        },
        '.game-gradient': {
          background: 'linear-gradient(135deg, #fbbf24 0%, #a855f7 50%, #3b82f6 100%)',
        },
        '.winner-gradient': {
          background: 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 50%, #ec4899 100%)',
        },
        '.board-gradient': {
          background: 'linear-gradient(135deg, #fef3c7 0%, #e0e7ff 50%, #ddd6fe 100%)',
        },
        '.energetic-gradient': {
          background: 'linear-gradient(45deg, #fbbf24, #ec4899, #a855f7, #3b82f6, #10b981)',
          backgroundSize: '300% 300%',
          animation: 'gradient-shift 3s ease infinite',
        },
      }
      addUtilities(newUtilities)
    }
  ],
}