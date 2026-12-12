/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#FBF6EC',
        cream: '#FFFDF7',
        ink: '#1A1509',
        lemon: {
          DEFAULT: '#FFCB05',
          dark: '#F2B705',
          light: '#FFE066',
        },
        money: {
          DEFAULT: '#10B981',
          dark: '#059669',
          light: '#D1FAE5',
        },
        academy: {
          DEFAULT: '#0EA5E9',
          dark: '#0284C7',
          light: '#E0F2FE',
        },
        grape: {
          DEFAULT: '#8B5CF6',
          dark: '#7C3AED',
          light: '#EDE9FE',
        },
        muted: '#8A7A52',
        line: '#EFE3C4',
      },
      fontFamily: {
        sans: [
          'Nunito',
          'ui-rounded',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        card: '0 1px 0 rgba(26, 21, 9, 0.05), 0 8px 20px rgba(26, 21, 9, 0.08)',
        pop: '0 12px 40px rgba(26, 21, 9, 0.22)',
      },
    },
  },
  plugins: [],
};
