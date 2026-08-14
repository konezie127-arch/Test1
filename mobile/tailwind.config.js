/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.tsx', './src/**/*.{js,ts,jsx,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        navy: '#1A3A5C',
        orange: '#FF6B35',
        bgLight: '#F4F7FB',
        success: '#1A6B3C',
        danger: '#C62828',
        textMain: '#1A1A2E',
        textMuted: '#6B7280',
      },
      borderRadius: {
        '2xl': '16px',
      },
      boxShadow: {
        soft: '0 4px 20px rgba(0, 0, 0, 0.05)',
        card: '0 2px 12px rgba(26, 58, 92, 0.08)',
      },
    },
  },
  plugins: [],
};
