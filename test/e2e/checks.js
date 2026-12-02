import { TOOL } from '../../src/constants.js';
import { callTool } from './call.js';

const BAD_ADDRESS = 'not-an-address';
const SUBJECT = 'Draft subject';
const BODY = 'Draft body line';

// Each check drives one tool and calls expect(condition, what). Order matters: the page keeps state.
export const checks = {
  [TOOL.DESCRIBE]: async (page, expect) => {
    const r = await callTool(page, TOOL.DESCRIBE, {});
    expect(r.ok && r.folder === 'Inbox', 'folder is Inbox');
    expect(r.readingPaneShowsMessage === false && r.composeOpen === false && r.searchActive === false, 'idle page flags');
    expect(Object.values(TOOL).every((n) => r.tools.includes(n)), 'lists all 7 tools');
  },
  [TOOL.LIST_FOLDERS]: async (page, expect) => {
    const r = await callTool(page, TOOL.LIST_FOLDERS, {});
    expect(JSON.stringify(r.folders.map((f) => f.name)) === '["Inbox","Drafts","Sent Items"]', 'deduplicated names');
    expect(r.folders[0].items === 12 && r.folders[0].unread === 3, 'Inbox counts parsed');
  },
  [TOOL.OPEN_FOLDER]: async (page, expect) => {
    const bad = await callTool(page, TOOL.OPEN_FOLDER, { name: 'Nope' });
    expect(bad.ok === false && bad.folders.includes('Inbox'), 'unknown folder refused with names');
    const r = await callTool(page, TOOL.OPEN_FOLDER, { name: 'Drafts' });
    expect(r.ok && r.folder === 'Drafts', 'Drafts opened');
    expect((await callTool(page, TOOL.DESCRIBE, {})).folder === 'Drafts', 'describe now says Drafts');
  },
  [TOOL.LIST_MESSAGES]: async (page, expect) => {
    const r = await callTool(page, TOOL.LIST_MESSAGES, {});
    expect(r.ok && r.messages.map((m) => m.id).join() === 'conv-a1,conv-b2', 'both rows listed');
    expect(r.messages[0].summary.includes('Quarterly plan') && r.messages[0].selected === false, 'summary and selected');
    expect((await callTool(page, TOOL.LIST_MESSAGES, { limit: 1 })).messages.length === 1, 'limit honoured');
  },
  [TOOL.READ_MESSAGE]: async (page, expect) => {
    const bad = await callTool(page, TOOL.READ_MESSAGE, { id: 'conv-zzz' });
    expect(bad.ok === false, 'unknown id refused');
    const r = await callTool(page, TOOL.READ_MESSAGE, { id: 'conv-a1' });
    expect(r.ok && r.subject === 'Quarterly plan', 'subject read');
    const [m] = r.messages;
    expect(m.from === 'Alice Example' && m.to.includes('bob@example.com'), 'from and to read');
    expect(m.date.includes('12/2/2026') && m.body.includes('Please review the plan.'), 'date and body read');
  },
  [TOOL.SEARCH]: async (page, expect) => {
    expect((await callTool(page, TOOL.SEARCH, { query: '  ' })).ok === false, 'empty query refused');
    const r = await callTool(page, TOOL.SEARCH, { query: 'plan' });
    expect(r.ok && r.query === 'plan', 'search ran');
    expect((await callTool(page, TOOL.DESCRIBE, {})).searchActive === true, 'describe sees Exit search');
  },
  [TOOL.COMPOSE_DRAFT]: async (page, expect) => {
    const bad = await callTool(page, TOOL.COMPOSE_DRAFT, { to: [BAD_ADDRESS] });
    expect(bad.ok === false, 'bad address refused');
    expect((await callTool(page, TOOL.COMPOSE_DRAFT, { to: [] })).ok === false, 'empty to refused');
    expect((await page.evaluate(() => document.querySelector('[aria-label="To"]'))) === null, 'refusals opened nothing');
    const args = { to: ['carol@example.com'], cc: ['dave@example.com'], subject: SUBJECT, body: BODY };
    const r = await callTool(page, TOOL.COMPOSE_DRAFT, args);
    expect(r.ok && r.filled.to[0] === 'carol@example.com' && /NOT sent/.test(r.note), 'answer shape and note');
    const draft = await page.evaluate(() => window.draftState());
    expect(draft.to === 'carol@example.com' && draft.cc === 'dave@example.com', 'recipients became pills');
    expect(draft.subject === SUBJECT && draft.body === BODY, 'subject and body filled');
    expect((await page.evaluate(() => window.sendClicks)) === 0, 'Send was never clicked');
  },
};
