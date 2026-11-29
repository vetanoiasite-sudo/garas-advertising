import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The trial form posts to the shared SimpleProject API (same one the photography and
// transportation sites use). In development Vite proxies /api to it, so no CORS setup
// is needed locally; for production builds set VITE_API_URL (see .env.example).
const api = { target: process.env.API_PROXY_TARGET || "https://clinics.garassolutions.com", changeOrigin: true };

// Port 3002 so it runs alongside the clinic app (3001).
export default defineConfig({
  // "/" for local dev and the main server; the GitHub Pages workflow builds with
  // BASE_PATH=/garas-advertising/ because Pages serves the site from that sub-path.
  base: process.env.BASE_PATH || "/",
  plugins: [react()],
  server: { port: Number(process.env.PORT) || 3002, host: true, proxy: { "/api": api } },
  // Two HTML entries: / and /contact/ (dist/contact/index.html), so the contact page
  // works on any static host without SPA rewrite rules.
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        contact: resolve(__dirname, "contact/index.html"),
      },
    },
  },
});
