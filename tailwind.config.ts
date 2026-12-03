import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: { extend: {
    colors: { navy: { DEFAULT: '#0B1F4B', deep: '#071433' }, gold: { DEFAULT: '#D4A017', soft: '#E6C25A' }, steel: '#8A9099', ink: '#0A0A0C' },
    fontFamily: { sans: ['system-ui','Segoe UI','Roboto','Helvetica','Arial','sans-serif'] },
  }},
  plugins: [],
};
export default config;
