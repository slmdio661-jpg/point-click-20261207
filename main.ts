/**
 * Midnight Pawnshop v2 (《深夜当铺 · 听雨典当行》)
 * Deterministic submission packager for Node 22.
 * Copies `game/` and `screenshots/` into the target output directory,
 * then builds and writes `dossier.json` via `./vendor/makefun-game.ts`.
 */

import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

const SUBMISSION_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function resolveEntryRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

function resolveOutputDirectory(): string {
  const configured = process.env.MAKEFUN_OUTPUT_DIR?.trim();
  return resolve(configured && configured.length > 0 ? configured : '/output');
}

function mirrorDirectory(sourceDir: string, destinationDir: string): void {
  if (!existsSync(sourceDir)) {
    throw new Error(`Required directory missing: ${sourceDir}`);
  }
  rmSync(destinationDir, { recursive: true, force: true });
  mkdirSync(dirname(destinationDir), { recursive: true });
  cpSync(sourceDir, destinationDir, { recursive: true, force: true });
}

function formatDossierFailure(err: DossierError): string {
  const capLabel = err.limit ? `cap=${err.limit}` : 'invalid-input';
  return `[midnight-pawnshop-v2] dossier rejected (${capLabel}): ${err.message}`;
}

function packageSubmission(): void {
  const rootDir = resolveEntryRoot();
  const outDir = resolveOutputDirectory();
  mkdirSync(outDir, { recursive: true });

  mirrorDirectory(join(rootDir, 'game'), join(outDir, 'game'));
  mirrorDirectory(join(rootDir, 'screenshots'), join(outDir, 'screenshots'));

  const dossierPath = join(outDir, 'dossier.json');
  rmSync(dossierPath, { force: true });

  const dossierBytes = buildDossier(outDir, SUBMISSION_CAPS);
  writeFileSync(dossierPath, dossierBytes);
}

try {
  packageSubmission();
} catch (err: unknown) {
  if (err instanceof DossierError) {
    process.stderr.write(`${formatDossierFailure(err)}\n`);
  } else if (err instanceof Error) {
    process.stderr.write(`[midnight-pawnshop-v2] packaging error: ${err.message}\n`);
  } else {
    process.stderr.write(`[midnight-pawnshop-v2] unexpected failure: ${String(err)}\n`);
  }
  process.exit(1);
}
