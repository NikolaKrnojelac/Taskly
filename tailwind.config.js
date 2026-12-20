/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: "#FFFFFF",
        primary: "#284B63",
        border: "#284B63",
        foreground: "#353535",
        muted: "#787774",
        inactive: "#94A3B8",
      },
      fontFamily: {
        logo: ["Fredoka_700Bold"],
        sans: ["Geist_400Regular"],
        "sans-medium": ["Geist_500Medium"],
        "sans-semibold": ["Geist_600SemiBold"],
      },
    },
  },
  plugins: [],
};
