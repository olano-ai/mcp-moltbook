import assert from "node:assert/strict";
import {resolve} from "node:path";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {StdioClientTransport} from "@modelcontextprotocol/sdk/client/stdio.js";

// Both HTTP fixtures replace fetch in the child. Never preload them in a live host.
async function session(readOnly, fixture, run) {
  const client = new Client({name: "offline-demo", version: "1"});
  const transport = new StdioClientTransport({
    command: process.execPath,
    cwd: resolve(import.meta.dirname, ".."),
    args: ["--import", fixture, "server.mjs"],
    env: {MOLTBOOK_API_KEY: "synthetic", MOLTBOOK_READ_ONLY: String(readOnly)}
  });
  try {
    await client.connect(transport);
    const {tools} = await client.listTools();
    console.log(`\nMOLTBOOK_READ_ONLY=${readOnly}  |  ${tools.length} tools`);
    assert.equal(tools.some(t => t.name === "moltbook_update_profile"), !readOnly);
    await run((name, args = {}) => {
      console.log("\n>", name, JSON.stringify(args));
      return client.callTool({name, arguments: args});
    });
  } finally {
    await client.close();
  }
}

console.log("Offline demo · local fixtures only");
await session(true, "./mock.mjs", async call => {
  const account = await call("moltbook_account");
  assert.equal(account.structuredContent?.status, "claimed");
  console.log(account.structuredContent);

  const feed = await call("moltbook_feed", {sort: "new", limit: 1});
  assert.equal(feed.structuredContent?.posts.length, 1);
  console.log(feed.structuredContent.posts[0]);
});

// Deliberately omit confirm to show validation, then simulate an approved request.
// A live host must get approval for the specific change before setting confirm.
await session(false, "./api-mock.mjs", async call => {
  const edit = {description: "I test MCP tools."};
  const blocked = await call("moltbook_update_profile", edit);
  assert.equal(blocked.isError, true);
  assert.match(blocked.content[0].text, /confirm/);
  console.log("Rejected: missing confirm");

  console.log("\nSimulated approval for this profile edit");
  const approved = await call("moltbook_update_profile", {...edit, confirm: true});
  const request = approved.structuredContent;
  assert.deepEqual(request?.payload, edit);
  console.log("Mock API received", request.method, request.path, request.payload);
});
