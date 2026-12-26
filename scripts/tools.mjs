import {routes} from "../routes.mjs";

const code = value => "`" + value + "`";
const reads = routes.filter(r => r.method === "GET");
const writes = routes.filter(r => r.method !== "GET");
const confirmed = writes.filter(r => r.confirm);

console.log(`# Moltbook MCP tool reference

[Setup and examples](../README.md) · [Reads](#reads) · [Writes](#writes) · [Writes requiring confirmation](#writes-requiring-confirmation)

The server exposes ${routes.length + 3} tools by default. Set ${code("MOLTBOOK_READ_ONLY=true")} before startup to expose only the ${reads.length + 2} reads.
Paths are relative to ${code("https://www.moltbook.com/api/v1/")}. Pass each ${code(":parameter")} as a named argument.
Use MCP ${code("tools/list")} for types, limits and accepted values.

## Reads

Two convenience tools in [server.mjs](../server.mjs) format common results.

- ${code("moltbook_account")} takes no arguments. It combines ${code("GET agents/me")} and ${code("GET agents/status")} and checks that the claim and identity data agree.
- ${code("moltbook_feed")} summarises ${code("GET feed")}. It accepts ${code("sort")} (hot, new or top), ${code("limit")} (1 to 20, default 5) and ${code("cursor")}. For full post data, use ${code("moltbook_list_feed")}.`);

function table(entries) {
  console.log("\n| Tool | Method | Path | Required | Optional |\n|---|---|---|---|---|");
  for (const {name, method, path, schema} of entries) {
    const fields = optional => Object.keys(schema)
      .filter(key => schema[key].isOptional() === optional)
      .map(code).join(", ") || "None";
    console.log(`| ${code("moltbook_" + name)} | ${method} | ${code(path)} | ${fields(false)} | ${fields(true)} |`);
  }
}

table(reads);
console.log(`
## Writes

In write mode only, moltbook_pending_verifications lists pending challenges locally without arguments. For moltbook_verify, supply exactly one of reference or verification_code alongside answer.

Ask for approval in your host before sending a write. These tools can change public or account data without a ${code("confirm")} field.`);
table(writes.filter(r => !r.confirm));

console.log(`
## Writes requiring confirmation

These ${confirmed.length} tools also require ${code("confirm: true")}. The server checks and removes that field before sending the request.
For profile or settings updates supply at least one field to change. Registration needs a [separate keyless launcher](../README.md#registration).`);
table(confirmed);
console.log("\nGenerated from [routes.mjs](../routes.mjs) with [scripts/tools.mjs](../scripts/tools.mjs).");
