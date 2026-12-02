import { SEL, TOOL, TOOL_NAMES } from '../constants.js';
import { one } from '../dom.js';
import { folderName } from './folders.js';

export const describeTool = {
  name: TOOL.DESCRIBE,
  title: 'Describe the Outlook page',
  description:
    'What Outlook shows now: the current folder, whether the reading pane shows a message, whether a draft is open, whether a search is active, and the names of all tools.',
  inputSchema: { type: 'object', properties: {} },
  annotations: { readOnlyHint: true },
  execute: async () => {
    const selected = one(`${SEL.TREE_ITEM}[aria-selected=true]`);
    return {
      ok: true,
      folder: selected ? folderName(selected) : null,
      readingPaneShowsMessage: Boolean(one(`${SEL.PANE} ${SEL.SUBJECT}`)),
      composeOpen: Boolean(one(SEL.COMPOSE_TO)),
      searchActive: Boolean(one(SEL.SEARCH_EXIT)),
      tools: TOOL_NAMES,
    };
  },
};
