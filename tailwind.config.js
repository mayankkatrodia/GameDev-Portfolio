// Rebuild with npx tailwindcss@3.4.17 -o assets/utilities.css --minify
// Theme colours are CSS variables (they change per theme), so opacity modifiers such as
// bg-void/90 are built with color-mix(); a plain 'var(--x)' string would make Tailwind skip them.
const themed = (v) => ({ opacityValue }) =>
  opacityValue === undefined || opacityValue === '1'
    ? `var(${v})`
    : `color-mix(in srgb, var(${v}) calc(${opacityValue} * 100%), transparent)`;

module.exports = {
  // Off so plain classes compile to a simple var(); we use /NN modifiers, never bg-opacity-* classes.
  corePlugins: { backgroundOpacity: false, textOpacity: false, borderOpacity: false, divideOpacity: false, placeholderOpacity: false, ringOpacity: false },
  content: ['./index.html', './solutions/index.html', './main.js', './assets/brand/mk-logo.js'],
  theme: {
    extend: {
      colors: {
        void: themed('--bg-void'),
        surface: themed('--bg-surface'),
        surfaceElevated: themed('--bg-elevated'),
        muted: themed('--text-muted'),
        silver: themed('--text-silver'),
        chalk: themed('--text-chalk'),
        pure: themed('--text-pure'),
        accent: { DEFAULT: themed('--accent'), soft: themed('--accent-soft') },
      },
      fontFamily: {
        display: ['Bricolage Grotesque', 'Geist', 'system-ui', 'sans-serif'],
        serif: ['Instrument Serif', 'Georgia', 'serif'],
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'ui-monospace', 'monospace'],
      },
    },
  },
};
