// Whitespace Squeezer: collapse runs of spaces/tabs to one space and trim
// each line, preserving every LF and every other byte exactly.
// One pass over the input bytes; a blank run after line content only sets a
// pending-space flag, emitted if more content follows on the same line.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const file = readdirSync(inDir)[0];
const buf = readFileSync(inDir + '/' + file);
const out = Buffer.allocUnsafe(buf.length);
let o = 0;
// state: 0 = line start (only blanks so far), 1 = in content,
// 2 = blank run after content (one space owed if content follows).
// Benchmarked faster than flag pairs, slice copying, and regex passes.
let state = 0;
for (let i = 0; i < buf.length; i++) {
  const b = buf[i];
  if (b !== 32 && b !== 9 && b !== 10) {
    if (state === 2) out[o++] = 32;
    state = 1;
    out[o++] = b;
  } else if (b === 10) {
    state = 0;
    out[o++] = 10;
  } else if (state === 1) {
    state = 2;
  }
}
writeFileSync(outDir + '/' + file.slice(0, -3) + '.out', out.subarray(0, o));
