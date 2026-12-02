import { describe, expect, it } from 'vitest';
import { latestVersion, nextVersion, tagFor } from '../scripts/next-version.js';
import { stampJson } from '../scripts/stamp-version.js';

const TAGS = ['v0.9.0', 'v0.10.0', 'v0.2.1', 'v2-beta', 'vlatest', 'v1.0.0-rc1', 'foo'];

describe('latestVersion', () => {
  it('sorts by version, not lexically, and ignores non-SemVer tags', () => {
    expect(latestVersion(TAGS)).toEqual([0, 10, 0]);
  });
  it('returns null without release tags', () => {
    expect(latestVersion(['', 'v2-beta'])).toBeNull();
  });
});

describe('nextVersion', () => {
  it('uses the manifest version as the first release', () => {
    expect(nextVersion([], 'minor', '0.1.0')).toBe('0.1.0');
  });
  it('bumps patch, minor and major', () => {
    expect(nextVersion(TAGS, 'patch', '0.1.0')).toBe('0.10.1');
    expect(nextVersion(TAGS, 'minor', '0.1.0')).toBe('0.11.0');
    expect(nextVersion(TAGS, 'major', '0.1.0')).toBe('1.0.0');
  });
  it('rejects an unknown bump', () => {
    expect(() => nextVersion(TAGS, 'huge', '0.1.0')).toThrow('Unknown bump');
  });
  it('builds the tag name', () => {
    expect(tagFor('1.2.3')).toBe('v1.2.3');
  });
});

describe('stampJson', () => {
  it('replaces only the version and keeps a trailing newline', () => {
    const out = stampJson('{"name":"x","version":"0.1.0"}', '1.2.3');
    expect(JSON.parse(out)).toEqual({ name: 'x', version: '1.2.3' });
    expect(out.endsWith('\n')).toBe(true);
  });
  it('rejects a malformed version', () => {
    expect(() => stampJson('{}', '1.2')).toThrow('Not a version');
  });
});
