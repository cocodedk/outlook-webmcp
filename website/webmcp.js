// WebMCP tools this page offers an agent. A silent no-op where the browser has no document.modelContext.
(() => {
  const REPO_URL = 'https://github.com/cocodedk/outlook-webmcp';
  const RELEASE_URL = `${REPO_URL}/releases/latest`;
  const SKILL_URL = `${REPO_URL}/blob/main/skills/outlook-webmcp/SKILL.md`;
  const SITE_ORIGIN = 'https://outlook.cloud.microsoft/';
  const READ_ONLY = { readOnlyHint: true };
  const EMPTY_INPUT = { type: 'object', properties: {} };

  const READ_ONLY_HEADING = 'Read only';
  const TOOL_ROWS = '#tools dt';
  const INSTALL_ITEMS = '#install li';
  const PRIVACY_ITEMS = '#privacy li';

  const READ_FAILED = 'The page could not be read.';
  const safely = (read) => {
    try {
      return read();
    } catch {
      return { ok: false, error: READ_FAILED };
    }
  };
  const clean = (node) => (node?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const items = (selector) => [...document.querySelectorAll(selector)].map(clean).filter(Boolean);
  const toolRows = () =>
    [...document.querySelectorAll(TOOL_ROWS)].map((dt) => ({
      name: clean(dt),
      readOnly: clean(dt.closest('.group')?.querySelector('h3')) === READ_ONLY_HEADING,
      summary: clean(dt.nextElementSibling),
    }));

  const PAGE_TOOLS = [
    {
      name: 'describe',
      description: 'Says what this page is about and which sections and tools it has.',
      execute: () => ({
        ok: true,
        page: 'Outlook WebMCP project site',
        about: 'A Chrome extension that gives an AI agent seven WebMCP tools for Outlook on the web; it never sends mail.',
        sections: ['tools', 'privacy', 'install', 'skill'],
        tools: ['describe', 'list_tools', 'install_steps', 'privacy_facts'],
        repository: REPO_URL,
        agentSkill: SKILL_URL,
      }),
    },
    {
      name: 'list_tools',
      description: 'Lists the seven tools the extension adds to Outlook on the web, with one line each.',
      execute: () => safely(() => ({ ok: true, origin: SITE_ORIGIN, tools: toolRows() })),
    },
    {
      name: 'install_steps',
      description: 'Gives the steps to install the extension in Chrome, in order.',
      execute: () => safely(() => ({ ok: true, download: RELEASE_URL, steps: items(INSTALL_ITEMS) })),
    },
    {
      name: 'privacy_facts',
      description: 'Lists what the extension can and cannot do with your mail.',
      execute: () => safely(() => ({ ok: true, facts: items(PRIVACY_ITEMS) })),
    },
  ];

  const registry = document.modelContext;
  if (!registry || typeof registry.registerTool !== 'function') return;

  const controller = new AbortController();
  addEventListener('pagehide', (event) => {
    if (!event.persisted) controller.abort();
  });

  for (const tool of PAGE_TOOLS) {
    const definition = { ...tool, inputSchema: EMPTY_INPUT, annotations: READ_ONLY };
    Promise.resolve()
      .then(() => registry.registerTool(definition, { signal: controller.signal }))
      .catch(() => {});
  }
})();
