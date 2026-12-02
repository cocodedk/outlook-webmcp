import { FOLDER_TITLE, LIMITS, NON_DIGIT, SEL, STALE_NOTE, TOOL, WAIT } from '../constants.js';
import { all, listSignature, textOf, waitFor } from '../dom.js';
import { cancelled, clip, given, refuse } from '../helpers.js';

const count = (digits) => Number(digits.replace(NON_DIGIT, ''));
const parse = (el) => {
  const match = FOLDER_TITLE.exec(el.getAttribute('title') ?? '');
  return match
    ? { name: match[1], items: count(match[2]), unread: count(match[3] ?? '0') }
    : { name: textOf(el).split('\n')[0].trim(), items: null, unread: null };
};
export const folderName = (el) => parse(el).name;

// The same folder can show twice (Favorites and the account), so the first one wins.
function folders() {
  const byName = new Map();
  for (const el of all(SEL.TREE_ITEM)) {
    const info = parse(el);
    if (info.name && !byName.has(info.name)) byName.set(info.name, { info, el });
  }
  return byName;
}

export const listFoldersTool = {
  name: TOOL.LIST_FOLDERS,
  title: 'List mail folders',
  description: 'The mail folders in the folder tree, each with its name, item count and unread count (null when Outlook does not show them).',
  inputSchema: { type: 'object', properties: {} },
  annotations: { readOnlyHint: true },
  execute: async () => ({ ok: true, folders: Array.from(folders().values(), (f) => f.info) }),
};

export const openFolderTool = {
  name: TOOL.OPEN_FOLDER,
  title: 'Open a mail folder',
  description: 'Open the folder with exactly this name, as given by list_folders. An unknown name returns the names that exist.',
  inputSchema: { type: 'object', properties: { name: { type: 'string' } }, required: ['name'] },
  execute: async (input, { signal } = {}) => {
    const known = folders();
    const name = clip(given(input).name, LIMITS.MAX_NAME_CHARS);
    if (!known.has(name)) return refuse(`Unknown folder "${name}".`, { folders: Array.from(known.keys()) });
    const { el } = known.get(name);
    const isSelected = () => all(SEL.TREE_ITEM).some((item) => item.getAttribute('aria-selected') === 'true' && folderName(item) === name);
    const wasOpen = isSelected();
    const before = listSignature();
    el.click();
    if (!(await waitFor(isSelected, WAIT.FOLDER_MS, signal))) return cancelled(signal) ?? refuse('Outlook did not open the folder in time.');
    const refreshed = wasOpen || (await waitFor(() => listSignature() !== before, WAIT.FOLDER_MS, signal));
    return refreshed ? { ok: true, folder: name } : (cancelled(signal) ?? { ok: true, folder: name, note: STALE_NOTE });
  },
};
