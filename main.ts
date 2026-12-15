// Boost X 1214 handover program.
// Reads the live quote list, sanity-checks it, and emits it for grading.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const targetDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

function fail(message: string): never {
  console.error(`boostx-1214 rejected: ${message}`);
  process.exit(1);
}

let parsed: unknown;
try {
  parsed = JSON.parse(readFileSync(join(sourceDir, "POSTS.json"), "utf8"));
} catch {
  fail("POSTS.json unreadable");
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  fail("need between one and four posts");
}

const seen = new Set<string>();
const handles = new Set<string>();
for (const item of posts) {
  if (typeof item !== "string") fail("post entry is not text");
  const parts = item.split("/");
  const id = parts[parts.length - 1];
  const handle = parts[parts.length - 3];
  if (!item.startsWith("https://x.com/") || parts[parts.length - 2] !== "status") {
    fail(`bad post address ${item}`);
  }
  if (!/^[A-Za-z0-9_]{1,15}$/.test(handle)) fail(`bad handle ${handle}`);
  if (!/^\d+$/.test(id)) fail(`bad status id ${id}`);
  if (seen.has(id)) fail(`repeated status ${id}`);
  seen.add(id);
  handles.add(handle.toLowerCase());
}
if (handles.size !== 1) fail("posts span multiple accounts");

mkdirSync(targetDir, { recursive: true });
writeFileSync(join(targetDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
const summary = {
  competition: "boost-x-daily-20261214-2000",
  account: [...handles][0],
  quoteCount: posts.length,
  statusIds: [...seen].sort(),
};
writeFileSync(join(targetDir, "summary.json"), JSON.stringify(summary, null, 2) + "\n");
console.log(`boostx-1214: ${posts.length} quotes by @${summary.account} handed over`);
