// Stamps a version into manifest.json and package.json (the release workflow commits the result on a detached HEAD).
// Usage: node scripts/stamp-version.js <version>
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { JSON_INDENT, SEMVER_TAG, VERSIONED_FILES } from './constants.js';
import { tagFor } from './next-version.js';

export function stampJson(text, version) {
  if (!SEMVER_TAG.test(tagFor(version))) throw new Error(`Not a version: ${version}`);
  const data = JSON.parse(text);
  data.version = version;
  return `${JSON.stringify(data, null, JSON_INDENT)}\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const version = process.argv[2];
  for (const path of VERSIONED_FILES) {
    writeFileSync(path, stampJson(readFileSync(path, 'utf8'), version));
  }
}
