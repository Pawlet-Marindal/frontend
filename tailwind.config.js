/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Nunito Sans Variable"', 'Nunito Sans', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        primary: {
          50: '#FFF7EA',
          100: '#FFEBCB',
          200: '#FFD697',
          300: '#FFBE5F',
          400: '#FFAD3B',
          500: '#FF9F1C',
          600: '#F28A06',
          700: '#C96C05',
          800: '#9A520B',
          900: '#7C440E',
        },
        brand: { orange: '#FF7A18' },
        ink: {
          900: '#1E2330',
          700: '#3B4254',
          500: '#6B7385',
          400: '#8D94A5',
          300: '#B6BBC8',
        },
        surface: { DEFAULT: '#FFFFFF', muted: '#F6F7F9', line: '#E8EAEF' },
        success: { 50: '#EAF8F2', 500: '#1FA37A', 600: '#15876A' },
        danger: { 50: '#FEEFEF', 500: '#EF4444', 600: '#DC2626' },
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,24,40,0.04), 0 1px 3px rgba(16,24,40,0.04)',
        pop: '0 12px 32px -8px rgba(16,24,40,0.18), 0 2px 6px rgba(16,24,40,0.06)',
        glow: '0 8px 20px -6px rgba(255,159,28,0.55)',
      },
      borderRadius: { xl2: '14px' },
    },
  },
  plugins: [],
};
