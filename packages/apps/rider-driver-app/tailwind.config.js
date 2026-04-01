/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#001F3F', light: '#003366' },
        gold: { DEFAULT: '#FFC72C', dark: '#E6A800' },
      },
    },
  },
  plugins: [],
};
