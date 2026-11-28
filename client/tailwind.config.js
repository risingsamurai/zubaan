/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}', './ui/**/*.{js,ts,jsx,tsx}', './modules/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        graphite: '#1a1a2e',
        surface: '#16213e',
        borderLayer: '#0f3460',
        offWhite: '#e8e8e8',
        saffron: '#e94560',
        customGreen: '#2ecc71',
        customRed: '#e74c3c',
      },
      fontFamily: {
        sans: ['Inter', 'Noto Sans Devanagari', 'Noto Sans Kannada', 'sans-serif'],
      },
      spacing: {
        grid: '8px',
      },
    },
  },
  plugins: [],
};
