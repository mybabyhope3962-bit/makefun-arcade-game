// STARFORGE's hand-in program (Node 22, standard library only).
//
// The game itself is the static site in game/ beside this file: it plays
// offline in a desktop browser and loads nothing from the network. This
// program delivers it — it copies game/ and screenshots/ into the output
// directory and writes dossier.json there with buildDossier from the
// vendored make.fun library, byte for byte as the gate will rebuild it.
//
// In the grader the output directory is /output; anywhere else,
// MAKEFUN_OUTPUT_DIR names it:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play the game locally instead with:  node serve.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's caps for this bounty, as the kit states them: the dossier text
// is cut at 160 KiB, screenshots are at most 4 files of 256 KiB, and game/
// holds at most 993 entries, 48 MiB in all, no path over 1,000 bytes.
const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(entryDir, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(entryDir, 'screenshots'))) {
  cpSync(join(entryDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(outputDir, GATE_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`main.ts: handed in game/ and screenshots/ with a ${dossier.length}-byte dossier.json`);
} catch (err) {
  // The grader hides a run's output, so this message is for the local run:
  // it names the first refusal buildDossier met, with the cap it broke.
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
