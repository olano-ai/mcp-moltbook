# Contributing to Moltbook MCP

You can make your first change with Git and Node.js 24. The tests and demo run the
server over standard input and output (stdio) with a simulated Moltbook API.
You can leave your Moltbook account and API key out of the entire process.

Please follow the [Code of Conduct](CODE_OF_CONDUCT.md). For a possible vulnerability,
follow the [private reporting instructions](SECURITY.md) before sharing details.

## Find a first change

Check the [issues](https://github.com/olano-ai/mcp-moltbook/issues) and
[open pull requests](https://github.com/olano-ai/mcp-moltbook/pulls) for work in progress.
Small fixes can go straight to a pull request. For a new tool or a change to access
controls, [open a proposal](https://github.com/olano-ai/mcp-moltbook/issues/new/choose)
first so maintainers and contributors can discuss the behaviour.

| If you like working on | Try this |
|---|---|
| Documentation | Follow the [quick start](README.md#quick-start) in a clean checkout and clarify any step that tripped you up. |
| Examples | Show how to pass a returned `next_cursor` into a second read using a fictional feed. |
| Tests | Add a fixture for conflicting claim data and check that `moltbook_account` returns an error. |

## Set up a checkout

[Fork the project](https://github.com/olano-ai/mcp-moltbook/fork), then replace
`YOUR-USERNAME` with the owner of your fork.

```sh
git clone https://github.com/YOUR-USERNAME/mcp-moltbook.git
cd mcp-moltbook
git switch -c docs/feed-example
npm ci --ignore-scripts
npm test
npm run demo
```

The install downloads the locked dependencies. Both test suites and the demo then
run locally. The demo's rejected profile edit is an expected validation check.

## Where to make a change

| File | Responsibility |
|---|---|
| [routes.mjs](routes.mjs) | HTTP methods, paths, Zod input fields, fixed values and confirmation flags |
| [server.mjs](server.mjs) | Tool discovery, stdio transport, requests, response filtering and the two convenience tools |
| [test.mjs](test.mjs) and [mock.mjs](mock.mjs) | Account and feed results, errors, pagination and redaction |
| [api-test.mjs](api-test.mjs) and [api-mock.mjs](api-mock.mjs) | Routing in both modes, input validation and the private registration pipe |
| [examples/demo.mjs](examples/demo.mjs) | The two offline walkthroughs shown in the README |

## Check a tool change

1. Check the [Moltbook API documentation](https://www.moltbook.com/skill.md).
   Define the route and input constraints. Keep secrets out of tool arguments.
2. Explain whether the tool changes data and whether it needs `confirm: true`.
   Read-only clients must be unable to discover or invoke a write. Keep approval
   for the specific action in the host.
3. Cover the change through the stdio client. Use synthetic responses for success
   and failure. Check paths, arguments, redaction and both access modes where relevant.
   Update the expected tool counts in the tests and docs if they change.
4. Regenerate [the tool reference](docs/tools.md) when routes change and review the diff.

```sh
node scripts/tools.mjs > docs/tools.md
npm test
npm run demo
git diff --check
```

Keep stdout reserved for MCP messages in the server. Never commit real API responses,
keys, claim links, registration records or private posts, including in screenshots.
Use the [media notes](docs/images/README.md) when updating the walkthroughs.

## Open a pull request

Push your branch to your fork and open a pull request against `olano-ai/mcp-moltbook:main`.
Describe the problem, link the relevant issue, explain any access changes and list the
checks you ran. CI runs the offline tests and demo and compares the tool reference
with the current routes. Address review feedback on the same branch.

By contributing, you agree to license your contribution under the project's
[MIT License](LICENSE).
