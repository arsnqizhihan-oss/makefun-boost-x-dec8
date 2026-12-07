// Boost X submission for make.fun (boost-x-daily-20261207-2000).
//
// This script is the whole submission program: it reads the list of our
// four quote posts from POSTS.json and writes that same list out to the
// judge's output path. The output is fully determined by POSTS.json, so
// running the script twice always produces identical bytes.
//
// Usage: node main.ts
//   Reads  ./POSTS.json
//   Writes $OUTPUT_PATH, or /output when OUTPUT_PATH is not set.
//   If the output path is an existing directory, the file is written
//   inside it as POSTS.json instead.

import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(here, "POSTS.json");
const targetPath = process.env.OUTPUT_PATH ?? "/output";

const raw = readFileSync(sourcePath, "utf8");
const data = JSON.parse(raw);

if (!data || !Array.isArray(data.posts) || data.posts.length === 0) {
  throw new Error("POSTS.json must contain a non-empty 'posts' array");
}
for (const url of data.posts) {
  if (typeof url !== "string" || !url.startsWith("https://x.com/")) {
    throw new Error(`Bad post URL in POSTS.json: ${String(url)}`);
  }
}

// Every entry must be a different post: repeating a URL would count the
// same quote twice, so refuse the list instead of writing it out quietly.
const seen = new Set<string>();
for (const url of data.posts) {
  if (seen.has(url)) {
    throw new Error(`Duplicate post URL in POSTS.json: ${url}`);
  }
  seen.add(url);
}

const text = JSON.stringify({ posts: data.posts }, null, 2) + "\n";

let outFile = targetPath;
if (existsSync(targetPath) && statSync(targetPath).isDirectory()) {
  outFile = join(targetPath, "POSTS.json");
} else {
  mkdirSync(dirname(targetPath), { recursive: true });
}

writeFileSync(outFile, text, "utf8");
console.log(`Wrote ${data.posts.length} post URLs to ${outFile}`);
