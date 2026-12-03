import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite config.
// Proxy /api requests to the backend (localhost:5000),
// so there are no CORS/port issues during development.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:5000",
        changeOrigin: true,
      },
    },
  },
});
