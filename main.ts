import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyDirectoryClean(srcDir: string, destDir: string, label: string): void {
  if (!existsSync(srcDir)) {
    throw new Error(`Missing required directory: ${label} (${srcDir})`);
  }
  rmSync(destDir, { recursive: true, force: true });
  cpSync(srcDir, destDir, {
    recursive: true,
    dereference: false,
    preserveTimestamps: false,
  });
}

function packageEntry(): void {
  const entryRoot = dirname(fileURLToPath(import.meta.url));
  const rawOut = process.env.MAKEFUN_OUTPUT_DIR;
  const outputDir = resolve(rawOut && rawOut.trim() !== '' ? rawOut : '/output');

  mkdirSync(outputDir, { recursive: true });

  const srcGame = join(entryRoot, 'game');
  const srcShots = join(entryRoot, 'screenshots');
  const destGame = join(outputDir, 'game');
  const destShots = join(outputDir, 'screenshots');

  copyDirectoryClean(srcGame, destGame, 'game/');
  copyDirectoryClean(srcShots, destShots, 'screenshots/');

  const dossierBytes = buildDossier(outputDir, GATE_CAPS);
  const dossierPath = join(outputDir, 'dossier.json');
  writeFileSync(dossierPath, dossierBytes);
}

try {
  packageEntry();
} catch (err) {
  if (err instanceof DossierError) {
    const capNote = err.limit ? ` [cap: ${err.limit}]` : '';
    process.stderr.write(`Dossier packaging refused${capNote}: ${err.message}\n`);
  } else if (err instanceof Error) {
    process.stderr.write(`Packaging failed: ${err.message}\n`);
  } else {
    process.stderr.write(`Packaging failed: ${String(err)}\n`);
  }
  process.exit(1);
}
