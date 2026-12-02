# Interactive manager workspace prototype

Local, fictional design review for the future Outlook-connected app. This is separate from the approved newsletter previews. It uses the current `render-newsletter.mjs`, `issue-types.mjs` and `building-summary.mjs`; the build bundles those same functions for browser rerendering.

The compact header and four metric cards lead into correspondence. Laptop screens retain the table and right-hand event/attention stack. Phones show tappable issue/message cards, with attention and events following correspondence. Search is visible; advanced filters expand from one button. Buildings expand into issues; peer mail is a separate collapsed section. Full registers and Source details remain available.

Run from the repository root:

```powershell
node templates/dashboard/prototype/build.mjs
node templates/dashboard/prototype/serve.mjs
```

Open `http://127.0.0.1:4178`. The generated `dist/index.html` is also self-contained and can be opened directly. Fonts use the existing Google Fonts link and have local fallbacks.

Try an issue title, change its working status, use search/Filters, expand Buildings, or click a metric card. **Demo email** advances through three authored scenarios:

1. A roof inspection reply updates the latest email and attention signal, preserving the original opening date.
2. A separate lift fault adds an issue to Banksia Court, updating counts and cards.
3. An explicit committee approval resolves only the quote-decision request. Its activity and resolution history remain accessible in Latest updates.

Options contains an opt-in 12-second automatic demonstration and Reset demo. Counts start at 8 open matters, 14 simulated reporting-period messages, 3 events and 2 attention items. Later stages recalculate these values from the scenario. Six of the messages are fictional received peer-manager messages.

All content is fictional. No mailbox has been scanned or connected. No Outlook source URLs are invented: Open in Outlook is disabled in the details panel. State exists only in page memory and resets on reload. This demonstration does not write to the production per-mailbox backlog. Real integration will need authenticated mailbox access, an authorised evidence store, background synchronisation, and the persistent ledger workflow in `docs/backlog-workflow.md`.

Verification:

```powershell
node --test templates/dashboard/prototype/model.test.mjs templates/dashboard/building-summary.test.mjs templates/dashboard/issue-types.test.mjs templates/dashboard/open-backlog.test.mjs
```
