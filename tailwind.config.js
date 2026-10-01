/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'theme-1': 'var(--color-theme-1, #1C3FAA)',
        'theme-2': 'var(--color-theme-2, #172E7C)',
        'theme-3': '#1a3175',
        'theme-6': '#D32929',
        'theme-7': '#a82626',
        'theme-9': '#24A184',
        'theme-10': '#1a7e68',
        'theme-11': '#d97706',
        'theme-12': '#059669',
        'theme-13': '#6c869a',
        'theme-14': '#FFECD9',
        'theme-17': '#DCF0FF',
        'theme-18': '#D9F5E8',
        'theme-24': '#273572',
        'theme-25': '#1e2d60',
        'theme-28': '#3d559f',
        'theme-29': '#354d91',
        'theme-31': '#e8eeff',
        'theme-32': '#2449af',
        'theme-33': '#1d3e9b',
        'theme-36': '#ebf0ff',
        'theme-37': '#dce5ff',
        'theme-38': '#1C3FAA',
        'theme-40': '#274ab5',
        'theme-41': '#8da9e7',
      },
      fontFamily: {
        'roboto': ['Roboto']
      },
      screens: {
        'xxl': '1600px',
      },
    },
  },
  plugins: [],
}
