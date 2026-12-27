/** @type {import('tailwindcss').Config} */
const green = {
  50: '#f0f7f2', 100: '#dcede2', 200: '#b9dbc6', 300: '#8cc2a2', 400: '#55a077',
  500: '#2f8257', 600: '#1f6b45', 700: '#185738', 800: '#14452d', 900: '#0f3322', 950: '#0a2417',
};
const amber = {
  50: '#fffaeb', 100: '#fef0c7', 200: '#fedf89', 300: '#fec84b', 400: '#fdb022',
  500: '#f79009', 600: '#c2790a', 700: '#a15c07', 800: '#854a0e', 900: '#713b12', 950: '#431f06',
};
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: green,
        cream: { 50: '#fdfbf6', 100: '#faf6ee', 200: '#f3ecdd' },
        // SmartClip palette: existing pages keep their class names and pick up the new look
        indigo: green,
        blue: green,
        violet: green,
        purple: amber,
        fuchsia: amber,
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Playfair Display"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
