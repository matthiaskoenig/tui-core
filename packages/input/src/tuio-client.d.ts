/**
 * `tuio-client` ships no `exports` map and points `main` at its CommonJS bundle, so anything
 * which loads it as an ES module sees none of its named exports. This repository used to work
 * around that with an alias in `vitest.config.ts`, which is a fix that does not travel: every
 * consumer of `@tui-core/input` would have had to write the same alias into their own build,
 * and would have found out why only from a runtime error naming somebody else's package.
 *
 * The ES bundle is named directly in the source instead. It has no types beside it, so this
 * says it has the types of the package it is part of.
 */
declare module "tuio-client/dist/tuio-client.es.js" {
  export * from "tuio-client";
}
