# Backlog workflow

Daily and weekly editions share one versioned ledger per mailbox. The [hosted ledger](cloud-workflow.md) is authoritative. The reporting window controls message counts. Unresolved matters carry forward on quiet days.

| Action | Required behaviour |
| --- | --- |
| `open` | Create a stable matter ID with property, title, a factual note and opening evidence. Use `earliest-observed` unless the true opening is evidenced. An earlier `openedAt` requires matching `openingEvidence`. |
| `update` | Record the latest actual source and current summary. Preserve opening date and history. Review context before matching across subjects or conversations. |
| `resolve` | Supply `resolutionConfirmed: true`, a specific reason, exact resolution evidence and a complete current related-mail review. Close only the completed request. |
| `reopen` | Start a new opening cycle and preserve resolution history. Reactivating a [dismissed source](source-dismissals.md) keeps the original opening instead. |

Each change needs `id`, unique `changeId` and actual evidence with `id`, `at`, `webLink` and `sender`. An acknowledgement, payment instruction, missing email, archive move or silence is insufficient for closure. Leave incomplete reviews uncertain and keep carried open matters visible. See [related-mail review](related-mail-review.md).

`backlogAt(state, cutoff)` reconstructs the ledger view for a reviewed cutoff. **Open for**, sorting and age bands use the opening date. Show **≥** for minimum ages and **Unknown** when opening evidence is missing. **Latest email** shows the most recent actual correspondence. Keep older context out of Messages scanned and Peer OC managers. Disclose coverage and backfill limits in Source details.

## Local tooling

```sh
node templates/dashboard/update-backlog.mjs STATE.json REVIEW.json NEWSLETTER.json OUTPUT.html
node --test templates/dashboard/open-backlog.test.mjs
```

Use authorised paths outside Git for real data. The review carries `mailbox`, `cutoff` and `changes`. Edition and review cutoffs must match. The updater locks and atomically replaces the local file. Retry lock conflicts against the same state path. Keep delivery receipts separate from review state.
