import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// import fs from "fs";
// import path from "path";

export default defineConfig({
  plugins: [react()],
  server: {
    // TEMPORARILY DISABLED HTTPS FOR LAN TESTING
    // HTTPS causes Mixed Content errors when connecting to ws:// WebSocket
    // Backend doesn't support wss://, so we must use HTTP for testing
    // https: {
    //   key: fs.readFileSync(path.resolve(__dirname, "cert/key.pem")),
    //   cert: fs.readFileSync(path.resolve(__dirname, "cert/cert.pem")),
    // },
    https: false,  // Use HTTP instead of HTTPS for testing
    host: true,    // required for mobile/laptop testing
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, '')
      }
    }
  },
});