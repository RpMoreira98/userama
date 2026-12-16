import type { Config } from 'tailwindcss';

/**
 * Configuração Tailwind CSS com a identidade visual oficial da USERAMA.
 * Inclui os tokens principais (`userama-bg` e `userama-text`) e variações
 * derivadas para garantir contraste AA/AAA em textos, cards, bordas e botões.
 */
const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'userama-bg': '#9A8B84',
        'userama-bg-soft': '#B0A29B',
        'userama-bg-deep': '#594B45',
        'userama-bg-dark': '#3A302C',
        'userama-text': '#F1D8DF',
        'userama-text-strong': '#FBF2F5',
        'userama-surface': '#F7EAEE',
        'userama-surface-alt': '#EFE0E5',
        'userama-ink': '#2E2420',
        'userama-ink-muted': '#5E504A',
        'userama-border': '#DEC9D0',
        'userama-border-dark': '#B5A69F',
      },
      fontFamily: {
        sans: ['Poppins', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
