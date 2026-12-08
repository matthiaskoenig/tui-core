#!/usr/bin/env node
/**
 * The example application, and the tracker it listens to.
 *
 * This is one of the two apps of this repository, and it is the one which draws: it serves the
 * example of `apps/example` on one port and carries the tracker of a table at `/tuio`, so that
 * the tracker is said once, here, and no address of a page has to name it:
 *
 *   /       the example application
 *   /tuio   the tracker it listens to, where one was named
 *
 * That is also what makes the example on another machine one forwarded port:
 *
 *   ssh -L 5173:localhost:5173 <machine>
 *
 * The other app is the simulator, `npm run simulator`, which is a tracker of its own and the
 * surface which drives it. Neither carries the other: `npm run dev` starts both, the example
 * pointed at the tracker of the simulator, which is the setup of a table on a laptop.
 *
 * Usage:
 *   npm run dev:app                     the example, driven by the mouse
 *   node scripts/table.mjs <options>    the example with options, said directly, because npm
 *                                       keeps the flags before `--` for itself
 *
 *   --port <port>      the port of the application (default 5173)
 *   --host <host>      open it to the network (default: this machine only)
 *   --tuio <host:port> the tracker of the table, e.g. 10.0.0.20:3343, which the server carries
 *                      at `/tuio`. Without one the example is driven by the mouse
 *   --preview          the built application instead of the development server
 *   --quiet            no banner, for a command which prints its own
 *   --help             this text
 */
import {spawn} from "node:child_process";
import {dirname, join, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {binScript} from "./bin.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

const DEFAULTS = {port: 5173, host: "localhost", tuio: "", preview: false, quiet: false};

/** Whether an address is this machine, which is where the app stays unless it is sent out. */
function loopback(host) {
  return host === "localhost" || host === "::1" || /^127(\.\d{1,3}){3}$/u.test(host);
}

/** How long the banner waits for the server before it prints anyway. */
const READY_TIMEOUT = 20000;

function usage() {
  const text = [
    "The example application, and the tracker it listens to.",
    "",
    "  npm run dev:app                   the example, driven by the mouse",
    "  node scripts/table.mjs <options>  the example with options: they are said to the script",
    "                                    itself, because npm keeps the flags of npm run",
    "",
    `  --port <port>      the port of the application (default ${DEFAULTS.port})`,
    `  --host <host>      open it to the network (default ${DEFAULTS.host}, this machine only)`,
    "  --tuio <host:port> the tracker of the table, e.g. 10.0.0.20:3343. The server carries it",
    "                     at /tuio, so the page reaches it and no address has to name it.",
    "                     Without one the example is driven by the mouse",
    "  --preview          the built application instead of the development server",
    "  --quiet            no banner, for a command which prints its own",
    "  --help             this text",
    "",
    "  The simulator is the other app of this repository: npm run simulator, which is a",
    "  tracker and the surface which drives it. npm run dev starts both.",
    "",
  ];
  process.stdout.write(`${text.join("\n")}\n`);
}

function parseOptions(argv) {
  const options = {...DEFAULTS};
  const numbers = {"--port": "port"};
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag === "--help" || flag === "-h") {
      options.help = true;
    } else if (flag === "--quiet") {
      options.quiet = true;
    } else if (flag === "--preview") {
      options.preview = true;
    } else if (flag === "--tuio") {
      // The tracker of the table: its own WebSocket, which the server of the page carries at
      // `/tuio`. It is said here and nowhere else, so the page talks to the same tracker and
      // no address of it has to name one.
      index += 1;
      const value = (argv[index] ?? "").trim();
      if (!/^[A-Za-z0-9._:/-]+$/u.test(value)) {
        throw new Error(`--tuio is the address of a tracker, like 10.0.0.20:3343, got "${value}".`);
      }
      options.tuio = value;
    } else if (flag === "--host") {
      // `--host` on its own is every interface, which is what vite means by it as well.
      const next = argv[index + 1];
      if (next === undefined || next.startsWith("--")) {
        options.host = "0.0.0.0";
      } else {
        index += 1;
        options.host = next;
      }
    } else if (flag in numbers) {
      index += 1;
      const value = Number(argv[index]);
      if (!Number.isInteger(value) || value <= 0 || value > 65535) {
        throw new Error(`${flag} needs a port, got "${argv[index]}".`);
      }
      options[numbers[flag]] = value;
    } else {
      throw new Error(`Unknown option "${flag}". Try --help.`);
    }
  }
  return options;
}

/** The server, once it answers, or nothing when it never does. */
async function waitForServer(url, until) {
  while (Date.now() < until) {
    try {
      await fetch(url, {method: "GET"});
      return true;
    } catch {
      await new Promise(done => setTimeout(done, 150));
    }
  }
  return false;
}

function banner(options) {
  const base = `http://localhost:${options.port}`;
  const lines = [
    "",
    `  The example          ${base}/`,
    "                       one scene, two objects and the whole chrome of the kit",
  ];
  if (options.tuio === "") {
    lines.push(
      "  The tracker          none: the mouse drives the example",
      "                       npm run dev starts the simulator beside this one, and",
      "                       --tuio <host:port> points this one at a tracker of its own",
    );
  } else {
    lines.push(
      `  The tracker          ${options.tuio}`,
      `                       the table itself, carried at ${base}/tuio: the page`,
      "                       is driven by it, with nothing in its address",
    );
  }
  lines.push(
    `  Over ssh             ssh -L ${options.port}:localhost:${options.port} <machine>`,
    "                       one port carries the application and the tracker of the table",
  );
  if (!loopback(options.host)) {
    lines.push(
      `  On the network       the server listens on ${options.host} and asks for no password`,
      "                       anyone who reaches it can drive the example",
    );
  }
  lines.push("");
  process.stdout.write(`${lines.join("\n")}\n`);
}

async function main() {
  const options = parseOptions(process.argv.slice(2));
  if (options.help) {
    usage();
    return;
  }

  const children = [];
  let stopping = false;

  const stop = code => {
    if (stopping) return;
    stopping = true;
    for (const child of children) child.kill("SIGTERM");
    process.exitCode = code;
  };

  // vite is started as the script it is, with this node: the shim of `node_modules/.bin` is no
  // program on Windows, see `bin.mjs`.
  const vite = spawn(process.execPath, [
    binScript("vite", "vite"),
    ...(options.preview ? ["preview"] : []),
    "--port", String(options.port), "--strictPort",
  ], {
    cwd: join(root, "apps", "example"),
    stdio: "inherit",
    env: {
      ...process.env,
      TUIO_HOST: options.host,
      // The tracker this server carries at `/tuio`, which is the one place it is said: the page
      // finds it there by itself, so nothing in its address names a machine. A server which was
      // given none carries none, and its page is driven by the mouse.
      TUIO_TRACKER: options.tuio,
    },
  });
  vite.on("exit", code => stop(code ?? 0));
  children.push(vite);

  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => stop(0));

  if (await waitForServer(`http://127.0.0.1:${options.port}/`, Date.now() + READY_TIMEOUT)
    && !options.quiet) {
    banner(options);
  }
}

try {
  await main();
} catch (error) {
  process.stderr.write(`table: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
