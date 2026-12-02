import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TOOL_NAMES } from '../src/constants.js';
import { TOOLS, registerTools } from '../src/register.js';

describe('registerTools', () => {
  it('is a silent no-op without a registry', async () => {
    expect(await registerTools(undefined)).toEqual([]);
    expect(await registerTools({})).toEqual([]);
  });
  it('registers every tool with the signal', async () => {
    const registerTool = vi.fn(async () => undefined);
    const signal = new AbortController().signal;
    expect(await registerTools({ registerTool }, signal)).toEqual(TOOL_NAMES);
    expect(registerTool).toHaveBeenCalledTimes(7);
    expect(registerTool.mock.calls.every(([, options]) => options.signal === signal)).toBe(true);
  });
  it('keeps going when one tool is refused, even by a throw', async () => {
    const registerTool = vi.fn((tool) => {
      if (tool.name === 'search') throw new Error('duplicate');
      return tool.name === 'describe' ? Promise.reject(new Error('no')) : undefined;
    });
    const names = await registerTools({ registerTool }, undefined);
    expect(names).toEqual(TOOL_NAMES.filter((n) => n !== 'search' && n !== 'describe'));
  });
});

describe('tool definitions', () => {
  it.each(TOOLS.map((t) => [t.name, t]))('%s is well formed', (_name, tool) => {
    expect(tool.name).toMatch(/^[A-Za-z0-9_.-]{1,128}$/);
    expect(tool.description.length).toBeGreaterThan(20);
    expect(tool.inputSchema.type).toBe('object');
    expect(typeof tool.execute).toBe('function');
  });
  it('has no send tool', () => {
    expect(TOOL_NAMES.some((n) => /send/i.test(n))).toBe(false);
  });
});

describe('content script', () => {
  beforeEach(() => vi.resetModules());
  it('registers on load and aborts on a real pagehide only', async () => {
    const registerTool = vi.fn(async () => undefined);
    document.modelContext = { registerTool };
    await import('../src/content.js');
    await vi.waitFor(() => expect(registerTool).toHaveBeenCalledTimes(7));
    const signal = registerTool.mock.calls[0][1].signal;
    window.dispatchEvent(Object.assign(new Event('pagehide'), { persisted: true }));
    expect(signal.aborted).toBe(false);
    window.dispatchEvent(Object.assign(new Event('pagehide'), { persisted: false }));
    expect(signal.aborted).toBe(true);
    delete document.modelContext;
  });
  it('does nothing when the flag is off', async () => {
    delete document.modelContext;
    await expect(import('../src/content.js')).resolves.toBeDefined();
  });
});
