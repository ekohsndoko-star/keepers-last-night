// The Keeper's Last Night — the hand-in (Node 22, standard library only).
// The game is plain static files under game/ that a desktop browser plays
// offline, and this program hands it in: it copies game/ and screenshots/
// from beside this file to /output and writes /output/dossier.json, the
// summary the judge reads, with the vendored make.fun library.
//
// Play it locally first with any static server over game/, then hand it in:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps for this bounty, from its RULES.txt: the dossier's
// text is capped at 160 KiB, at most 4 screenshots of 256 KiB each, game/
// at most 993 entries and 48 MiB in all, every path under game/ at most
// 1000 bytes. buildDossier refuses anything past them.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    console.error('what was handed in:');
    console.error(`  game/: ${countEntries(join(out, 'game'))} entries, ${treeBytes(join(out, 'game'))} bytes`);
    console.error(`  screenshots/: ${readdirSync(join(out, 'screenshots')).join(', ')}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// Count every file and directory under a tree, the way the gate counts.
function countEntries(dir: string): number {
  let n = 0;
  for (const name of readdirSync(dir)) {
    n += 1;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) n += countEntries(path);
  }
  return n;
}

// Sum the files' bytes under a tree.
function treeBytes(dir: string): number {
  let total = 0;
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    const st = statSync(path);
    total += st.isDirectory() ? treeBytes(path) : st.size;
  }
  return total;
}
