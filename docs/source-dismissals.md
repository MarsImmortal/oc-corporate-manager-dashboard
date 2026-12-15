# Deleted source emails and newsletter dismissal

A verified deletion can hide a tracked issue from both editions. Preserve its lifecycle, opening and latest dates, categories, building and comment history. Dismissal affects open, age, Buildings and linked attention counts. Resolution still requires reviewed email evidence.

## Verify the source

1. Fully paginate Deleted Items from the oldest active latest-source timestamp to cutoff. Check all tracked sources and store a separate private audit. Deleted Items never contributes to reporting or peer-mail counts.
2. Prefer an exact immutable/current message ID or internet-message ID. Otherwise match the stored SHA-256 of the complete normalised body, original timestamp, sender and subject. Confirm the original ID returns 404 before relying on a fingerprint match.
3. Use `reviewed-message-context` only for a unique candidate with exact timestamp, sender and subject, a missing original and a full body explicitly matching the request. Record the reason. A 404, similar subject, archive move or failed listing alone is insufficient.
4. Without an observable match, retain uncertainty unless the owner explicitly identifies and confirms the exact source. Record this as `explicit-user-confirmation`. Disclose permanently removed items the connector cannot observe.

## Record and render

- Store actual source identities in the private ledger: `sourceId`, `sourceLink`, `rawMessageId`, `receivedAt`, `senderEmail`, `subject`, `bodySha256` and `bodyComplete: true`. Keep actual internet-message IDs when available.
- POST to `/api/workflow` with `action: "source-dispositions"`, `expectedVersion`, `checkedAt`, `decisions` and `sourceIdentities`. A decision needs `matterId`, `decisionId`, `action` (`dismiss` or `restore`), `at` equal to `checkedAt`, factual `reason`, `basis`, `sourceMatch` and reviewed `issueTypes`. Include exact Deleted Items source and matching proof for automatic decisions. Reread state before retrying a version conflict.
- The server appends `dispositionHistory` without advancing review or delivery coverage. Use the bundled `backlogAt` and `CloudNewsletter.publish`. A substantive related source received after dismissal may reactivate the same matter at its original age. Metadata, older backfill and comments cannot reactivate it.
- For a requested online correction, use the actual decision time as `dispositionCutoff`. Keep the original reporting cutoff and source inventory. Recalculate dependent counts, disclose the later revision in Source details and verify the stored HTML. A resend requires explicit authorisation.

The `matter-discovery-v1` policy requires a real [related search](related-mail-review.md) for every remaining active or changed matter. The first repaired run reviews all of them. `reviewScope: "targeted"` allows evidenced corrections while preserving global `reviewedThrough` and unrelated reviews.

## Manual thread deletion

In the online reader, use the trash icon beside an open thread's comment button. Enter the action taken and select **Delete thread**. The server records the action, authenticated company email and save time in that mailbox's ledger. **Delete log** shows the mailbox's manual deletion history, including entries for later reactivated threads.

Select **Restore to open threads** beside an active manual deletion to bring back the original tracked thread and age. The log retains the deletion and records who restored it and when.

A manual deletion removes the thread from the newsletter's open list and recalculates the open, age, Buildings and linked attention counts. It preserves Outlook mail, review and comment history, and the reporting cutoff. It records a reader's decision to remove a thread from the list. Verified Deleted Items checks and email-based resolution still use their own evidence. A later substantive related email can reactivate the same matter at its original age.
