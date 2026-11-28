// Build step for The Friday Cut, a black-friday-deal-finder-01 entry.
// Node 22, standard library only, no network, fully deterministic: run it
// twice and the output is byte-identical.
//
// What it does: copy app/ and screenshots/ from beside this file into the
// output directory, then write output/dossier.json with the vendored
// make.fun library (vendor/makefun-frontend.ts — leave it untouched; the
// scorer rebuilds the dossier with its own copy and compares byte for byte).
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's caps: text is capped at 160 KiB; the others refuse an entry
// the scorer would refuse (more than 4 screenshots or one over 256 KiB;
// more than 993 files/directories in app/ or 16 MiB of app files).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
