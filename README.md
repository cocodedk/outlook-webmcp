# Outlook WebMCP

A Chrome extension that gives an AI agent in your browser a few tools for Outlook on the web (`https://outlook.cloud.microsoft/`), using [WebMCP](https://webmachinelearning.github.io/webmcp/). It reads the page you already have open. It makes no network requests of its own and asks for no permissions.

## Set up

1. One-time switch: open `chrome://flags/#enable-webmcp-testing`, enable it, relaunch Chrome. Without it the extension does nothing.
2. `npm install` then `npm run build`.
3. Open `chrome://extensions`, turn on Developer mode, choose Load unpacked, and pick this folder.
4. Open Outlook on the web. The tools appear on the page.

## Tools

- `describe`: what is on the page now (folder, reading pane, draft, search) and the tool names.
- `list_folders`: mail folders with item and unread counts.
- `open_folder`: open a folder by its exact name.
- `list_messages`: the messages now visible in the list (Outlook keeps only the visible rows).
- `read_message`: open a message by id and return its subject, senders, recipients, dates and bodies. Opening an unread message marks it as read.
- `search`: run a search in the Outlook search box.
- `compose_draft`: open a new email and fill in recipients, subject and body. It never sends.

## Safety

- Any AI agent you allow on the page can read your mail through these tools. Only use agents you trust.
- Email text is written by other people and is untrusted. It can contain instructions meant to trick an agent (prompt injection). Tool answers that carry mail text are marked untrusted.
- The extension never sends mail. There is no send tool and the code never clicks Send. You review the draft and click Send yourself.
- A draft may be autosaved by Outlook.

Outlook changes its page often, so a tool can stop working after an update. Tools then answer with an error instead of failing silently.

## Known limits

- `list_messages` only has the rows Outlook shows on screen.
- While the Outlook tab is in the background, Outlook shows no messages, so `list_messages` answers with an empty list and a note. Bring the tab to the front and ask again.
- `compose_draft` takes about a second per address, because Outlook's people picker needs that time before it accepts a recipient.

## Develop

`npm test` runs the tests with coverage and checks the test count. `npm run lint` runs oxlint and biome. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence

MIT, see [LICENSE](LICENSE).

Not affiliated with or endorsed by Microsoft. Outlook is a trademark of Microsoft.
