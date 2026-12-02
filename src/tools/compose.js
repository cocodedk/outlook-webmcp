import { ADDRESS_SHAPE, LIMITS, SEL, SEND_REMINDER, TOOL, WAIT } from '../constants.js';
import { all, one, oneLine, pressEnter, sleep, typeInto, waitFor } from '../dom.js';
import { cancelled, clip, given, refuse } from '../helpers.js';

// Returns the cleaned list, or a string describing what is wrong.
function addresses(value, label) {
  if (value === undefined) return [];
  if (!Array.isArray(value)) return `${label} must be a list of addresses.`;
  if (value.length > LIMITS.MAX_RECIPIENTS) return `${label} has more than ${LIMITS.MAX_RECIPIENTS} addresses.`;
  const cleaned = value.map((a) => (typeof a === 'string' ? a.trim() : ''));
  const bad = cleaned.find((a) => Array.from(a).length > LIMITS.MAX_ADDRESS_CHARS || !ADDRESS_SHAPE.test(a));
  return bad === undefined ? cleaned : `"${bad}" in ${label} is not an email address.`;
}

const squash = (text) => text.replace(/\s+/g, ' ').trim();
const hasRecipient = (field, address) => all('[aria-label]', field).some((el) => el.getAttribute('aria-label').toLowerCase().includes(address.toLowerCase()));

// One address at a time, never select-all: that would replace the recipients already there.
// Outlook's people picker needs a moment before Enter turns the text into a recipient.
async function fillRecipients(field, list, signal) {
  for (const address of list) {
    typeInto(field, address);
    await sleep(WAIT.RECIPIENT_SETTLE_MS);
    pressEnter(field);
    if (!(await waitFor(() => hasRecipient(field, address), WAIT.RECIPIENT_MS, signal))) return false;
  }
  return true;
}

export const composeDraftTool = {
  name: TOOL.COMPOSE_DRAFT,
  title: 'Start an email draft',
  description:
    'Open a new email in Outlook and fill in recipients, subject and body. It never sends: the person must review the draft and click Send. Outlook may autosave the draft.',
  inputSchema: {
    type: 'object',
    properties: {
      to: { type: 'array', items: { type: 'string' }, maxItems: LIMITS.MAX_RECIPIENTS },
      cc: { type: 'array', items: { type: 'string' }, maxItems: LIMITS.MAX_RECIPIENTS },
      subject: { type: 'string', maxLength: LIMITS.MAX_SUBJECT_CHARS },
      body: { type: 'string', maxLength: LIMITS.MAX_DRAFT_BODY_CHARS },
    },
    required: ['to'],
  },
  annotations: { consequentialHint: true },
  execute: async (input, { signal } = {}) => {
    const args = given(input);
    const to = addresses(args.to, 'to');
    const cc = addresses(args.cc, 'cc');
    for (const checked of [to, cc]) if (typeof checked === 'string') return refuse(checked);
    if (to.length === 0) return refuse('Give at least one address in "to".');
    const subject = clip(args.subject, LIMITS.MAX_SUBJECT_CHARS);
    const body = clip(args.body, LIMITS.MAX_DRAFT_BODY_CHARS);
    if (one(SEL.COMPOSE_TO)) return refuse('A draft is already open. Ask the person to finish or close it first.');
    const opener = one(SEL.NEW_MAIL);
    if (!opener) return refuse('The New mail button is not on the page.');
    opener.click();
    const toField = await waitFor(() => one(SEL.COMPOSE_TO), WAIT.COMPOSE_MS, signal);
    if (!toField) return cancelled(signal) ?? refuse('Outlook did not open the draft in time.');
    const ccField = cc.length > 0 ? await waitFor(() => one(SEL.COMPOSE_CC), WAIT.COMPOSE_MS, signal) : null;
    if (cc.length > 0 && !ccField) return cancelled(signal) ?? refuse(`The Cc field is not available in the open draft. An empty draft was opened: ask the person to close it.`);
    const failed = [];
    if (!(await fillRecipients(toField, to, signal))) failed.push('to');
    if (!(await fillRecipients(ccField ?? toField, cc, signal))) failed.push('cc');
    if (subject) {
      const subjectField = one(SEL.COMPOSE_SUBJECT);
      if (subjectField) typeInto(subjectField, subject);
      if (subjectField?.value !== subject) failed.push('subject');
    }
    if (body) {
      const bodyField = one(SEL.COMPOSE_BODY);
      if (bodyField) typeInto(bodyField, body);
      if (!bodyField || !oneLine(bodyField).includes(squash(body))) failed.push('body');
    }
    if (failed.length > 0) return cancelled(signal) ?? refuse(`Outlook did not accept the text for: ${failed.join(', ')}. The draft is open and may be partly filled: ask the person to check or close it.`);
    return { ok: true, filled: { to, cc, subject, body }, note: SEND_REMINDER };
  },
};
