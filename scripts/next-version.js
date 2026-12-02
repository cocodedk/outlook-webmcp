// Prints the next release tag from the tag list on stdin (one tag per line).
// Usage: git tag --list | node scripts/next-version.js <bump> <manifest-version>
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { BUMPS, SEMVER_TAG, TAG_PREFIX } from './constants.js';

export function latestVersion(tags) {
  const found = tags
    .map((t) => SEMVER_TAG.exec(t.trim()))
    .filter(Boolean)
    .map((m) => [Number(m[1]), Number(m[2]), Number(m[3])]);
  found.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]);
  return found.at(-1) ?? null;
}

export function nextVersion(tags, bump, manifestVersion) {
  if (!BUMPS.includes(bump)) throw new Error(`Unknown bump: ${bump}`);
  const latest = latestVersion(tags);
  if (!latest) return manifestVersion;
  const [major, minor, patch] = latest;
  if (bump === 'major') return `${major + 1}.0.0`;
  if (bump === 'minor') return `${major}.${minor + 1}.0`;
  return `${major}.${minor}.${patch + 1}`;
}

export function tagFor(version) {
  return `${TAG_PREFIX}${version}`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [bump, manifestVersion] = process.argv.slice(2);
  const tags = readFileSync(0, 'utf8').split('\n');
  console.log(tagFor(nextVersion(tags, bump, manifestVersion)));
}
