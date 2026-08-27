/*!
 * Copyright (c) 2025 PLANKA Software GmbH
 * Licensed under the Fair Use License: https://github.com/plankanban/planka/blob/master/LICENSE.md
 */

/*
 * Generates .br and .gz siblings for compressible build artifacts so the
 * server can serve precompressed responses without paying CPU per request.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';

const distPath = process.argv[2] || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');

const COMPRESSIBLE_EXTENSIONS = new Set([
  '.js',
  '.mjs',
  '.css',
  '.html',
  '.ejs',
  '.svg',
  '.json',
  '.txt',
  '.map',
  '.webmanifest',
  '.ttf',
  '.eot',
  '.ico',
]);

const MIN_SIZE = 1024;

const walk = (dir) => {
  const dirents = fs.readdirSync(dir, { withFileTypes: true });

  return dirents.flatMap((dirent) => {
    const fullPath = path.join(dir, dirent.name);
    return dirent.isDirectory() ? walk(fullPath) : [fullPath];
  });
};

let compressed = 0;

walk(distPath).forEach((filePath) => {
  const extension = path.extname(filePath).toLowerCase();

  if (!COMPRESSIBLE_EXTENSIONS.has(extension)) {
    return;
  }

  const content = fs.readFileSync(filePath);

  if (content.length < MIN_SIZE) {
    return;
  }

  const brotli = zlib.brotliCompressSync(content, {
    params: {
      [zlib.constants.BROTLI_PARAM_QUALITY]: 11,
      [zlib.constants.BROTLI_PARAM_SIZE_HINT]: content.length,
    },
  });

  const gzip = zlib.gzipSync(content, {
    level: 9,
  });

  if (brotli.length < content.length) {
    fs.writeFileSync(`${filePath}.br`, brotli);
  }

  if (gzip.length < content.length) {
    fs.writeFileSync(`${filePath}.gz`, gzip);
  }

  compressed += 1;
});

console.log(`Precompressed ${compressed} files in ${distPath}`); // eslint-disable-line no-console
