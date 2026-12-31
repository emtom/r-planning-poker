import { fileURLToPath, URL } from "node:url";

import { cloudflare } from "@cloudflare/vite-plugin";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss(),
    // Builds the Worker in `worker/` from wrangler.jsonc. `vite dev` and
    // `vite preview` run it in the local Workers runtime.
    cloudflare(),
  ],
  resolve: {
    // Keep in sync with `compilerOptions.paths` in tsconfig.app.json and
    // tsconfig.worker.json. The Worker build uses the same alias.
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
