// Zero Balance — a zero-based household budget site, handed in by main.ts.
//
// The site itself is plain static files under app/: one HTML shell, a
// stylesheet, and small ES modules with one job each (data, state, charts,
// calculators, views, router). Nothing it runs or shows is fetched from the
// network, so any static server can host app/ as its root.
//
// This program is the hand-in step: it copies app/ and screenshots/ from
// next to this file into the output directory and writes dossier.json there,
// using the vendored make.fun library to build the dossier. The grader runs
// it twice and requires both runs to write identical bytes; outside the
// grader, MAKEFUN_OUTPUT_DIR stands in for /output.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts
//
// vendor/makefun-frontend.ts must stay exactly as the kit shipped it: the
// scorer rebuilds the dossier with its own copy and compares byte for byte.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });

const shotsDir = join(outputDir, "screenshots");
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), shotsDir, { recursive: true });
}

// Caps from the gate (see the kit's RULES.txt): at most 4 screenshots, each
// at most 256 KiB; app/ at most 993 files/dirs and 16 MiB. The dossier text
// itself is capped at 160 KiB by buildDossier.
writeFileSync(
  join(outputDir, "dossier.json"),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
