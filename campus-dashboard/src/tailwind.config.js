/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./**/*.{html,js,jsx}" // Added to catch nested project directory layouts
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}