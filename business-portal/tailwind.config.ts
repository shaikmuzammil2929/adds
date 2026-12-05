import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        tfBg: "#080817",
        tfSecondary: "#100D27",
        tfCard: "#1B1435",
        tfPurple: "#762BFA",
        tfPink: "#F025A8",
        tfBlue: "#168CFF",
      },
    },
  },
  plugins: [],
};
export default config;
