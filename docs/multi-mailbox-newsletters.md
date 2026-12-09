# Separate mailbox editions and a combined reader

The production reader uses one approved design with independent profiles for the **primary manager** and **second manager**. Each has its own mailbox-keyed versioned ledger, source inventory, comment identities, daily receipt, artifact namespace and latest edition. Daily and weekly editions of the same mailbox share that mailbox's ledger. The primary manager's existing URLs, storage keys and comment rooms remain valid. Only the primary manager has an enabled weekly task.

## Audience update approved 9 December 2026

- Each manager receives only the daily link for their own edition.
- The two approved combined-edition recipients receive one daily email with one website link. The website's **Manager** dropdown lets them switch editions.
- Send every daily and weekly newsletter email as plain text with a website link and zero attachments.
- This replaces the earlier daily distribution list. Keep the primary manager's weekly audience and Tuesday schedule.

The Site's workflow policy and private task settings enforce exact delivery addresses. The [online reader's sign-in policy](online-newsletter.md#access-and-storage) includes the approved reader exception for Earl. Comments and direct issue links require the exact `@advancestrataconsulting.com.au` domain.

## Operator checklist

1. Verify each Outlook connection's actual profile independently. A connection appearing in the connection list is insufficient if message tools remain bound to a different mailbox. Never copy another mailbox's messages, ledger or counts to fill an unavailable view.
2. Start an owner session with `manager` set to the mailbox's approved profile key from private task settings. Use the returned mailbox-scoped token through `CloudNewsletter`. Cross-mailbox requests are rejected. Existing unexpired legacy tokens retain access to the primary mailbox only.
3. Load that mailbox's state and successful daily cutoff. Review and persist evidence using the existing cloud and related-mail workflows. Initialisation is publisher-only and cannot overwrite existing state. An empty new-mailbox bootstrap requires explicit complete initial-review evidence and a verified profile. The primary mailbox's migration state cannot be reset to empty.
4. Render and publish each reviewed edition independently. Use `/newsletter?manager=<approved-profile-key>` with the configured key for that mailbox. A missing edition displays its own unavailable page, never another manager's edition.
5. Before each individual send, reserve that mailbox's daily date and check its Sent Items and receipt. Send the matching website link to the matching manager only. Keep the existing 8:00 am Sydney daily trigger. Review and sending finish after processing.
6. For the combined email, verify both independently reviewed daily publications for the same scheduled Sydney date. Record both publication references, cutoffs, stored HTML hashes and ledger versions in the private delivery audit.
7. Reserve cadence `combined` through the second mailbox's coordinator using the exact combined audience. Its reservation and accepted receipt are separate from both individual daily receipts. Verify the exact recipients, subject, timestamp, plain-text reader link and zero attachments in the Sent Items copy before recording success. Combined delivery does not advance either mailbox's review or daily cutoff.

If either mailbox cannot be verified or freshly reviewed, hold the combined send and report the exact blocker. Do not send an old snapshot as a fresh combined edition. Enable the new scheduled path only after real mailbox collection, rendering, publication and sending have been tested; a saved schedule alone is not verification.
