import { describe, expect, it, vi } from 'vitest';
import { describeTool } from '../src/tools/describe.js';
import { listFoldersTool, openFolderTool } from '../src/tools/folders.js';
import { listMessagesTool, readMessageTool } from '../src/tools/messages.js';
import { CANCELLED, HIDDEN_TAB_NOTE, LIMITS, TAB_HIDDEN, TOOL_NAMES } from '../src/constants.js';
import { listHtml, paneHtml, treeHtml } from './fixtures/outlook.js';
import { setup, show } from './helpers.js';

setup();

describe('describe', () => {
  it('reports an empty page', async () => {
    expect(await describeTool.execute()).toEqual({
      ok: true, folder: null, readingPaneShowsMessage: false, composeOpen: false, searchActive: false, tools: TOOL_NAMES,
    });
  });
  it('reports folder, pane, compose and search', async () => {
    show(treeHtml + paneHtml() + '<div contenteditable="true" aria-label="To"></div><button aria-label="Exit search"></button>');
    expect(await describeTool.execute()).toMatchObject({
      folder: 'Inbox', readingPaneShowsMessage: true, composeOpen: true, searchActive: true,
    });
  });
});

describe('folders', () => {
  it('lists unique folders with counts parsed from the title', async () => {
    show(treeHtml);
    expect((await listFoldersTool.execute()).folders).toEqual([
      { name: 'Inbox', items: 1012, unread: 3 },
      { name: 'Drafts', items: 0, unread: 0 },
      { name: 'Archive', items: null, unread: null },
      { name: 'Sent Items', items: null, unread: null },
    ]);
  });
  it('opens a folder by exact name and waits for the list to refresh', async () => {
    show(treeHtml + listHtml(1));
    const drafts = document.querySelectorAll('[role=treeitem]')[1];
    const click = vi.fn(() =>
      setTimeout(() => {
        drafts.setAttribute('aria-selected', 'true');
        document.querySelector('[data-convid]').setAttribute('aria-label', 'new');
      }, 300),
    );
    drafts.addEventListener('click', click);
    expect(await openFolderTool.execute({ name: 'Drafts' })).toEqual({ ok: true, folder: 'Drafts' });
    expect(click).toHaveBeenCalledOnce();
    expect(document.querySelector('[data-convid]').getAttribute('aria-label')).toBe('new');
  });
  it('does not wait when the folder is already open', async () => {
    show(treeHtml + listHtml(1));
    expect(await openFolderTool.execute({ name: 'Inbox' })).toEqual({ ok: true, folder: 'Inbox' });
  });
  it('refuses when the list never refreshes and the folder is not selected', async () => {
    vi.useFakeTimers();
    show(treeHtml + listHtml(1));
    const pending = openFolderTool.execute({ name: 'Drafts' });
    await vi.advanceTimersByTimeAsync(10000);
    expect(await pending).toMatchObject({ ok: false, error: expect.stringMatching(/in time/) });
  });
  it('refuses when the list changes but the folder is not selected', async () => {
    vi.useFakeTimers();
    show(treeHtml + listHtml(1));
    const drafts = document.querySelectorAll('[role=treeitem]')[1];
    drafts.addEventListener('click', () => document.querySelector('[data-convid]').setAttribute('aria-label', 'unrelated refresh'));
    const pending = openFolderTool.execute({ name: 'Drafts' });
    await vi.advanceTimersByTimeAsync(10000);
    expect(await pending).toMatchObject({ ok: false, error: expect.stringMatching(/in time/) });
  });
  it('answers with a note when the folder is selected but the list looks the same', async () => {
    vi.useFakeTimers();
    show(treeHtml + listHtml(1));
    const drafts = document.querySelectorAll('[role=treeitem]')[1];
    drafts.addEventListener('click', () => drafts.setAttribute('aria-selected', 'true'));
    const pending = openFolderTool.execute({ name: 'Drafts' });
    await vi.advanceTimersByTimeAsync(10000);
    expect(await pending).toMatchObject({ ok: true, folder: 'Drafts', note: expect.stringMatching(/did not change/) });
  });
  it('stops waiting when the call is cancelled', async () => {
    show(treeHtml + listHtml(1));
    const controller = new AbortController();
    const pending = openFolderTool.execute({ name: 'Drafts' }, { signal: controller.signal });
    controller.abort();
    expect(await pending).toEqual({ ok: false, error: CANCELLED });
  });
  it.each([[undefined], [{}], [{ name: 5 }], [{ name: 'draft' }], [{ name: 'a[b' }]])('refuses %j and lists the names', async (input) => {
    show(treeHtml);
    const answer = await openFolderTool.execute(input);
    expect(answer).toMatchObject({ ok: false, folders: ['Inbox', 'Drafts', 'Archive', 'Sent Items'] });
  });
});

describe('list_messages', () => {
  it('returns visible rows with id, summary and selected', async () => {
    show(listHtml(2));
    document.querySelector('[data-convid=conv-2]').setAttribute('aria-selected', 'true');
    expect((await listMessagesTool.execute({})).messages).toEqual([
      { id: 'conv-1', summary: 'Alice 1; Subject 1; 10:00; Preview text', selected: false },
      { id: 'conv-2', summary: 'Alice 2; Subject 2; 10:01; Preview text', selected: true },
    ]);
  });
  it('says why the list is empty when the tab is in the background', async () => {
    vi.spyOn(document, 'visibilityState', 'get').mockReturnValue(TAB_HIDDEN);
    expect(await listMessagesTool.execute({})).toEqual({ ok: true, messages: [], note: HIDDEN_TAB_NOTE });
    show(listHtml(1));
    expect(await listMessagesTool.execute({})).not.toHaveProperty('note');
    vi.restoreAllMocks();
  });
  it('adds no note for an empty list in a visible tab', async () => {
    expect(await listMessagesTool.execute({})).toEqual({ ok: true, messages: [] });
  });
  it('honours limit and caps it', async () => {
    show(listHtml(LIMITS.MAX_MESSAGES + 5));
    expect((await listMessagesTool.execute({ limit: 2 })).messages).toHaveLength(2);
    expect((await listMessagesTool.execute({ limit: 9999 })).messages).toHaveLength(LIMITS.MAX_MESSAGES);
    expect((await listMessagesTool.execute({ limit: 'x' })).messages).toHaveLength(LIMITS.MAX_MESSAGES);
    expect((await listMessagesTool.execute('junk')).messages).toHaveLength(LIMITS.MAX_MESSAGES);
  });
  it('returns ids clipped to the limit read_message uses, so every listed id can be opened', async () => {
    const long = 'x'.repeat(LIMITS.MAX_ID_CHARS + 50);
    show('<div role="listbox" aria-label="Message list"><div role="option" data-convid="' + long + '" aria-label="a"></div></div>' + paneHtml(1));
    const [{ id }] = (await listMessagesTool.execute({})).messages;
    expect(id).toHaveLength(LIMITS.MAX_ID_CHARS);
    document.querySelector('[role=option]').setAttribute('aria-selected', 'true');
    expect((await readMessageTool.execute({ id })).ok).toBe(true);
  });
  it('is read only and marks content untrusted', () => {
    expect(listMessagesTool.annotations).toEqual({ readOnlyHint: true, untrustedContentHint: true });
  });
});

describe('read_message', () => {
  it('has no readOnlyHint and warns about unread mail', () => {
    expect(readMessageTool.annotations).toEqual({ untrustedContentHint: true });
    expect(readMessageTool.description).toMatch(/marks it as read/);
  });
  it.each([[undefined], [{ id: 'nope' }], [{ id: '' }], [{ id: 'conv-1"] x' }]])('refuses %j', async (input) => {
    show(listHtml());
    expect(await readMessageTool.execute(input)).toMatchObject({ ok: false });
  });
  it('clicks the row, waits for the new pane and returns the thread', async () => {
    show(listHtml() + '<div id="host"></div>');
    const host = document.getElementById('host');
    host.innerHTML = paneHtml(1);
    const row = document.querySelector('[data-convid=conv-2]');
    row.addEventListener('click', () => setTimeout(() => { host.innerHTML = paneHtml(2); }, 300));
    const answer = await readMessageTool.execute({ id: 'conv-2' });
    expect(answer).toEqual({
      ok: true,
      subject: 'Subject 2',
      messages: [
        { from: 'Alice 2', to: 'To: bob@example.com', date: 'Mon 12/2/2026 9:00 AM', body: 'Hello Bob.\nBody 2' },
        { from: 'Carol (plain)', to: '', date: '', body: '' },
      ],
    });
  });
  it('keeps each body with its own message when a collapsed message comes first', async () => {
    const pane = `<div role="main" aria-label="Reading Pane">
      <span role="heading" id="C_SUBJECT">Thread</span>
      <div id="m1"><div role="heading" id="M1_FROM">Old Sender</div></div>
      <div id="m2">
        <div role="heading" id="M2_FROM"><span role="button" aria-label="From: New Sender">New Sender</span></div>
        <div role="heading" id="M2_TO">To: bob@example.com</div>
        <div role="heading" data-testid="SentReceivedSavedTime">Tue 9:00 AM</div>
        <div role="document" aria-label="Message body">Fresh body</div>
      </div></div>`;
    show(listHtml() + pane);
    document.querySelector('[data-convid=conv-1]').setAttribute('aria-selected', 'true');
    expect((await readMessageTool.execute({ id: 'conv-1' })).messages).toEqual([
      { from: 'Old Sender', to: '', date: '', body: '' },
      { from: 'New Sender', to: 'To: bob@example.com', date: 'Tue 9:00 AM', body: 'Fresh body' },
    ]);
  });
  it('accepts a pane already showing the selected row', async () => {
    show(listHtml() + paneHtml(1));
    document.querySelector('[data-convid=conv-1]').setAttribute('aria-selected', 'true');
    expect((await readMessageTool.execute({ id: 'conv-1' })).subject).toBe('Subject 1');
  });
  it('clips long bodies', async () => {
    show(listHtml() + paneHtml(1));
    document.querySelector('[data-convid=conv-1]').setAttribute('aria-selected', 'true');
    document.querySelector('[aria-label="Message body"]').textContent = 'x'.repeat(LIMITS.MAX_BODY_CHARS + 50);
    expect((await readMessageTool.execute({ id: 'conv-1' })).messages[0].body).toHaveLength(LIMITS.MAX_BODY_CHARS);
  });
  it('gives up when the pane never shows the message', async () => {
    vi.useFakeTimers();
    show(listHtml());
    const pending = readMessageTool.execute({ id: 'conv-1' });
    await vi.advanceTimersByTimeAsync(20000);
    expect(await pending).toMatchObject({ ok: false, error: expect.stringMatching(/did not show/) });
  });
  it('does not accept a stale pane for a row that was not open', async () => {
    vi.useFakeTimers();
    show(listHtml() + paneHtml(1));
    const pending = readMessageTool.execute({ id: 'conv-1' });
    await vi.advanceTimersByTimeAsync(20000);
    expect((await pending).ok).toBe(false);
  });
});
