/** @type {import('tailwindcss').Config} */
import muiColors from './src/mui/colors';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        ...muiColors,
      },
    },
  },
  plugins: [],
};
