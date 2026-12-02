import { describe, expect, it, vi } from 'vitest';
import { composeDraftTool } from '../src/tools/compose.js';
import { CANCELLED, LIMITS, WAIT } from '../src/constants.js';
import { composeHtml, newMailHtml } from './fixtures/outlook.js';
import { setup, show } from './helpers.js';
import { compose, opens, pickRecipients } from './compose-helpers.js';

setup();

describe('compose_draft failures', () => {
  it('refuses when the draft never opens', async () => {
    vi.useFakeTimers();
    show(newMailHtml);
    const pending = composeDraftTool.execute({ to: ['a@example.com'] });
    await vi.advanceTimersByTimeAsync(20000);
    expect(await pending).toMatchObject({ error: expect.stringMatching(/in time/) });
  });
  it('refuses cc when the draft has no Cc field', async () => {
    show(newMailHtml);
    opens('<div contenteditable="true" aria-label="To"></div>');
    expect(await compose({ to: ['a@example.com'], cc: ['c@example.com'] })).toMatchObject({ error: expect.stringMatching(/Cc/) });
    expect(document.execCommand).not.toHaveBeenCalled();
    expect(document.querySelector('[aria-label=To]')).not.toBeNull();
  });
  it('mentions the empty draft when it refuses cc', async () => {
    show(newMailHtml);
    opens('<div contenteditable="true" aria-label="To"></div>');
    expect(await compose({ to: ['a@example.com'], cc: ['c@example.com'] })).toMatchObject({ error: expect.stringMatching(/empty draft/) });
  });
  it('refuses an overlong address instead of cutting it to a valid one', async () => {
    show(newMailHtml);
    const long = `${'a'.repeat(LIMITS.MAX_ADDRESS_CHARS - 12)}@example.com${'b'.repeat(20)}`;
    expect(await compose({ to: [long] })).toMatchObject({ ok: false, error: expect.stringMatching(/not an email address/) });
  });
  it('puts the body in and keeps an existing signature', async () => {
    show(newMailHtml);
    opens(composeHtml.replace('aria-label="Message body"></div>', 'aria-label="Message body">-- signature</div>'));
    expect(await compose({ to: ['a@example.com'], body: 'New text' })).toMatchObject({ ok: true });
    const text = document.querySelector('[role=textbox]').textContent;
    expect(text).toContain('New text');
    expect(text).toContain('-- signature');
  });
  it('never selects all in a recipient field', async () => {
    show(newMailHtml);
    opens();
    const select = vi.spyOn(Selection.prototype, 'selectAllChildren');
    await compose({ to: ['a@example.com', 'b@example.com'] });
    expect(select).not.toHaveBeenCalled();
    expect(document.querySelectorAll('[aria-label=To] span')).toHaveLength(2);
  });
  it('waits for the people picker before pressing Enter', async () => {
    vi.useFakeTimers();
    show(newMailHtml);
    opens();
    const pressed = vi.fn();
    document.addEventListener('keydown', pressed, true);
    const pending = composeDraftTool.execute({ to: ['a@example.com'] });
    await vi.advanceTimersByTimeAsync(200 + WAIT.RECIPIENT_SETTLE_MS - 1);
    expect(pressed).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(pressed).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(WAIT.RECIPIENT_MS);
    expect(await pending).toMatchObject({ ok: true });
  });
  it('refuses naming the field when Enter makes no recipient element', async () => {
    show(newMailHtml);
    document.querySelector('[aria-label="New mail"]').addEventListener('click', () => setTimeout(() => show(composeHtml), 200));
    expect(await compose({ to: ['a@example.com'], cc: ['c@example.com'] })).toMatchObject({
      ok: false,
      error: expect.stringMatching(/for: to, cc\./),
    });
  });
  it('refuses when only the Cc recipient is missing', async () => {
    show(newMailHtml);
    document.querySelector('[aria-label="New mail"]').addEventListener('click', () =>
      setTimeout(() => {
        show(composeHtml);
        pickRecipients('[aria-label=To]');
      }, 200),
    );
    const answer = await compose({ to: ['a@example.com'], cc: ['c@example.com'] });
    expect(answer.error).toMatch(/for: cc\./);
  });
  it('refuses when the body cannot be read back', async () => {
    show(newMailHtml);
    opens();
    document.execCommand = vi.fn((_command, _ui, text) => {
      const el = document.activeElement;
      if ('value' in el || el.getAttribute('role') !== 'textbox') el.textContent += text;
      if ('value' in el) el.value = text;
      return true;
    });
    expect(await compose({ to: ['a@example.com'], subject: 's', body: 'lost text' })).toMatchObject({
      ok: false,
      error: expect.stringMatching(/for: body\./),
    });
  });
  it('reports failure when Outlook refuses the text', async () => {
    show(newMailHtml);
    opens();
    document.execCommand = vi.fn(() => false);
    expect(await compose({ to: ['a@example.com'], cc: ['c@example.com'], subject: 's', body: 'b' })).toMatchObject({
      ok: false,
      error: expect.stringMatching(/to, cc, subject, body/),
    });
  });
  it('stops waiting for the draft when the call is cancelled', async () => {
    show(newMailHtml);
    const controller = new AbortController();
    const pending = composeDraftTool.execute({ to: ['a@example.com'] }, { signal: controller.signal });
    controller.abort();
    expect(await pending).toEqual({ ok: false, error: CANCELLED });
  });
});
