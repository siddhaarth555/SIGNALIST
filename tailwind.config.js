/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        background:    'var(--bg)',
        surface:       'var(--surface)',
        surfaceHover:  'var(--surface-hover)',
        border:        'var(--border)',
        borderHover:   'var(--border-hover)',
        primary:       'var(--primary)',
        primaryHover:  'var(--primary-hover)',
        textPrimary:   'var(--text-primary)',
        textSecondary: 'var(--text-secondary)',
        textMuted:     'var(--text-muted)',
        green:         '#00c076',
        red:           '#ff4757',
      },
    },
  },
  plugins: [],
}