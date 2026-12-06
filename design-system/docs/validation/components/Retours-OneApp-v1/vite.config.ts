import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// Page de validation servie en local : les sources de la branche, compilées comme dans Storybook.
export default defineConfig({
  root: __dirname,
  plugins: [react(), tailwindcss()],
  server: { port: 4840, strictPort: true, host: "127.0.0.1", fs: { allow: ["../../../.."] } },
});
