// Turkey Run v2 — hand-in program. Copies game/ and screenshots/ to the output
// directory (or $MAKEFUN_OUTPUT_DIR) and writes dossier.json with buildDossier
// from vendor/makefun-game.ts. Node 22 standard library only; deterministic.
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Clean the output directory's CONTENTS only — never remove outDir itself:
// in the grader /output is a mounted Docker volume and rmdir on the mount
// point throws EBUSY ("Device or resource busy").
if (existsSync(outDir)) {
  for (const entry of readdirSync(outDir)) {
    rmSync(join(outDir, entry), { recursive: true, force: true });
  }
}
mkdirSync(outDir, { recursive: true });

const gameSrc = join(repoRoot, 'game');
const shotsSrc = join(repoRoot, 'screenshots');
if (!existsSync(gameSrc)) throw new Error('game/ directory missing in repository');
if (!existsSync(shotsSrc)) throw new Error('screenshots/ directory missing in repository');

cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });

writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  }),
);
