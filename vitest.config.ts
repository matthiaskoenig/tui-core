import {dirname, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {defineConfig} from "vitest/config";

const HERE = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  resolve: {
    alias: [
      // The two library packages are read from their source here. Their published entry is a
      // `dist` which `npm run build` writes, and a suite which could only be run after a build
      // is a suite a clean clone cannot run: what is tested is the source these tests sit
      // beside. The names are matched whole, so `@tui-core/kit/icons.mjs` is left to the
      // `exports` of the package, like a consumer reads it.
      {find: /^@tui-core\/kit$/u, replacement: resolve(HERE, "packages/kit/src/index.ts")},
      {find: /^@tui-core\/input$/u, replacement: resolve(HERE, "packages/input/src/index.ts")},
      // `tuio-client` declares itself an ES module but points `main` at its CommonJS bundle,
      // so the ES bundle has to be named directly.
      {find: "tuio-client", replacement: "tuio-client/dist/tuio-client.es.js"},
    ],
  },
  test: {
    // The simulator runs on plain `node` without a build step, so its tests are modules too.
    include: [
      "packages/*/test/**/*.test.ts", "packages/*/test/**/*.test.mjs", "apps/*/test/**/*.test.ts",
      // the version of the repository and its release notes, which belong to no package
      "test/**/*.test.ts",
    ],
    environment: "node",
  },
});
