import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        vazir: ['var(--font-vazir)', 'Tahoma', 'sans-serif'],
      },
      colors: {
        surface: {
          DEFAULT: '#ffffff',
          subtle: '#f7f8fa',
          muted: '#eef0f3',
        },
        ink: {
          DEFAULT: '#161a20',
          muted: '#5b6472',
          faint: '#8b93a1',
        },
        brand: {
          50: '#eef4ff',
          100: '#dbe6ff',
          400: '#5b8def',
          500: '#3468e0',
          600: '#2653c2',
        },
        status: {
          active: '#1f9d5c',
          transferred: '#8b93a1',
          blocked: '#d0384e',
        },
        risk: {
          safe: '#1f9d5c',
          warning: '#c48a1e',
          alert: '#d0384e',
        },
      },
      borderRadius: {
        xl2: '1.25rem',
      },
    },
  },
  plugins: [],
};

export default config;
