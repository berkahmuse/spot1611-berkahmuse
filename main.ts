// Bengkel Roket Antariksa — packaging step for the make.fun entry.
//
// The playable part already lives in game/ as plain static files, and the
// four preview pictures live in screenshots/. This script is only the
// courier: it stages both folders into the output directory the grader
// provides, then asks the vendored make.fun helper to summarise what was
// staged into dossier.json.
//
// Local rehearsal (no grader involved):
//   MAKEFUN_OUTPUT_DIR=/tmp/spot-bm-fix node main.ts
// In the grader container MAKEFUN_OUTPUT_DIR is unset, so /output is used.

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

// Resolve everything relative to this file, never to the caller's cwd,
// so the script behaves the same however it gets launched.
const entryRoot = fileURLToPath(new URL('.', import.meta.url));
const outputRoot = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Limits handed to the dossier builder. These mirror the gate for this
// bounty: a 160 KiB text budget, at most four screenshots of 256 KiB
// each, and a game tree capped at 993 entries / 48 MiB with no single
// path longer than 1000 bytes.
const gateCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Count regular files below a folder, for the one-line run summary. */
function countFiles(folder: string): number {
  let total = 0;
  for (const item of readdirSync(folder, { withFileTypes: true })) {
    total += item.isDirectory() ? countFiles(join(folder, item.name)) : 1;
  }
  return total;
}

/** Copy one sibling folder of this entry into the output tree. */
function stageFolder(name: 'game' | 'screenshots'): void {
  const source = join(entryRoot, name);
  const target = join(outputRoot, name);
  mkdirSync(target, { recursive: true });
  if (existsSync(source)) {
    cpSync(source, target, { recursive: true });
  }
}

function main(): void {
  mkdirSync(outputRoot, { recursive: true });
  stageFolder('game');
  stageFolder('screenshots');

  const dossierPath = join(outputRoot, 'dossier.json');
  try {
    writeFileSync(dossierPath, buildDossier(outputRoot, gateCaps));
  } catch (error) {
    if (error instanceof DossierError) {
      // A refusal means the staged tree breaks a gate rule; surface the
      // helper's own explanation and fail the run instead of shipping
      // a half-written dossier.
      console.error(`dossier refused: ${error.message}`);
      process.exitCode = 1;
      return;
    }
    throw error;
  }

  const gameFiles = countFiles(join(outputRoot, 'game'));
  const shots = readdirSync(join(outputRoot, 'screenshots')).sort();
  console.log(
    `staged ${gameFiles} game file(s) and ${shots.length} screenshot(s) ` +
      `(${shots.join(', ')}) into ${outputRoot}; dossier.json written.`,
  );
}

main();
