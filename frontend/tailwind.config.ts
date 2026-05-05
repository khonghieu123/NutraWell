import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#10B981', // Medical Emerald
          hover: '#059669',
          glow: 'rgba(16, 185, 129, 0.4)',
        },
        secondary: {
          DEFAULT: '#06B6D4', // Electric Cyan
        },
        background: '#f0fdfa', // Premium Soft Teal (Medical)
        text: {
          DEFAULT: '#0F172A', // Deep Slate
          muted: '#64748B',
        },
      },
      spacing: {
        // 4px grid system
        '1': '4px',
        '2': '8px',
        '3': '12px',
        '4': '16px',
        '5': '20px',
        '6': '24px',
        '8': '32px',
        '10': '40px',
        '12': '48px',
        '15': '60px',
        '20': '80px',
        '24': '96px',
        '30': '120px',
      },
      borderRadius: {
        card: '24px', // Sapo-style rounded corners
        container: '40px',
        button: '24px', // Sapo buttons are highly rounded
      },
      backdropBlur: {
        glass: '16px',
        'glass-lg': '32px',
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(31, 38, 135, 0.05)',
        'glass-lg': '0 16px 48px 0 rgba(31, 38, 135, 0.08)',
        'inner-glow': 'inset 0 0 0 1px rgba(255, 255, 255, 0.8), inset 0 0 20px rgba(255, 255, 255, 0.5)',
        glow: '0 0 24px rgba(16, 185, 129, 0.3)',
        'glow-lg': '0 0 48px rgba(16, 185, 129, 0.4)',
      },
      animation: {
        'shimmer': 'shimmer 2s infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
      },
    },
  },
  plugins: [],
};

export default config;
