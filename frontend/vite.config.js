import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite config.
// /api wali requests ko backend (localhost:5000) par proxy kar dete hain,
// taaki dev mein CORS/port ki dikkat na ho.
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
