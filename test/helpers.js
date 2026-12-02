import { afterEach, beforeEach, vi } from 'vitest';

// jsdom has no execCommand: insert text into the focused field.
export function stubExecCommand() {
  document.execCommand = vi.fn((_command, _ui, text) => {
    const el = document.activeElement;
    if ('value' in el) el.value = text;
    else {
      // No selection: Outlook's editor puts the text at the top, above its signature.
      el.prepend(document.createTextNode(text));
    }
    return true;
  });
}

export function setup() {
  beforeEach(() => {
    document.body.innerHTML = '';
    stubExecCommand();
  });
  afterEach(() => vi.useRealTimers());
}

export const show = (html) => document.body.insertAdjacentHTML('beforeend', html);
