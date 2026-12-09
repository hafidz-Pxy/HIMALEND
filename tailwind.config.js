/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        brand: ['"Barlow Condensed"', 'sans-serif'],
      },
      colors: {
        hima: {
          bg: '#FAF9F5',
          sidebar: '#EEF1E8',
          sageCard: '#E4ECE0',
          sagePill: '#E3EAE0',
          sageHover: '#D7E2D3',
          forest: '#3D5A45',
          forestDark: '#2E4635',
          text: '#233026',
          muted: '#68736A',
          border: '#E5E8DF',
          amberBg: '#F4EBE1',
          amberText: '#8A6A4B',
          dangerBg: '#F7E6E4',
          dangerText: '#9E4740',
        },
      },
      boxShadow: {
        soft: '0 2px 10px rgba(35, 48, 38, 0.03)',
        card: '0 4px 20px rgba(35, 48, 38, 0.04)',
      },
    },
  },
  plugins: [],
};