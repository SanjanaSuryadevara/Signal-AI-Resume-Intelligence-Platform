/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: 'rgb(var(--color-ink) / <alpha-value>)',
        inkLight: 'rgb(var(--color-inkLight) / <alpha-value>)',
        paper: 'rgb(var(--color-paper) / <alpha-value>)',
        steel: 'rgb(var(--color-steel) / <alpha-value>)',
        line: 'rgb(var(--color-line) / <alpha-value>)',
        amber: '#FFB020',
        teal: '#35C7A8',
        coral: '#FF6B4A',
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(0%)' },
          '100%': { transform: 'translateY(2100%)' },
        },
        blink: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.3 },
        },
      },
      animation: {
        scan: 'scan 2.6s ease-in-out infinite',
        blink: 'blink 1.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
