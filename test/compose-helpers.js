import { vi } from 'vitest';
import { composeDraftTool } from '../src/tools/compose.js';
import { composeHtml } from './fixtures/outlook.js';
import { show } from './helpers.js';

// Like Outlook's people picker: Enter turns the typed text into a recipient element inside the field.
export const pickRecipients = (fields = '[aria-label=To], [aria-label=Cc]') => {
  for (const field of document.querySelectorAll(fields)) {
    field.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || !field.textContent) return;
      field.insertAdjacentHTML('beforeend', `<span aria-label="${field.textContent}"></span>`);
      field.firstChild.remove();
    });
  }
};
export const opens = (html = composeHtml) =>
  document.querySelector('[aria-label="New mail"]').addEventListener('click', () =>
    setTimeout(() => {
      show(html);
      pickRecipients();
    }, 200),
  );
// Recipients take a second each, so these tests run on fake timers.
export const compose = async (input) => {
  vi.useFakeTimers();
  const pending = composeDraftTool.execute(input);
  await vi.advanceTimersByTimeAsync(60000);
  return pending;
};
