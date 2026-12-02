import { describe, expect, it, vi } from 'vitest';
import { composeDraftTool } from '../src/tools/compose.js';
import { LIMITS, SEND_REMINDER } from '../src/constants.js';
import { composeHtml, newMailHtml } from './fixtures/outlook.js';
import { setup, show } from './helpers.js';
import { compose, opens, pickRecipients } from './compose-helpers.js';

setup();

describe('compose_draft', () => {
  it('is consequential and not read only', () => {
    expect(composeDraftTool.annotations).toEqual({ consequentialHint: true });
  });
  it('fills the draft and never clicks Send', async () => {
    show(newMailHtml);
    opens();
    const answer = await compose({
      to: ['alice@example.com', ' bob@example.com '], cc: ['carol@example.com'], subject: 'Hi', body: 'Hello there',
    });
    expect(answer).toEqual({
      ok: true,
      filled: { to: ['alice@example.com', 'bob@example.com'], cc: ['carol@example.com'], subject: 'Hi', body: 'Hello there' },
      note: SEND_REMINDER,
    });
    expect(document.querySelector('input[aria-label=Subject]').value).toBe('Hi');
    expect(document.querySelector('[role=textbox]').textContent).toBe('Hello there');
    expect(document.execCommand).toHaveBeenCalledTimes(5);
  });
  it('presses Enter after each address', async () => {
    show(newMailHtml);
    opens();
    const seen = [];
    document.addEventListener('keydown', (e) => seen.push(e.target.getAttribute('aria-label')), true);
    await compose({ to: ['a@example.com', 'b@example.com'], cc: ['c@example.com'] });
    expect(seen).toEqual(['To', 'To', 'Cc']);
  });
  it('works with only recipients', async () => {
    show(newMailHtml);
    opens();
    expect(await compose({ to: ['a@example.com'] })).toMatchObject({ ok: true, filled: { cc: [], subject: '', body: '' } });
    expect(document.execCommand).toHaveBeenCalledTimes(1);
  });
  it('fills recipients in a draft without subject or body fields when only they are requested', async () => {
    show(newMailHtml);
    opens('<div contenteditable="true" aria-label="To"></div>');
    expect((await compose({ to: ['a@example.com'] })).ok).toBe(true);
  });
  it('refuses naming subject and body when their fields are missing', async () => {
    show(newMailHtml);
    opens('<div contenteditable="true" aria-label="To"></div>');
    expect(await compose({ to: ['a@example.com'], subject: 's', body: 'b' })).toMatchObject({ ok: false, error: expect.stringMatching(/for: subject, body\./) });
  });
  it('waits for a Cc field that appears after the To field', async () => {
    show(newMailHtml);
    document.querySelector('[aria-label="New mail"]').addEventListener('click', () =>
      setTimeout(() => {
        show('<div contenteditable="true" aria-label="To"></div>');
        pickRecipients('[aria-label=To]');
        setTimeout(() => {
          show('<div contenteditable="true" aria-label="Cc"></div>');
          pickRecipients('[aria-label=Cc]');
        }, 500);
      }, 200),
    );
    expect(await compose({ to: ['a@example.com'], cc: ['c@example.com'] })).toMatchObject({ ok: true });
  });
  const tooMany = Array.from({ length: LIMITS.MAX_RECIPIENTS + 1 }, (_, i) => `u${i}@example.com`);
  it.each([
    [undefined], [{}], [{ to: [] }], [{ to: 'a@example.com' }], [{ to: ['not-an-address'] }], [{ to: ['a@b'] }],
    [{ to: ['a@example.com', 5] }], [{ to: ['a b@example.com'] }], [{ to: tooMany }],
    [{ to: ['a@example.com'], cc: 'x' }], [{ to: ['a@example.com'], cc: ['bad'] }],
  ])('refuses %j before touching the page', async (input) => {
    show(newMailHtml);
    const clicked = vi.fn();
    document.querySelector('button').addEventListener('click', clicked);
    expect(await compose(input)).toMatchObject({ ok: false });
    expect(clicked).not.toHaveBeenCalled();
  });
  it('refuses when a draft is already open', async () => {
    show(newMailHtml + composeHtml);
    expect(await compose({ to: ['a@example.com'] })).toMatchObject({ error: expect.stringMatching(/already open/) });
  });
  it('refuses without a New mail button', async () => {
    expect(await compose({ to: ['a@example.com'] })).toMatchObject({ error: expect.stringMatching(/New mail/) });
  });
});
