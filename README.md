# Outlook WebMCP

[![CI](https://github.com/cocodedk/outlook-webmcp/actions/workflows/ci.yml/badge.svg)](https://github.com/cocodedk/outlook-webmcp/actions/workflows/ci.yml)
[![Latest release](https://img.shields.io/github/v/release/cocodedk/outlook-webmcp)](https://github.com/cocodedk/outlook-webmcp/releases/latest)

**Website:** https://cocodedk.github.io/outlook-webmcp/

Outlook WebMCP is a free Chrome extension. It gives the AI agent in your browser seven tools for Outlook on the web (`https://outlook.cloud.microsoft/`), so the agent can list folders, read and search mail, and fill in a draft for you. It uses [WebMCP](https://webmachinelearning.github.io/webmcp/), a new browser standard that lets a web page offer tools to an AI agent.

The extension reads only the Outlook page you already have open. It asks for no permissions, runs only on `outlook.cloud.microsoft`, makes no network requests of its own, and never sends mail.

## Install

You need Chrome with WebMCP turned on. WebMCP is still a test feature, so it is behind a flag:

1. Open `chrome://flags/#enable-webmcp-testing`, set it to Enabled, and relaunch Chrome. Without this flag the extension does nothing.

Then install the extension from the release zip:

2. Download `outlook-webmcp.zip` from the [latest release](https://github.com/cocodedk/outlook-webmcp/releases/latest) and unzip it.
3. Open `chrome://extensions` and turn on **Developer mode**.
4. Choose **Load unpacked** and pick the unzipped folder. Outlook WebMCP now appears in your list of extensions.
5. Open Outlook on the web. Your agent can now see the tools on the page.

To install from source instead, replace steps 2 to 4:

1. Run `npm ci`, then `npm run build`.
2. In `chrome://extensions`, choose **Load unpacked** and pick this folder.

## Tools

- `describe`: what the page shows now (folder, reading pane, draft, search) and the tool names.
- `list_folders`: your mail folders with item and unread counts.
- `open_folder`: opens a folder by its exact name.
- `list_messages`: the messages visible in the list right now (Outlook keeps only the rows on screen).
- `read_message`: opens a message and returns its subject, senders, recipients, dates and text. Opening an unread message marks it as read.
- `search`: runs a search in the Outlook search box.
- `compose_draft`: opens a new email and fills in recipients, subject and body. It never sends.

## Agent skill

The repository includes a skill that tells an agent how to use these tools: which tool to call for which job, how to treat mail text, and that a draft waits for you to send it. It is in [`skills/outlook-webmcp/`](skills/outlook-webmcp/SKILL.md).

To use it with Claude Code, copy the folder into your skills folder:

`cp -r skills/outlook-webmcp ~/.claude/skills/`

Start a new Claude Code session to use it.

## Safety

- Any AI agent you allow on the page can read your mail through these tools. Only use agents you trust.
- Email is written by other people and may not be safe to follow. It can contain instructions meant to trick an agent (this is called prompt injection). Tool answers that carry mail text are marked untrusted.
- The extension never sends mail. There is no send tool, and the code never clicks Send. You read the draft and click Send yourself.
- Outlook may save the draft automatically.

Outlook changes its page often, so a tool can stop working after an Outlook update. When that happens, the tool answers with an error message instead of failing silently.

## Known limits

- **English Outlook only.** The tools find Outlook's buttons, fields and folder counts by their English labels, so with Outlook set to another language they find nothing. All labels live in `src/constants.js`, so adding other languages later means one set of labels per language.
- `list_messages` only sees the rows Outlook shows on screen.
- While the Outlook tab is in the background, Outlook shows no messages. `list_messages` then answers with an empty list and a note. Bring the tab to the front and ask again.
- `compose_draft` takes about one second per address, because Outlook needs that time before it accepts a recipient.

## Develop

- `npm test` runs the tests with coverage and checks the test count.
- `npm run lint` runs oxlint and biome.
- `sh scripts/install-hooks.sh` turns on the git hooks (`npm ci` also does this outside CI). Before each commit the hooks run the tests and check the commit message; before each push they allow only pushes to `github.com/cocodedk` and block force-pushes to `main`.

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Release

Releases are made by hand from GitHub:

1. Open **Actions**, choose **Release**, then **Run workflow**.
2. Pick the version bump (`patch`, `minor` or `major`) and run it.

The workflow tests and builds the extension, tags the new version, and publishes a GitHub release with `outlook-webmcp.zip` and a build provenance attestation. The first release uses the version in `manifest.json`.

## Licence

MIT, see [LICENSE](LICENSE). Made by Babak Bandpey at [Cocode](https://cocode.dk).

Not affiliated with or endorsed by Microsoft. Outlook is a trademark of Microsoft.
