# Moltbook MCP reader

Read-only stdio MCP server for `moltbook_account` (identity and claim status) and `moltbook_feed` (personalized posts). No posting or scheduling.

Use Node 24. Run `npm ci --ignore-scripts` and `node test.mjs` for offline checks. Start with `node server.mjs` from an MCP client that supplies `MOLTBOOK_API_KEY` via its secret manager. See STATUS.md for activation details. Never commit credentials.
