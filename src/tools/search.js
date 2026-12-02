import { LIMITS, SEL, STALE_NOTE, TOOL, WAIT } from '../constants.js';
import { listSignature, one, pressEnter, typeInto, waitFor } from '../dom.js';
import { cancelled, clip, given, refuse } from '../helpers.js';

export const searchTool = {
  name: TOOL.SEARCH,
  title: 'Search mail',
  description: 'Search Outlook for this text, then use list_messages to see the results. Changes what the person sees.',
  inputSchema: { type: 'object', properties: { query: { type: 'string', maxLength: LIMITS.MAX_QUERY_CHARS } }, required: ['query'] },
  execute: async (input, { signal } = {}) => {
    const query = clip(given(input).query, LIMITS.MAX_QUERY_CHARS);
    if (!query) return refuse('Give a non-empty query.');
    const box = one(SEL.SEARCH_INPUT);
    if (!box) return refuse('The search box is not on the page.');
    const wasSearching = Boolean(one(SEL.SEARCH_EXIT));
    const before = listSignature();
    typeInto(box, query);
    if (box.value !== query) return refuse('Outlook did not accept the search text.');
    pressEnter(box);
    // Search mode must start during this call, or an old search could be mistaken for this one.
    if (!wasSearching && !(await waitFor(() => one(SEL.SEARCH_EXIT), WAIT.SEARCH_MS, signal))) {
      return cancelled(signal) ?? refuse('Outlook did not start the search in time.');
    }
    const refreshed = await waitFor(() => listSignature() !== before, WAIT.SEARCH_MS, signal);
    return refreshed ? { ok: true, query } : (cancelled(signal) ?? { ok: true, query, note: STALE_NOTE });
  },
};
