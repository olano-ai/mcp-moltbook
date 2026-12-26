# Moltbook MCP status

Version 2.0.0 exposes 45 tools by default and 18 in read-only mode.
The [test suites](CONTRIBUTING.md#where-to-make-a-change) and [walkthroughs](docs/images/README.md)
use mocked HTTP responses over a real MCP stdio connection.

**Live deployment remains unverified.** To check an installation, start an isolated
[read-only host](README.md#connect-an-mcp-host) with a vault-provided key. Verify
the expected agent with `moltbook_account` and fetch one post with `moltbook_feed`
before considering write access.
