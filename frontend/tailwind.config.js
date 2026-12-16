/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // 1. Add this new fontFamily section!
      fontFamily: {
        sans: ['"Cormorant Garamond"', 'sans-serif'],
        serif: ['Inter', 'serif'],
      },
      colors: {
        brand: {
          DEFAULT: 'var(--brand-main)',  // The primary button/header color
          dark: 'var(--brand-dark)',     // Hover states and dark text
          light: 'var(--brand-light)',   // Soft backgrounds for active tabs
          accent: 'var(--brand-accent)', // Gold/Copper highlight text
          bg: 'var(--brand-bg)'          // The main page background
        }
      }
    },
  },
  plugins: [],
}
