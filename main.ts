// Boost X 1214 entry program, revision 1.
// The scored deliverable is the set of live X quote posts listed in
// POSTS.json; this program proves the list is well formed and copies it
// to the output directory, byte-identical on every run.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR || ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "out";

function reject(reason: string): never {
  console.error(`boostx-1214: ${reason}`);
  process.exit(1);
}

let data: { posts?: unknown };
try {
  data = JSON.parse(readFileSync(join(botDir, "POSTS.json"), "utf8"));
} catch {
  reject("POSTS.json missing or not JSON");
}
const posts = data.posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  reject("POSTS.json must list between 1 and 4 post URLs");
}

const pattern = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;
for (const url of posts) {
  if (typeof url !== "string" || !pattern.test(url)) {
    reject(`not an X status URL: ${String(url)}`);
  }
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
console.log(`boostx-1214: ${posts.length} quotes handed over`);
