// Lantern Tide — hand-in program.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's buildDossier. Deterministic: same repo in,
// byte-identical dossier out. Writes only inside the output directory.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outputDir, { recursive: true });
for (const part of ['game', 'screenshots']) {
  rmSync(join(outputDir, part), { recursive: true, force: true });
  cpSync(join(repoRoot, part), join(outputDir, part), { recursive: true });
}
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  }),
);
console.log('Lantern Tide handed in: game/ + screenshots/ + dossier.json -> ' + outputDir);
