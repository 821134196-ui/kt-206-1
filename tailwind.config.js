/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      fontFamily: {
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Noto Sans SC', 'sans-serif'],
      },
      colors: {
        git: {
          bg: '#0D1117',
          surface: '#161B22',
          border: '#30363D',
          text: '#C9D1D9',
          muted: '#8B949E',
          blue: '#58A6FF',
          green: '#3FB950',
          purple: '#D2A8FF',
          orange: '#F78166',
          cyan: '#79C0FF',
          gold: '#E3B341',
        },
      },
    },
  },
  plugins: [],
};
