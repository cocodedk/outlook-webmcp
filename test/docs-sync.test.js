import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { TOOL_NAMES } from '../src/constants.js';

const DOCS = ['website/index.html', 'website/llms.txt', 'skills/outlook-webmcp/SKILL.md', 'README.md'];

describe.each(DOCS)('%s', (path) => {
  const text = readFileSync(path, 'utf8');
  it('mentions every tool name', () => {
    for (const name of TOOL_NAMES) expect(text).toContain(name);
  });
});
