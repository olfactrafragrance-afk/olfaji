/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          950: '#050505',
          900: '#0A0908',
          850: '#100E0C',
          800: '#151310',
          700: '#1F1B16',
          600: '#2B251E',
        },
        gold: {
          100: '#FAF1D6',
          200: '#F2DFA8',
          300: '#E5C675',
          400: '#D4AF37',
          500: '#C59B27',
          600: '#9E7B20',
          700: '#765A16',
        },
        ivory: {
          50: '#FAF7F0',
          100: '#F2ECE0',
          200: '#DDD4C3',
          300: '#B9AF9D',
          400: '#8F8574',
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        script: ['"Great Vibes"', 'cursive'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 0 0 1px rgba(212, 175, 55, 0.25), 0 16px 40px -12px rgba(212, 175, 55, 0.16)',
        'gold-sm': '0 0 0 1px rgba(212, 175, 55, 0.22)',
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #F3DF9F 0%, #D4AF37 48%, #B08722 100%)',
        'gold-subtle': 'linear-gradient(135deg, rgba(212,175,55,0.16) 0%, rgba(212,175,55,0.03) 100%)',
      },
    },
  },
  plugins: [],
};
