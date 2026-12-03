// Static build: copies the page and public/ into dist/ untouched (the kit files must stay byte-identical).
import { cpSync, rmSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const out = join(root, "dist");

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

for (const file of readdirSync(root)) {
  if (file.endsWith(".html")) cpSync(join(root, file), join(out, file));
}
cpSync(join(root, "public"), out, { recursive: true });

console.log("dist/ ready");
