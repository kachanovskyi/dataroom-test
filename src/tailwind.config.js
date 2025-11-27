// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        // main text / accents
        'dr-text': '#1f2937',
        'dr-muted': '#6b7280',

        // buttons
        'dr-primary': '#111111',
        'dr-primary-hover': '#050505',

        'dr-secondary-bg': '#f4f2f1',
        'dr-secondary-hover': '#e9e6e4',
        'dr-secondary-text': '#111111',
        'dr-secondary-border': '#e5e4e2',
      },
      boxShadow: {
        'dr-primary': '0 10px 30px rgba(15,23,42,0.08)',
      },
      borderRadius: {
        pill: '999px',
      },
    },
  },
  plugins: [],
};
