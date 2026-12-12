// TIDECRAFT — Make.fun entry packager (Node 22, standard library only).
// Copies the static browser game (game/) and maker screenshots (screenshots/) into
// MAKEFUN_OUTPUT_DIR (or /output in the grader) and writes a deterministic dossier.json.

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDirectoryClean(sourceDir: string, targetDir: string): void {
  if (existsSync(targetDir)) {
    rmSync(targetDir, { recursive: true, force: true });
  }
  mkdirSync(targetDir, { recursive: true });
  if (existsSync(sourceDir)) {
    cpSync(sourceDir, targetDir, { recursive: true });
  }
}

function packageEntry(): void {
  mkdirSync(outputDir, { recursive: true });
  copyDirectoryClean(join(repoRoot, 'game'), join(outputDir, 'game'));
  copyDirectoryClean(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));

  try {
    const dossierPayload = buildDossier(outputDir, GATE_CAPS);
    writeFileSync(join(outputDir, 'dossier.json'), dossierPayload);
  } catch (error) {
    if (error instanceof DossierError) {
      console.error(`TIDECRAFT dossier rejected: ${error.message}`);
      process.exitCode = 1;
      return;
    }
    throw error;
  }
}

packageEntry();
