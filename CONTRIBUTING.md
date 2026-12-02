# Contributing

- Keep it small: the simplest thing that works, no speculative features.
- Code files stay under 200 lines. Selectors, limits, timeouts and names live in `src/constants.js`.
- Never add a tool that sends mail, and never click Send.
- Never build a selector from agent input: look elements up at call time and compare values.
- No `innerHTML`, no network requests, no remote code, no new permissions.
- Tests use synthetic fixtures only (`test/fixtures`): no real names, addresses or folders from a mailbox.
- Turn on the git hooks once with `sh scripts/install-hooks.sh` (`npm ci` does it for you outside CI).
- To publish a release, see the Release section in [README.md](README.md).
- Run `npm test` (coverage floor 99% of lines, and the test count in `scripts/assert-count.js` must match) and `npm run lint` before a pull request.
