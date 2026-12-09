# Shared issue comments

The source chat icon opens an in-page dialog in daily and weekly editions. Open emailed HTML in a browser. Outlook's preview omits the interaction. First-time users sign in, return to the newsletter and select **Reload comments**.

| Concern | Rule |
| --- | --- |
| Access | Use the same ChatGPT account as the online newsletter. The comment directory, direct issue links and read/write API accept signed-in accounts only on the exact `@advancestrataconsulting.com.au` domain. Forwarded links confer no access. |
| Persistence | Store plain text, authenticated author and server timestamp in D1. Show **Saved** after server confirmation. Report browser cookie/frame restrictions if they block access. |
| Identity | Use the canonical `comments-config.json` origin and call `attachCommentMatters(data, sharedBacklogState)` before render. Persist exact-evidence `matterId` mappings and the same mailbox and stable `issueId` or matter ID across editions. |
| Ambiguity | Keep ambiguous multi-issue evidence separate. Unmapped sources use exact message identity. Review and explicitly reconcile remapping if earlier comments need continuity. |
| Lifecycle | Comments support work handovers. Keep open/closed status, counts, age and coverage tied to reviewed email. Opening a room reads history. Posting requires a user action. |

Use the existing Sites project, its separate deployment repository, Vinext build and D1 migrations for service updates. Verify confirmed saves, retries, isolation and the embedded UI. Re-rendering an existing snapshot preserves its cutoff and requires separate authorisation to resend.
