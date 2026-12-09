// Entry program for the make.fun boost-posts bounty boost-x-daily-20261208-2000.
// The entry itself is the list of X posts in POSTS.json; this program's only job
// is to hand that list to the grader: validate it, then copy it to the output
// directory and exit 0.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand
// in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_POSTS = 4;
const POST_URL = /^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
} catch (err) {
  fail(`POSTS.json could not be read from ${BOT_DIR}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw!);
} catch (err) {
  fail(`POSTS.json is not valid JSON: ${(err as Error).message}`);
}

const posts = (parsed as { posts?: unknown })?.posts;
if (!Array.isArray(posts) || posts.length === 0 || posts.length > MAX_POSTS) {
  fail(`POSTS.json must hold between 1 and ${MAX_POSTS} post addresses`);
}
for (const post of posts) {
  if (typeof post !== 'string' || !POST_URL.test(post)) {
    fail(`not an X post address: ${String(post)}`);
  }
}
if (new Set(posts).size !== posts.length) {
  fail('POSTS.json names the same post twice');
}

mkdirSync(OUTPUT_DIR, { recursive: true });
// Hand in a canonical copy (one shape, trailing newline) rather than the raw
// bytes, so what the grader reads never depends on how the file was edited.
const canonical = JSON.stringify({ posts }, null, 2) + '\n';
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), canonical);
console.log(`handed in ${posts.length} post(s)`);
