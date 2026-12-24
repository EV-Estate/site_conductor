import { fileURLToPath } from "node:url";

// Absolute: Turbopack resolves a relative plugin path from its own chunk folder.
const defaultTheme = fileURLToPath(new URL("./scripts/postcss-default-theme.cjs", import.meta.url));

/** @type {import('postcss-load-config').Config} */
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
    // After Tailwind, which inlines the uikit sheets the plugin rewrites.
    [defaultTheme]: {},
  },
};

export default config;
