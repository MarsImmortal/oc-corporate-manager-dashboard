# Fictional manager workspace

This local demo reuses the newsletter renderer for an interactive desktop and phone workspace. It uses fictional mail, no mailbox access and page-memory state that resets on reload.

```sh
node templates/dashboard/prototype/build.mjs
node templates/dashboard/prototype/serve.mjs
```

Open [localhost:4178](http://127.0.0.1:4178) or the self-contained [HTML build](dist/index.html). Click an issue, filter the register, expand a building or open a metric. **Demo email** runs three scenarios:

1. A reply updates the latest email and attention without resetting age.
2. A separate lift fault adds a tracked issue.
3. An explicit approval closes the quote decision and preserves its history.

**Options** contains Reset demo and an opt-in automatic demo. Open in Outlook is disabled. Run `node --test templates/dashboard/prototype/model.test.mjs` from the repository root to verify the scenarios.
