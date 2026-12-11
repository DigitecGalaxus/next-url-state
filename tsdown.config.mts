import { defineConfig, type UserConfig } from "tsdown";

const sharedConfig: UserConfig = {
  format: ["cjs", "esm"],
  dts: { sourcemap: false },
  sourcemap: true,
  treeshake: true,
  deps: { neverBundle: ["react", "react-dom", "next", /^next\//] },
  // Keep the file names of the tsup build: .js and .d.ts for CJS, .mjs and .d.mts for ESM.
  outExtensions: ({ format }) =>
    format === "cjs" ? { js: ".js", dts: ".d.ts" } : { js: ".mjs", dts: ".d.mts" },
};

export default defineConfig([
  {
    // Main client bundle with all hooks and providers.
    // The "use client" banner marks the full bundle as client-only.
    ...sharedConfig,
    entry: ["src/index.ts"],
    clean: true,
    banner: { js: '"use client";' },
  },
  {
    // RSC bundle with createRscAdapter only. It has no "use client" banner,
    // so React Server Components can import it.
    ...sharedConfig,
    entry: ["src/rsc.ts"],
    clean: false,
  },
]);
