/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        clinical: {
          primary: "#0b5ed7",
          dark: "#084298",
          bg: "#f4f8fc",
          ice: "#eef5ff",
          border: "#dbe4f0",
        },
      },
    },
  },
  plugins: [],
};