/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#2d6a4f",
        secondary: "#52b788",
        light: "#b7e4c7",
        danger: "#e76f51",
        warning: "#f4a261",
      },
    },
  },
  plugins: [],
};
