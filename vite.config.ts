import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const frame = { "Content-Security-Policy": "frame-ancestors *" };

export default defineConfig({
  plugins: [react()],
  server: { host: "0.0.0.0", port: 4721, headers: frame },
  preview: { host: "0.0.0.0", port: 4721, headers: frame },
});
