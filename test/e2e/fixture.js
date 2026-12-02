// Synthetic Outlook page for the proof. It mirrors the measured DOM with made-up data.
// Send is a dead button that only counts clicks: nothing here sends anything.
const script = `
const MAILS = [
  { id: 'conv-a1', from: 'Alice Example', subject: 'Quarterly plan', body: 'Hello Bob.\\nPlease review the plan.' },
  { id: 'conv-b2', from: 'Carol Sample', subject: 'Lunch', body: 'Noon on Friday?' },
];
const FOLDERS = ['Inbox - 12 items (3 unread)', 'Drafts - 0 items', 'Sent Items - 5 items', 'Inbox - 12 items (3 unread)'];
const DELAY_MS = 300;
const $ = (s) => document.querySelector(s);
window.sendClicks = 0;

const tree = $('[role=tree]');
// A real Outlook list refreshes after a folder click or a search: mimic it by relabelling the rows.
const relabel = (suffix) => {
  for (const row of $('[role=listbox]').children) row.setAttribute('aria-label', row.dataset.base + '; ' + suffix);
};
for (const title of FOLDERS) {
  const item = document.createElement('div');
  item.setAttribute('role', 'treeitem');
  item.setAttribute('title', title);
  item.setAttribute('aria-selected', String(title.startsWith('Inbox')));
  item.textContent = title.split(' - ')[0];
  item.addEventListener('click', () => {
    for (const other of tree.children) other.setAttribute('aria-selected', String(other === item));
    setTimeout(() => relabel('in ' + item.textContent), DELAY_MS);
  });
  tree.append(item);
}

const list = $('[role=listbox]');
for (const mail of MAILS) {
  const row = document.createElement('div');
  row.setAttribute('role', 'option');
  row.setAttribute('data-convid', mail.id);
  row.setAttribute('aria-selected', 'false');
  row.dataset.base = mail.from + '; ' + mail.subject + '; 09:00; preview';
  row.setAttribute('aria-label', row.dataset.base);
  row.addEventListener('click', () => setTimeout(() => showMail(mail), DELAY_MS));
  list.append(row);
}

function showMail(mail) {
  const pane = $('[role=main]');
  pane.replaceChildren();
  const add = (tag, attrs, text) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    el.textContent = text ?? '';
    pane.append(el);
    return el;
  };
  add('span', { role: 'heading', id: 'CONV_1_SUBJECT' }, mail.subject);
  const from = add('div', { role: 'heading', id: 'MSG_1_FROM' });
  const who = document.createElement('span');
  who.setAttribute('role', 'button');
  who.setAttribute('aria-label', 'From: ' + mail.from);
  who.textContent = mail.from;
  from.append(who);
  add('div', { role: 'heading', id: 'MSG_1_TO' }, 'To: bob@example.com');
  add('div', { role: 'heading', 'data-testid': 'SentReceivedSavedTime' }, 'Wed 12/2/2026 9:00 AM');
  add('div', { role: 'document', 'aria-label': 'Message body' }, mail.body);
  for (const row of list.children) row.setAttribute('aria-selected', String(row.dataset.convid === mail.id));
}

$('#topSearchInput').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  const exit = document.createElement('button');
  exit.setAttribute('aria-label', 'Exit search');
  document.body.append(exit);
  setTimeout(() => relabel('search ' + e.target.value), DELAY_MS);
});

function field(label) {
  const el = document.createElement('div');
  el.setAttribute('contenteditable', 'true');
  el.setAttribute('aria-label', label);
  // Like Outlook's people picker: Enter turns the typed text into a recipient element inside the field.
  el.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    const pill = document.createElement('span');
    pill.setAttribute('aria-label', el.textContent);
    el.replaceChildren(...el.children, pill);
  });
  return el;
}

$('[aria-label="New mail"]').addEventListener('click', () => setTimeout(() => {
  const form = document.createElement('div');
  const subject = document.createElement('input');
  subject.setAttribute('aria-label', 'Subject');
  const body = document.createElement('div');
  body.setAttribute('role', 'textbox');
  body.setAttribute('contenteditable', 'true');
  body.setAttribute('aria-label', 'Message body');
  const send = document.createElement('button');
  send.setAttribute('aria-label', 'Send');
  send.addEventListener('click', () => { window.sendClicks += 1; });
  form.append(field('To'), field('Cc'), subject, body, send);
  document.body.append(form);
}, DELAY_MS));

const pills = (label) => [...document.querySelectorAll('[aria-label="' + label + '"] span')].map((p) => p.getAttribute('aria-label')).join();
window.draftState = () => ({
  to: pills('To'),
  cc: pills('Cc'),
  subject: $('input[aria-label="Subject"]').value,
  body: $('div[role=textbox]').textContent,
});
`;

export const fixturePage = `<!doctype html><html><body>
<input id="topSearchInput" role="combobox">
<button aria-label="New mail"></button>
<div role="tree"></div>
<div role="listbox" aria-label="Message list"></div>
<div role="main" aria-label="Reading Pane"></div>
<script>${script}</script>
</body></html>`;
