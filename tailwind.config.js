// Rebuild with npx tailwindcss@3.4.17 -o assets/utilities.css --minify
module.exports = {
  content: ['./index.html', './main.js', './assets/brand/mk-logo.js'],
  theme: {
    extend: {
      colors: {
        void: 'var(--bg-void)',
        surface: 'var(--bg-surface)',
        surfaceElevated: 'var(--bg-elevated)',
        muted: 'var(--text-muted)',
        silver: 'var(--text-silver)',
        chalk: 'var(--text-chalk)',
        pure: 'var(--text-pure)',
      },
      fontFamily: {
        serif: ['Instrument Serif', 'Georgia', 'serif'],
        sans: ['Space Grotesk', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
};
