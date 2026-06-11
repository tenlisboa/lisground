import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Chakra-inspired dark theme
        bg: '#0d1117',
        surface: '#161b22',
        'surface-hover': '#1c2128',
        border: '#30363d',
        accent: '#2dd4bf',
        'accent-hover': '#14b8a6',
        text: '#e6edf3',
        'text-muted': '#8b949e',
        'text-secondary': '#7d8590',
        // Status colors
        success: '#238636',
        warning: '#d29922',
        danger: '#da3633',
        info: '#58a6ff',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      spacing: {
        'sidebar': '64px',
      },
    },
  },
  plugins: [],
};

export default config;
