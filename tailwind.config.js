/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  darkMode: 'class', // ДОЛЖНО БЫТЬ 'class'
  theme: {
    extend: {},
  },
  plugins: [],
}