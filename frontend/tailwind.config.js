/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        outsider: {
          black: '#0A0A0A',
          dark: '#111111',
          gray: '#1A1A1A',
          border: '#2A2A2A',
          muted: '#666666',
          light: '#AAAAAA',
          white: '#F5F5F5',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
