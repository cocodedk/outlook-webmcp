import { describe, expect, it, vi } from 'vitest';
import { searchTool } from '../src/tools/search.js';
import { CANCELLED, LIMITS } from '../src/constants.js';
import { listHtml, searchHtml } from './fixtures/outlook.js';
import { setup, show } from './helpers.js';

setup();

describe('search', () => {
  it('types the query, presses Enter and waits for search mode', async () => {
    show(searchHtml);
    const box = document.getElementById('topSearchInput');
    const keys = [];
    show(listHtml(1));
    box.addEventListener('keydown', (e) => {
      keys.push([e.key, e.keyCode, e.bubbles]);
      show('<button aria-label="Exit search"></button>');
      document.querySelector('[data-convid]').setAttribute('aria-label', 'results');
    });
    expect(await searchTool.execute({ query: '  invoice  ' })).toEqual({ ok: true, query: 'invoice' });
    expect(box.value).toBe('invoice');
    expect(keys).toEqual([['Enter', 13, true]]);
  });
  it('answers with a note when search is on but the list looks the same', async () => {
    vi.useFakeTimers();
    show(searchHtml + '<button aria-label="Exit search"></button>');
    const pending = searchTool.execute({ query: 'x' });
    await vi.advanceTimersByTimeAsync(10000);
    expect(await pending).toMatchObject({ ok: true, note: expect.stringMatching(/did not change/) });
  });
  it('stops waiting when the call is cancelled', async () => {
    show(searchHtml);
    const controller = new AbortController();
    const pending = searchTool.execute({ query: 'x' }, { signal: controller.signal });
    controller.abort();
    expect(await pending).toEqual({ ok: false, error: CANCELLED });
  });
  it('clips the query', async () => {
    vi.useFakeTimers();
    show(searchHtml + '<button aria-label="Exit search"></button>');
    const pending = searchTool.execute({ query: 'a'.repeat(LIMITS.MAX_QUERY_CHARS + 10) });
    await vi.advanceTimersByTimeAsync(10000);
    const answer = await pending;
    expect(answer.query).toHaveLength(LIMITS.MAX_QUERY_CHARS);
  });
  it.each([[undefined], [{ query: '  ' }], [{ query: 7 }]])('refuses %j', async (input) => {
    show(searchHtml);
    expect(await searchTool.execute(input)).toMatchObject({ ok: false });
  });
  it('refuses without a search box', async () => {
    expect(await searchTool.execute({ query: 'x' })).toMatchObject({ ok: false, error: expect.stringMatching(/search box/) });
  });
  it('refuses when the box does not keep the typed text', async () => {
    show(searchHtml);
    document.execCommand = vi.fn(() => false);
    expect(await searchTool.execute({ query: 'x' })).toMatchObject({ ok: false, error: expect.stringMatching(/search text/) });
  });
  it('counts an earlier search only when the list changes in this call', async () => {
    show(searchHtml + '<button aria-label="Exit search"></button>' + listHtml(1));
    document.getElementById('topSearchInput').addEventListener('keydown', () => document.querySelector('[data-convid]').setAttribute('aria-label', 'results'));
    expect(await searchTool.execute({ query: 'x' })).toEqual({ ok: true, query: 'x' });
  });
  it('answers with a note when search starts but the list looks the same', async () => {
    vi.useFakeTimers();
    show(searchHtml);
    document.getElementById('topSearchInput').addEventListener('keydown', () => show('<button aria-label="Exit search"></button>'));
    const pending = searchTool.execute({ query: 'x' });
    await vi.advanceTimersByTimeAsync(10000);
    expect(await pending).toMatchObject({ ok: true, note: expect.stringMatching(/did not change/) });
  });
  it('refuses when search mode never starts', async () => {
    vi.useFakeTimers();
    show(searchHtml);
    const pending = searchTool.execute({ query: 'x' });
    await vi.advanceTimersByTimeAsync(10000);
    expect(await pending).toMatchObject({ ok: false, error: expect.stringMatching(/in time/) });
  });
});
