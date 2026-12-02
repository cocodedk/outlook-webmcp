// Every selector, limit, timeout and name lives here.

export const TOOL = {
  DESCRIBE: 'describe',
  LIST_FOLDERS: 'list_folders',
  OPEN_FOLDER: 'open_folder',
  LIST_MESSAGES: 'list_messages',
  READ_MESSAGE: 'read_message',
  SEARCH: 'search',
  COMPOSE_DRAFT: 'compose_draft',
};
export const TOOL_NAMES = Object.values(TOOL);

export const SEL = {
  TREE_ITEM: '[role=tree] [role=treeitem]',
  MESSAGE_ROW: 'div[role=listbox][aria-label^="Message list"] div[role=option][data-convid]',
  PANE: 'div[role=main][aria-label="Reading Pane"]',
  SUBJECT: 'span[role=heading][id$="_SUBJECT"]',
  FROM: '[id$="_FROM"]',
  FROM_BUTTON: 'span[role=button][aria-label]',
  TO: '[id$="_TO"]',
  DATE: '[data-testid=SentReceivedSavedTime]',
  BODY: 'div[role=document][aria-label="Message body"]',
  SEARCH_INPUT: 'input#topSearchInput',
  SEARCH_EXIT: 'button[aria-label="Exit search"]',
  NEW_MAIL: 'button[aria-label="New mail"]',
  COMPOSE_TO: 'div[contenteditable=true][aria-label="To"]',
  COMPOSE_CC: 'div[contenteditable=true][aria-label="Cc"]',
  COMPOSE_SUBJECT: 'input[aria-label="Subject"]',
  COMPOSE_BODY: 'div[role=textbox][contenteditable=true][aria-label="Message body"]',
};

export const LIMITS = {
  MAX_MESSAGES: 50,
  MAX_BODY_CHARS: 8000,
  MAX_FIELD_CHARS: 500,
  MAX_THREAD_MESSAGES: 20,
  MAX_QUERY_CHARS: 200,
  MAX_ID_CHARS: 200,
  MAX_NAME_CHARS: 200,
  MAX_RECIPIENTS: 20,
  MAX_ADDRESS_CHARS: 254,
  MAX_SUBJECT_CHARS: 300,
  MAX_DRAFT_BODY_CHARS: 10000,
};

export const WAIT = { POLL_MS: 100, PANE_MS: 8000, SEARCH_MS: 5000, COMPOSE_MS: 8000, FOLDER_MS: 5000, RECIPIENT_SETTLE_MS: 1000, RECIPIENT_MS: 5000 };

export const TAB_HIDDEN = 'hidden';

export const ADDRESS_SHAPE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/;
// Outlook groups thousands ("1,000 items"), with a separator that depends on the language.
export const FOLDER_TITLE = /^(.*?) - (\d[\d.,\s]*) items?(?: \((\d[\d.,\s]*) unread\))?$/;
export const NON_DIGIT = /\D/g;
export const FROM_PREFIX = /^From:\s*/i;
export const KEY_ENTER = { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true };

export const SEND_REMINDER = 'The draft is open in Outlook but NOT sent. The person must review it and click Send themselves.';
export const STALE_NOTE = 'The message list did not change in time: the results may be the same, or still loading.';
export const HIDDEN_TAB_NOTE =
  'Outlook shows no messages while its tab is in the background. Ask the person to bring the Outlook tab to the front, then call list_messages again.';
export const CANCELLED = 'The call was cancelled before Outlook finished.';
export const UNREAD_WARNING = 'Opening an unread message marks it as read.';
