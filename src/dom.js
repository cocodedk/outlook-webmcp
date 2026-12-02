import { KEY_ENTER, SEL, WAIT } from './constants.js';

// Always look elements up at call time: Outlook is a single-page app and replaces its nodes.
export const one = (selector, root = document) => root.querySelector(selector);
export const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
// innerText keeps line breaks in the rendered mail; jsdom (tests) has only textContent.
// biome-ignore lint/performance/useDomNodeTextContent: line breaks matter in message bodies
export const textOf = (el) => (el ? (el.innerText ?? el.textContent ?? '').trim() : '');
export const oneLine = (el) => textOf(el).replace(/\s+/g, ' ');

// Resolves null on timeout, or as soon as the caller's signal aborts.
export async function waitFor(check, timeoutMs, signal) {
  const end = Date.now() + timeoutMs;
  for (;;) {
    if (signal?.aborted) return null;
    const found = check();
    if (found) return found;
    if (Date.now() >= end) return null;
    await sleep(WAIT.POLL_MS);
  }
}

// What the message list shows now; it changes when a folder or a search has refreshed it.
export const listSignature = () => all(SEL.MESSAGE_ROW).map((r) => `${r.getAttribute('data-convid')}|${r.getAttribute('aria-label')}`).join('\n');

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Types text the way a person would. An input is selected first, so its text is replaced.
// A contenteditable keeps what it has: a select-all there loses the text in Outlook, and would wipe recipients.
// The return value of execCommand proves nothing: callers read the field back.
export function typeInto(el, text) {
  el.focus();
  if (typeof el.select === 'function') el.select();
  document.execCommand('insertText', false, text);
}

export const pressEnter = (el) => el.dispatchEvent(new KeyboardEvent('keydown', KEY_ENTER));
