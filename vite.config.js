import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// One single-page app (storefront + staff dashboard, switched by the router).
// `public/` (api/ + sql/ + admin.html redirect) is copied into dist/ untouched.
// During `npm run dev`, calls to /api are forwarded to PHP's built-in server (php -S 127.0.0.1:8080).
export default defineConfig({
  base: "./",
  plugins: [react()],
  server: { proxy: { "/api": "http://127.0.0.1:8080" } },
});
