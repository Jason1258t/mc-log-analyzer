/**
 * scripts/build.mjs — сборка пакета: копирует файлы src/*.mjs → dist/ и cli/*.mjs → dist/cli/.
 * dist/ — опубликованный код (см. exports/files в package.json). Точка входа dist/index.mjs
 * импортирует ./parse.mjs и т.д., поэтому src/ копируется плоско (без подпапки src/).
 */

import fs from "node:fs";
import path from "node:path";

const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const src = path.join(root, "src");
const cli = path.join(root, "cli");
const dist = path.join(root, "dist");

function copyDirFlat(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const f = path.join(from, entry.name);
    const t = path.join(to, entry.name);
    if (entry.isDirectory()) copyDirFlat(f, t);
    else fs.copyFileSync(f, t);
  }
}

function main() {
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(dist, { recursive: true });
  // src/*.mjs → dist/*.mjs (плоско, чтобы относительные импорты ./parse.mjs и т.д. работали)
  copyDirFlat(src, dist);
  // cli/*.mjs → dist/cli/
  copyDirFlat(cli, path.join(dist, "cli"));
  console.log(`build OK: ${dist}`);
}

main();
