/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F0F6F4',
          100: '#D4E7E1',
          200: '#A9D1C4',
          300: '#78B2A0',
          400: '#52947F',
          500: '#3F7665',
          600: '#315D4F',
          700: '#26493E',
          800: '#1C352D',
          900: '#13251F',
          950: '#0B1713',
        },
        sand: {
          50: '#FBF9F6',
          100: '#F5F2EC',
          200: '#EAE6DD',
          300: '#DCD5C7',
          400: '#C7BCAB',
          500: '#AEA18E',
          600: '#8F826F',
          700: '#6E6353',
          800: '#4F473B',
          900: '#332E27',
          950: '#1C1915',
        }
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      }
    },
  },
  plugins: [],
}
