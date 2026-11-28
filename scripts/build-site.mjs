import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const output = join(root, "_site");
const assets = ["index.html", "styles.css", "src", "assets", "icon.svg", "manifest.webmanifest", "service-worker.js", ".nojekyll"];

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
for (const asset of assets) cpSync(join(root, asset), join(output, asset), { recursive: true });

function filesIn(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesIn(path) : [path];
  });
}

const hash = createHash("sha256");
for (const path of filesIn(output).filter((path) => !path.endsWith("service-worker.js")).sort()) {
  hash.update(path.slice(output.length));
  hash.update(readFileSync(path));
}
const version = hash.digest("hex").slice(0, 16);
const workerPath = join(output, "service-worker.js");
writeFileSync(workerPath, readFileSync(workerPath, "utf8").replace("__ASSET_VERSION__", version));
process.stdout.write(`Built static site in ${output}\n`);

