/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          default: 'hsl(220, 15%, 10%)',
        },
        surface: {
          card: 'hsl(220, 15%, 15%)',
        },
        text: {
          primary: 'hsl(220, 10%, 95%)',
          secondary: 'hsl(220, 10%, 75%)',
        },
        brand: {
          primary: 'hsl(200, 80%, 50%)',
          secondary: 'hsl(220, 80%, 50%)',
        },
        accent: {
          negative: 'hsl(0, 70%, 50%)',
          positive: 'hsl(120, 70%, 50%)',
        },
      },
      borderRadius: {
        lg: '12px',
        md: '8px',
        sm: '4px',
        xl: '16px',
      },
      boxShadow: {
        card: '0 6px 20px hsla(0,0%,0%,0.1)',
        soft: '0 2px 8px hsla(0,0%,0%,0.1)',
        medium: '0 4px 16px hsla(0,0%,0%,0.15)',
      },
      spacing: {
        lg: '24px',
        md: '16px',
        sm: '8px',
        xl: '32px',
        xs: '4px',
      },
      fontSize: {
        caption: ['0.875rem', { lineHeight: '1.25rem', fontWeight: '500' }],
        body: {
          large: ['1.125rem', { lineHeight: '1.75rem', fontWeight: 'normal' }],
          default: ['1rem', { lineHeight: '1.5rem', fontWeight: 'normal' }],
        },
        display: {
          l: ['3rem', { lineHeight: '1', fontWeight: '800' }],
          m: ['2.25rem', { lineHeight: '1.1', fontWeight: '700' }],
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}

