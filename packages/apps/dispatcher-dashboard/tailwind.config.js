/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: '#001F3F', light: '#003366', dark: '#00142B' },
        gold: { DEFAULT: '#FFC72C', light: '#FFD966', dark: '#E6A800' },
        status: { success: '#10B981', warning: '#F59E0B', error: '#EF4444' },
      },
    },
  },
  plugins: [],
};
