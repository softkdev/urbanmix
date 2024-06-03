/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/** @type {import('tailwindcss').Config} */

import muiColors from './src/mui/colors';

const spacing = Array.from({ length: 51 }, (_, i) => i).reduce(
  (prev, current) => {
    // eslint-disable-next-line
    prev[current] = `${current}px`;
    return prev;
  },
  {}
);

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  margin: (theme, { negative }) => ({
    ...theme('spacing'),
    ...negative(theme('spacing')),
  }),
  padding: (theme) => theme('spacing'),
  space: (theme, { negative }) => ({
    ...theme('spacing'),
    ...negative(theme('spacing')),
  }),
  minHeight: (theme) => ({
    ...theme('spacing'),
  }),
  height: (theme) => theme('spacing'),
  maxHeight: (theme, { negative }) => ({
    ...theme('spacing'),
    ...negative(theme('spacing')),
  }),
  minWidth: (theme) => ({
    ...theme('spacing'),
    ...theme('maxWidth'),
  }),
  width: (theme) => theme('spacing'),
  maxWidth: (theme, { breakpoints }) => ({
    ...theme('spacing'),
    ...breakpoints(theme('screens')),
  }),
  gap: (theme) => theme('spacing'),
  inset: (theme, { negative }) => ({
    ...theme('width'),
    ...negative(theme('width')),
  }),
  theme: {
    extend: {
      keyframes: {
        highlightNew: {
          from: { backgroundColor: '#b6bee3' },
          to: { backgroundColor: 'inherit' },
        },
      },
      animation: {
        highlightNew: 'highlightNew 1s ease-out',
      },
      colors: {
        ...muiColors,
        charade: '#22212C',
        tuna: '#38384A',
        blue: {
          500: '#469CEB',
        },
        emerald: {
          200: '#8ED3CC',
        },
        violet: {
          300: '#C7A3F3',
        },
        gray: {
          950: '#0A0E15',
        },
        teal: {
          300: '#39FFED',
        },
        purple: {
          400: '#B67BFF',
        },
        pink: {
          600: '#CD3185',
          500: '#EB29A4',
        },
        stone: {
          200: '#E6E3E3',
          400: '#86C171',
        },
        zinc: {
          100: '#F4F4F5',
          900: '#12161C',
        },
        neutral: {
          900: '#21212C',
          50: '#FAFAFA',
        },
        orange: {
          300: '#F4AA6E',
        },
        rose: {
          400: '#FF7295',
        },
        kimberly: '#7E84A8',
        waterloo: '#7C818F',
        'kimberly-2': '#6F79A6',
        mirage: '#151623',
        stroke: '#0A0E15',
      },
      backgroundImage: {
        'gray-gradient': 'linear-gradient(90deg, #02051B 10%, #38384A 90%)',
      },
      fontFamily: {
        poppins: ["'Poppins'", 'sans-serif'],
      },
      boxShadow: {
        'super-dark': '0px 0px 70px 51px rgba(0,0,0,1)',
      },
      spacing,
    },
  },
  plugins: [],
};
