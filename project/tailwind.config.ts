import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.tsx", "./components/**/*.tsx"],
  theme: { extend: { colors: {
    ink: "#0A0A0A", page: "#E9E9EA", panel: "#FFFFFF", panel2: "#F3F3F4",
    mist: "#8A8A8E", line: "#DCDCDE", brand: "#0A0A0A" },
    fontFamily: { mono: ["IBM Plex Mono", "Cairo", "monospace"], sans: ["Cairo", "Segoe UI", "Tahoma", "sans-serif"] } } },
  plugins: [],
};
export default config;
