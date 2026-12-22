import { fileURLToPath } from "node:url";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
};

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  plugins: [
    tanstackStart({ srcDirectory: "src" }),
    react(),
    nitro({
      routeRules: {
        "/**": { headers: SECURITY_HEADERS },
        "/sw.js": { headers: { "cache-control": "no-cache" } },
      },
      // Paris, comme la base de données.
      vercel: { functions: { regions: ["cdg1"], maxDuration: 30 } },
    }),
  ],
});
