import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        shopify: {
          green: "#008060",
          "green-dark": "#006e52",
          "green-light": "#e5f3f0",
        },
        sidebar: {
          bg: "#F7F7F7",
          hover: "#EBEBEB",
          active: "#E1E1E1",
        },
      },
    },
  },
  plugins: [],
};
export default config;
