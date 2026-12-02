// Synthetic Outlook-like pages. Names, addresses and ids are made up.
export const treeHtml = `
<div role="tree">
  <div role="treeitem" title="Inbox - 1,012 items (3 unread)" aria-selected="true">Inbox 3</div>
  <div role="treeitem" title="Drafts - 0 items" aria-selected="false">Drafts</div>
  <div role="treeitem" title="Inbox - 1,012 items (3 unread)">Inbox 3</div>
  <div role="treeitem">Archive</div>
  <div role="treeitem">Sent Items
4</div>
  <div role="treeitem">   </div>
</div>`;

export const listHtml = (count = 3) => `
<div role="listbox" aria-label="Message list">
  ${Array.from({ length: count }, (_, i) => `<div role="option" data-convid="conv-${i + 1}" aria-selected="false" aria-label="Alice ${i + 1}; Subject ${i + 1}; 10:0${i}; Preview text"></div>`).join('')}
  <div role="option" aria-label="row without id"></div>
</div>`;

export const searchHtml = '<input id="topSearchInput" role="combobox">';

export const paneHtml = (n = 1, { collapsedBody = false } = {}) => `
<div role="main" aria-label="Reading Pane">
  <span role="heading" id="CONV_${n}_SUBJECT">Subject ${n}</span>
  <div role="heading" id="MSG_${n}_FROM"><span role="button" aria-label="From: Alice ${n}">Alice ${n}</span></div>
  <div role="heading" id="MSG_${n}_TO">To: bob@example.com</div>
  <div role="heading" data-testid="SentReceivedSavedTime">Mon 12/2/2026 9:00 AM</div>
  ${collapsedBody ? '' : `<div role="document" aria-label="Message body">Hello Bob.\nBody ${n}</div>`}
  <div role="heading" id="MSG_${n}b_FROM">Carol (plain)</div>
</div>`;

export const newMailHtml = '<button aria-label="New mail"></button>';
export const composeHtml = `
<div contenteditable="true" aria-label="To"></div>
<div contenteditable="true" aria-label="Cc"></div>
<input aria-label="Subject">
<div role="textbox" contenteditable="true" aria-label="Message body"></div>
<button aria-label="Send"></button>`;
