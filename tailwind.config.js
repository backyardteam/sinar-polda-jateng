/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        police: {
          deep: '#070D19', // Very dark slate for main background
          card: '#0F1A2F', // Rich dark blue-gray for dashboard cards
          cardHover: '#16253F',
          primary: '#1E40AF', // Police deep blue
          accent: '#00D8FF', // Cyber cyan for highlights
          gold: '#F5C518', // Polri gold/brass accent
          success: '#10B981',
          warning: '#F59E0B',
          danger: '#EF4444',
          border: '#1E293B' // Thin subtle border for UI
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow-cyan': '0 0 15px rgba(0, 216, 255, 0.15)',
        'glow-gold': '0 0 15px rgba(245, 197, 24, 0.15)',
        'glow-danger': '0 0 15px rgba(239, 68, 68, 0.25)',
      }
    },
  },
  plugins: [],
}
