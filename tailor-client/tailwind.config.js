/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx}",
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
     extend: {
      colors: {
        brand: "#0ea5a4",
        "brand-color": "#1D1D1F",
      },
    },
  },
  plugins: [],
}
