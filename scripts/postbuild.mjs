// Pós-build (roda sozinho depois de `npm run build`).
//
// 1. O polyfill legado do Next.js (core-js, carregado só por navegador sem ES modules) traz no meio
//    do código a URL da licença do core-js no GitHub. A regra do site é zero "github.com" em out/:
//    a URL vira o nome da licença; o aviso de copyright do core-js continua no arquivo.
// 2. Barra o build (sai com erro) se sobrar "github.com" em qualquer arquivo de out/ ou se um nome
//    proibido aparecer no HTML ou no payload gerado.
import { readFile, readdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import path from "node:path";

const OUT = path.resolve("out");
const TEXT = new Set([".html", ".js", ".txt", ".json", ".xml", ".svg", ".css", ".map", ".webmanifest"]);

const REWRITES = [
  [/https:\/\/github\.com\/zloirock\/core-js\/blob\/(v[\d.]+)\/LICENSE/g, "core-js $1, licença MIT"],
  [/https:\/\/github\.com\/zloirock\/core-js/g, "core-js"],
];

// Hashes SHA-256 de trechos que não podem aparecer no site.
const BANNED_HASHES = new Set([
  "31ae62d977fa41f8c3316d04943fcdd11a009e57f81cf673550bb8461437e613",
  "aa247d145514b3eeb1215247d372caa1142b09b1f6f233544fee1fbaaa497c89",
  "eb5c4726a9d4c8a7694f78d7023b03aae65a5ab9ae57737779f76b1acf7849f2",
  "2ba706128c4df3b0de28b950aa3e972d2365142439464e803735cf2e32a14af5",
  "c7d19ba177f841459af8fc77904f0a08937a6f11fadc127facb5bc7e32944e11",
  "a92f52776667d1d40af40f5e3dca5448863159b916639ad0b516cc78171bdf8e",
  "f7f608ef6e3b5579c6f586947dec7628a2b097cf431a4335b304074bdffaf2d0",
  "d975f866b6d0d1eeb86458da25e3153107cd1bd3a1493eaa1bbe3d23bde66277",
  "f871ad88a57429dd2a1224c278dd9cab81b0a39bd1fbb1685351d466e84e83b1",
  "22bdc117b4eb14a32ed9d4a64042e803ddeb455604c01e4fee390608279a9795",
  "c2a9fec85e0621e0e447f0c582ca23514b0c9c15cff6fe8538b2102ceb9dce7c",
  "79063e8037fff16d297a1fe65136f1251126cddb2cc9870ecf8d653835538e85",
  "9908ea8a4f95e04d6cd9dc0c1ba6319ec9938c5d6f3e74a9c2166223b7e048c7",
  "4f5ad378090a91aff6eef91e515c9d77e45f14f5ac0442556ce5df8bdb0e3cd4",
  "c91bd9c288c0a7c5ca1bb807cbd5d89c5ab33764862eb46808417733da2af873",
  "34601c642bc55ed77e4f8d7c29d19a51d4fdaf12bcb824263de18b21236f1a0a",
  "626de4803694780edadb2e17f0f55fd1ee6e48f8885b429f0f9308e52e39ee97",
]);

function normalize(value) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
function digest(value) {
  return createHash("sha256").update(value).digest("hex");
}
function hasBanned(value) {
  const words = normalize(value).match(/[a-z0-9]+/g) || [];
  for (let i = 0; i < words.length; i++) {
    const one = words[i];
    if (BANNED_HASHES.has(digest(one))) return true;
    if (i + 1 < words.length) {
      if (BANNED_HASHES.has(digest(one + " " + words[i + 1])) || BANNED_HASHES.has(digest(one + words[i + 1]))) return true;
    }
    if (i + 2 < words.length) {
      if (BANNED_HASHES.has(digest(one + " " + words[i + 1] + " " + words[i + 2]))) return true;
    }
  }
  return false;
}

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

let rewritten = 0;
const problems = [];

for await (const file of walk(OUT)) {
  const ext = path.extname(file);
  const buf = await readFile(file);
  let text = buf.toString("utf8");

  if (TEXT.has(ext)) {
    let next = text;
    for (const [pattern, value] of REWRITES) next = next.replace(pattern, value);
    if (next !== text) {
      await writeFile(file, next);
      rewritten += 1;
      text = next;
    }
  }

  if (/github\.com/i.test(text)) problems.push(`github.com em ${path.relative(OUT, file)}`);

  if (ext === ".html" || ext === ".txt") {
    if (hasBanned(text)) problems.push(`nome proibido em ${path.relative(OUT, file)}`);
  }
}

if (problems.length > 0) {
  console.error("postbuild: o build não pode ser publicado:");
  for (const p of problems) console.error(`  - ${p}`);
  process.exit(1);
}

console.log(`postbuild: ok (${rewritten} arquivo(s) reescrito(s); zero github.com e nenhum nome proibido em out/).`);
