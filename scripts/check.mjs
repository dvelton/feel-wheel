import { existsSync, readFileSync, readdirSync } from "node:fs";
import { extname, join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const required = [
  "index.html",
  "styles.css",
  "src/app.js",
  "src/data.js",
  "src/model.js",
  "README.md",
  "LICENSE",
];

const errors = [];
for (const path of required) {
  if (!existsSync(join(root, path))) errors.push(`Missing required file: ${path}`);
}

function walk(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === ".git") return [];
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

for (const path of walk(root)) {
  if (![".html", ".css", ".js", ".mjs", ".md", ".json", ".yml", ".yaml", ".webmanifest"].includes(extname(path))) continue;
  const content = readFileSync(path, "utf8");
  if (/https?:\/\/(fonts\.googleapis|unpkg|cdn\.jsdelivr|cdnjs|esm\.sh)/i.test(content)) {
    errors.push(`External runtime dependency found: ${path}`);
  }
  if (path !== new URL(import.meta.url).pathname && /\b(TODO|FIXME|UNDER DEVELOPMENT)\b/i.test(content)) {
    errors.push(`Unfinished placeholder found: ${path}`);
  }
}

if (errors.length) {
  for (const error of errors) process.stderr.write(`${error}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write("Static project checks passed.\n");
}

