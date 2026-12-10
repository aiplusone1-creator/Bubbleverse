// Guard: everything under public/ is copied to the build and served at a
// public URL. Internal documents and print-ready PDFs must never live there.
//
// Fails when:
//   - any PDF is present under public/
//   - any single public file is larger than 5 MB
//   - public/ totals more than 40 MB
//
// Run directly: node scripts/check-public-assets.mjs
import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("../public/", import.meta.url).pathname;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_TOTAL_BYTES = 40 * 1024 * 1024;

const files = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walk(path);
    else if (entry.isFile()) files.push({ path, size: statSync(path).size });
  }
};
walk(ROOT);

const problems = [];
let total = 0;
for (const { path, size } of files) {
  total += size;
  const name = relative(ROOT, path);
  if (name.toLowerCase().endsWith(".pdf")) {
    problems.push(`PDF in public/: ${name} (${(size / 1024 / 1024).toFixed(1)} MB)`);
  }
  if (size > MAX_FILE_BYTES) {
    problems.push(`Oversized public file: ${name} (${(size / 1024 / 1024).toFixed(1)} MB)`);
  }
}
if (total > MAX_TOTAL_BYTES) {
  problems.push(
    `public/ totals ${(total / 1024 / 1024).toFixed(1)} MB (limit ${MAX_TOTAL_BYTES / 1024 / 1024} MB)`,
  );
}

if (problems.length > 0) {
  console.error("Public asset check failed:");
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error("Move internal/print files to private storage outside public/.");
  process.exit(1);
}

console.log(
  `Public asset check passed: ${files.length} files, ${(total / 1024 / 1024).toFixed(1)} MB total, no PDFs.`,
);
