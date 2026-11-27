// After `next build`: give the service worker a cache name unique to this build.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const sw = resolve(root, "out/sw.js");
const idFile = resolve(root, ".next/BUILD_ID");
const id = existsSync(idFile) ? readFileSync(idFile, "utf8").trim() : String(Date.now());
writeFileSync(sw, readFileSync(sw, "utf8").replaceAll("__BUILD_ID__", id));
console.log(`sw.js cache version: ${id}`);
