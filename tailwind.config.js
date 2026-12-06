/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        orbit: {
          bg: 'var(--app-bg)',
          surface: 'var(--app-surface)',
          subtle: 'var(--app-subtle)',
          border: 'var(--app-border)',
          ink: 'var(--app-ink)',
          muted: 'var(--app-muted)',
          accent: 'var(--app-accent)',
          'accent-hover': 'var(--app-accent-hover)',
          'accent-soft': 'var(--app-accent-soft)',
          warn: '#B57428',
          'warn-soft': '#FBF4E9',
          sage: '#4D7C5D',
          'sage-soft': '#EEF5F0',
        },
      },
      fontFamily: {
        serif: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(28, 27, 24, 0.04), 0 4px 12px rgba(28, 27, 24, 0.03)',
        modal: '0 12px 36px rgba(28, 27, 24, 0.12)',
      },
    },
  },
  plugins: [],
};
