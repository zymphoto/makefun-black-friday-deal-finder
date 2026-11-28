// DealHound's hand-in program (Node 22, standard library only): the site is
// this directory's app/ folder — plain static files a browser opens at
// app/index.html (ES modules, CSS, no build step, no network loads), its 17
// deals held in its own app/deals.js, each price checked 2026-11-28 against
// the store or a deals roundup that names it. The program copies app/ and
// screenshots/ from beside this file to /output and writes /output/dossier.json
// with the vendored make.fun library, which the scorer rebuilds and compares
// byte for byte — so vendor/makefun-frontend.ts stays exactly as the kit ships it.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The umask below is deliberate: the grader may run this program as a user
// that does not own a pre-created /output, so every file it writes must come
// out world-readable (0644) without any chmod call that could fail.

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

process.umask(0o022);
mkdirSync(out, { recursive: true });
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's own caps (see the kit's reference/gate.json): at most 4
// screenshots, each at most 256 KiB; app/ at most 993 files and directories
// and 16 MiB in all. The dossier text is capped at 160 KiB by buildDossier.
// Written with mode 0644 so the grader can read it whoever runs this program.
writeFileSync(
  join(out, "dossier.json"),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
  { encoding: "utf8", mode: 0o644 },
);
