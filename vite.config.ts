import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Owlbear Rodeo loads your extension inside an iframe, so a relative
// base path keeps assets resolving correctly wherever you host this.
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: {
    port: 5173,
    cors: {
      origin: true,
    },
  },
  build: {
    outDir: "dist",
  },
});
