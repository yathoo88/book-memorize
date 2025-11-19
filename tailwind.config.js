/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        glass: "rgba(255, 255, 255, 0.1)",
        glassBorder: "rgba(255, 255, 255, 0.2)",
        // 그라디언트용 색상
        primary: {
          purple: "#8B5CF6",
          blue: "#3B82F6",
          cyan: "#06B6D4",
        },
      },
      backdropBlur: {
        glass: "10px",
        xl: "16px",
      },
      backdropSaturate: {
        150: "1.5",
      },
      backgroundColor: {
        dark: "#0f0f0f",
        darkSecondary: "#1a1a1a",
      },
      textColor: {
        light: "#f5f5f5",
        lightSecondary: "#d0d0d0",
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(31, 38, 135, 0.37)",
        "glass-lg": "0 8px 40px 0 rgba(31, 38, 135, 0.5)",
      },
    },
  },
  plugins: [],
};
