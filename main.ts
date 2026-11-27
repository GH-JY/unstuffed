// The Unstuffed — hand-in program for turkey-run-game-01.
//
// Node 22, standard library only. This file sits at the repository root beside the two
// payload folders the judge reads: game/ (the playable static game, game/index.html and
// its ES modules) and screenshots/ (three or four captures, the first by name the cover).
// Running it mirrors both folders under the output directory — the grader's /output, or
// MAKEFUN_OUTPUT_DIR when set — and records the judge-facing dossier beside them.
//
// The caps below restate the scorer's gate.json. Only text_max_bytes changes the bytes
// buildDossier writes; the others make this program refuse exactly what the gate refuses.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const CAPS = {
  text_max_bytes: 163840,                     // 160 KiB of source shown to the judge
  screenshots: { max: 4, max_bytes: 262144 }, // four images, 256 KiB each
  game_max_files: 993,                        // game/ entries, leaving room under /output's 1000
  game_max_bytes: 50331648,                   // 48 MiB of game files in all
  game_path_max_bytes: 1000,                  // one path under game/
};

const PAYLOAD_FOLDERS = ['game', 'screenshots'];

function mirror(folder: string): void {
  const source = path.join(REPO, folder);
  if (fs.existsSync(source)) {
    fs.cpSync(source, path.join(OUTPUT, folder), { recursive: true });
  }
}

fs.mkdirSync(OUTPUT, { recursive: true });
for (const folder of PAYLOAD_FOLDERS) mirror(folder);

const dossier = buildDossier(OUTPUT, CAPS);
fs.writeFileSync(path.join(OUTPUT, 'dossier.json'), dossier);
