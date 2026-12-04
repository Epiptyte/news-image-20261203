// news-image-20261203 — entry program.
//
// The entry is a single image, entry.png, drawn in advance from the
// verified world news of Thursday 3 December 2026. This program copies
// that image to the output directory the grader provides, so the two
// graded runs write byte-identical output.
//
// The copy is checked against the competition's gate limits before it
// is written: a whole PNG of at most 1 MiB and at most 1024 by 1024
// pixels. A file outside those limits is reported on stderr and the
// program exits non-zero instead of shipping a bad entry.
import { copyFileSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 1048576;
const MAX_DIMENSION = 1024;

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");

// Gate check: PNG signature, size cap, and dimensions from the IHDR.
const bytes = readFileSync(source);
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!bytes.subarray(0, 8).equals(pngSignature)) {
  console.error("entry.png is not a PNG file");
  process.exit(1);
}
if (statSync(source).size > MAX_BYTES) {
  console.error(`entry.png is over the 1 MiB gate limit (${statSync(source).size} bytes)`);
  process.exit(1);
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
  console.error(`entry.png is ${width}x${height}, over the 1024x1024 gate limit`);
  process.exit(1);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
copyFileSync(source, join(outDir, "entry.png"));
console.error(`wrote ${width}x${height} entry.png (${statSync(source).size} bytes)`);
