/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Core brand
        brand:    { DEFAULT: '#FF4500', hover: '#E03D00', light: '#FF6534' },
        // Backgrounds
        bg:       { base: '#0D0D0D', card: '#141414', elevated: '#1A1A1A', border: '#2A2A2A' },
        // Text
        text:     { primary: '#E8E0D5', secondary: '#9E9589', muted: '#5C5550', link: '#FF6534' },
        // Upvote / downvote
        upvote:   '#FF4500',
        downvote: '#7193FF',
        // Status
        success:  '#46D160',
        warning:  '#FFD635',
        danger:   '#FF585B',
      },
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        mono:    ['IBM Plex Mono', 'monospace'],
        body:    ['Syne', 'sans-serif'],
      },
      borderRadius: {
        cs: '4px',
        'cs-lg': '8px',
      },
      boxShadow: {
        card: '0 1px 0 0 rgba(255,255,255,0.04)',
        glow: '0 0 20px rgba(255,69,0,0.15)',
      },
      animation: {
        'fade-in':     'fadeIn 0.15s ease-out',
        'slide-up':    'slideUp 0.2s ease-out',
        'pulse-brand': 'pulseBrand 1.5s ease-in-out infinite',
      },
      keyframes: {
        fadeIn:  { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: 'translateY(8px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
        pulseBrand: { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.5 } },
      },
    },
  },
  plugins: [],
}
