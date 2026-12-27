import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, basename } from 'node:path';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

await mkdir(outputDir, { recursive: true });

for (const name of await readdir(inputDir)) {
  if (!name.endsWith('.in')) continue;

  const inputPath = join(inputDir, name);
  const input = await readFile(inputPath);
  const output = normalize(input);
  await writeFile(join(outputDir, `${basename(name, '.in')}.out`), output);
}

function normalize(buffer: Buffer): Buffer {
  let read = 0;
  let write = 0;
  let lineHasContent = false;
  let pendingSpace = false;

  while (read < buffer.length) {
    const byte = buffer[read++];

    if (byte === 0x20 || byte === 0x09) {
      if (lineHasContent) pendingSpace = true;
      continue;
    }

    if (byte === 0x0a) {
      pendingSpace = false;
      buffer[write++] = byte;
      lineHasContent = false;
      continue;
    }

    if (pendingSpace) {
      buffer[write++] = 0x20;
      pendingSpace = false;
    }
    buffer[write++] = byte;
    lineHasContent = true;
  }

  // Any pending whitespace is trailing whitespace on the final line.
  pendingSpace = false;
  return buffer.subarray(0, write);
}
