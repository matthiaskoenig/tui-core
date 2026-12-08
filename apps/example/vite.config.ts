import {defineConfig} from "vite";
import type {ProxyOptions} from "vite";

/**
 * The example application: one page, one surface, and the two packages of this repository
 * behind it.
 *
 * This is the app of the example and nothing else. The server carries the tracker of a table at
 * `/tuio`, which `node scripts/table.mjs --tuio <host:port>` names, so the application and the
 * tracker are one address and one forwarded port:
 *
 *   ssh -L 5173:localhost:5173 <host>
 *
 * The simulator is an app of its own, on a port of its own, and is started with `npm run
 * simulator`. It is not served from here: a table at an exhibition carries no simulator, so
 * neither does the server of this one.
 */

/**
 * Which interface the server listens on. It stays on this machine unless it is sent out with
 * `node scripts/table.mjs --host`: the proxy below carries the tracker of the table with it,
 * and that asks for no password.
 */
const HOST = process.env["TUIO_HOST"] ?? "localhost";

/**
 * The tracker this server carries at `/tuio`, which `node scripts/table.mjs --tuio
 * 10.0.0.20:3343` names: a real table, and the tracker of the simulator where `npm run dev`
 * started one beside this server. It is `host:port`, or a whole `ws://host:port/path` for a
 * tracker which listens under a path of its own.
 *
 * This is the one place the tracker is said. The page looks for one behind its own server by
 * itself, see `options.ts` of `@tui-core/input`, so nothing in the address of the page names a
 * machine. A server which was given none carries none, and its page is driven by the mouse.
 */
const TUIO_TRACKER = process.env["TUIO_TRACKER"] ?? "";
const TRACKER_URL = TUIO_TRACKER === "" ? null : new URL(
  /^wss?:\/\//u.test(TUIO_TRACKER) ? TUIO_TRACKER : `ws://${TUIO_TRACKER}`);

const proxy: Record<string, ProxyOptions> = TRACKER_URL === null ? {} : {
  "/tuio": {
    target: `ws://${TRACKER_URL.host}`,
    ws: true,
    // The path of the tracker itself, which is a path of its own for a tracker behind a server
    // of someone else and `/` for one which listens on a port.
    rewrite: () => TRACKER_URL.pathname,
  },
};

export default defineConfig({
  // The page is served from a file path as often as from a server, so every asset is
  // referenced relatively.
  base: "./",
  resolve: {
    // The development server reads the two packages from their source, through the
    // `development` condition of their own `exports`, so the example starts in a clean clone
    // and a change to the kit is on the page at once. The build sets no such condition and
    // reads the `dist` of each with the types beside it, which is what a consumer installs: the
    // example is built here exactly as somebody else would build against the tarball.
    alias: {
      // `tuio-client` declares itself an ES module but points `main` at its CommonJS bundle.
      "tuio-client": "tuio-client/dist/tuio-client.es.js",
    },
  },
  build: {
    target: "es2023",
    outDir: "dist",
    assetsDir: "bundle",
    emptyOutDir: true,
  },
  server: {
    host: HOST,
    port: 5173,
    strictPort: true,
    proxy,
  },
  preview: {
    host: HOST,
    port: 4173,
    strictPort: true,
    proxy,
  },
});
