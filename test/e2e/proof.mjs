// End-to-end proof: the built extension in real Chromium, driven only through document.modelContext.
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { TOOL_NAMES } from '../../src/constants.js';
import { listedNames } from './call.js';
import { checks } from './checks.js';
import { CHROMIUM_ARGS, OUTLOOK_URL, POLL_MS, PROFILE_PREFIX, ROUTE_GLOB, TOOLS_WAIT_MS } from './constants.js';
import { fixturePage } from './fixture.js';

async function waitForTools(page) {
  const end = Date.now() + TOOLS_WAIT_MS;
  let names = [];
  while (Date.now() < end) {
    names = await listedNames(page);
    if (TOOL_NAMES.every((n) => names.includes(n))) break;
    await page.waitForTimeout(POLL_MS);
  }
  return names;
}

async function main() {
  const profile = mkdtempSync(join(tmpdir(), PROFILE_PREFIX));
  const context = await chromium.launchPersistentContext(profile, { channel: 'chromium', headless: true, args: CHROMIUM_ARGS });
  const results = new Map();
  try {
    await context.route(ROUTE_GLOB, (route) => route.fulfill({ contentType: 'text/html', body: fixturePage }));
    const page = await context.newPage();
    await page.goto(OUTLOOK_URL);
    const listed = await waitForTools(page);
    for (const name of TOOL_NAMES) {
      const failures = [];
      if (!listed.includes(name)) failures.push('not listed by getTools()');
      else {
        const expect = (ok, what) => ok || failures.push(what);
        try {
          await checks[name](page, expect);
        } catch (error) {
          failures.push(`threw: ${error.message}`);
        }
      }
      results.set(name, failures);
    }
  } finally {
    await context.close();
    rmSync(profile, { recursive: true, force: true });
  }
  for (const [name, failures] of results) {
    console.log(`${failures.length ? 'NOT PROVED' : 'PROVED    '} ${name}${failures.length ? `  (${failures.join('; ')})` : ''}`);
  }
  return [...results.values()].every((f) => f.length === 0);
}

main().then(
  (ok) => process.exit(ok ? 0 : 1),
  (error) => {
    console.error(error);
    process.exit(1);
  },
);
