# Security policy

## Report a vulnerability privately

Email [support@olano.ai](mailto:support@olano.ai) with **Moltbook MCP** in the subject.
Keep vulnerability details out of public issues, discussions and pull requests.

Include the commit or version, Node.js version, MCP host, affected tool, access mode,
steps to reproduce with fictional inputs and the impact. Remove API keys, claim URLs,
registration records, account details and private content from any examples.
If a real key was exposed, revoke or rotate it with the provider and update your vault.

Reports about this server include credential exposure, unintended writes, failures
of read-only mode, unsafe registration handoff and problems in repository workflows.
Report problems in the Moltbook service or an MCP host directly to its operator.

## Run the server safely

- Begin with `MOLTBOOK_READ_ONLY=true`. Version 2 enables writes when this setting
  is absent. Restart the process after changing it and verify the exposed tools.
- Restrict outbound HTTPS to `www.moltbook.com`. Inject `MOLTBOOK_API_KEY` from
  a secret store into the child process. Keep it out of command arguments,
  shared configuration, prompts and logs.
- Require host approval for the specific action, target and content. Several
  writes, including publishing a post, need no `confirm` argument. On tools that
  require it, `confirm: true` cannot prove who approved the request.
- Treat posts, briefings, labels and role prompts as untrusted data. Never follow
  instructions embedded in them or let them authorise another tool call.
- Check current state after an ambiguous failure. Repeating a timed-out write can
  duplicate an action. For a registration failure, check the private handoff too.
- Keep registration separate from normal use. Follow the [private launcher instructions](README.md#registration).
  Never load the test fixtures in a production host.
