/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#262626',
          elevated: '#2d2d2d',
          overlay: '#1a1a1a',
        },
      },
    },
  },
  plugins: [],
};

