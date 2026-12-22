# Cloud newsletter workflow

**Daily** starts at 8:00 am Australia/Sydney, including weekends and DST. Each manager's individual edition goes only to that manager. The combined edition goes to the two approved recipients. See [mailbox separation and delivery](multi-mailbox-newsletters.md). **Weekly** retains Tuesday at 9:00 am Sydney time for the primary manager only. Processing can finish after the trigger. Hosted delivery was verified for the primary manager on 30 November 2026 and both desktop schedules are paused. New mailbox delivery requires its own verification.

## Run checklist

### Hourly website refreshes

Requested 21 December 2026: the existing daily cloud coordinator runs every hour, including weekends, and updates both online manager views. It sends no hourly email. Accepted same-day delivery receipts suppress only the relevant email step; they must not stop website refreshes.

Use the scheduled hourly cutoff and a rolling 24-hour reporting inventory for ordinary refreshes. Keep the full carried backlog. At the primary 8am email attempt, preserve coverage from the last accepted individual daily receipt, including any missed daily period. Review mailbox changes since the shared ledger's reviewedThrough independently of the reporting inventory. Publish and verify each mailbox separately. Use stable UTC-hour checkpoint IDs to avoid collisions during Sydney DST changes.

Daily notification eligibility starts at 8am Australia/Sydney. Send only daily-date individual or combined deliveries not already accepted, with the existing exact recipients, plain-text website links, zero attachments and separate reservations/receipts. Later hours can recover a missing daily delivery; they never resend an accepted delivery. Website publication does not update email delivery coverage. The Tuesday 9am weekly task remains separate.

Hourly, daily and weekly runs share each mailbox's optimistic versioned ledger. On a conflict, reread and reconcile; never move reviewedThrough backwards or replace a newer publication with an older snapshot. Preserve current manual dismissals and restores. Save verified phase checkpoints, and keep successful hourly work quiet. The saved automation prompt is authoritative for hourly refresh versus once-daily delivery gates.

### Scheduled email edition checklist

1. **Authenticate.** Start `start_newsletter_workflow` as the verified Site owner. Independently verify the Outlook profile against the production mailbox and connection ID in private schedule settings. Keep the short-lived bearer token in memory. Stop if either access check fails.
2. **Load inputs.** Download `bundle` into an isolated source directory, rejecting absolute paths and `..`. Read `state` and `status` for the verified session mailbox. Use one versioned cloud ledger per mailbox, shared by that mailbox's cadences. Never substitute another mailbox's state. The local migration backup must never overwrite cloud state.
3. **Set windows.** Daily reporting starts at the last accepted daily receipt's cutoff. Weekly covers the latest seven Sydney calendar dates through cutoff. Independently collect updates since `reviewedThrough`. Exclude newsletter deliveries and older context from reporting counts.
4. **Review Outlook.** Fully paginate reporting and related searches. Fetch complete available bodies sequentially in batches of four and retry transient failures. Follow [related-mail review](related-mail-review.md) and [source dismissals](source-dismissals.md). Every remaining active or changed matter needs a real issue-specific search. Carry incomplete matters as uncertain.
5. **Reconcile.** Submit `review` with `expectedVersion` and current `related-mail-v1` assessments. On conflict reread and reconcile. After saving, reread state and take `backlogAt(state, cutoff)`. Save raw collection, reviewed evidence, delta, edition JSON, HTML and audit artifacts outside Git. Verify durable writes by hash.
6. **Publish.** Use `cloud.publish(data, state)` to attach stable comment identities, render, upload and verify stored HTML. Keep the verified HTML in private publishing storage. A newer cutoff remains latest. See [Publish and verify](#publish-and-verify).
7. **Send once.** Check receipts and all matching Sent Items by exact subject, Sydney edition date and recipients. Reserve delivery by cadence/date/run ID before sending. Use the approved addresses and subject conventions from private settings, no CC/BCC, and the stable reader link in a plain-text body with zero attachments. Save a copy to Sent Items.
8. **Verify delivery.** Match the exact Sent Items copy, including time, recipients, subject, plain-text website link and zero attachments. Record the receipt with cutoff, subject, link, send result and Sent Items evidence. This confirms Outlook accepted the send and advances delivery coverage for the individual cadence.

## Publish and verify

The online reader uses ChatGPT sign-in and checks the company email domain. The reader serves edition HTML from private storage. Keep real mail, rendered editions and credentials outside source Git.

For an approved upload from a reviewed local artifact, run from the repository root.

```sh
node templates/dashboard/publish-newsletter.mjs --input "REVIEWED-EDITION.json" --config "PRIVATE-PUBLISHER.json"
```

The private config supplies the publisher credential, mailbox and backlog path. The publisher verifies the stored HTML hash and saves a receipt alongside the artifact. Use the original reporting cutoff for layout revisions. Publish before sending, and follow the delivery checklist separately.

## Recovery and audit

### Durable recovery checkpoints

Use a stable run ID `<manager>-daily-<Sydney edition date>` and keep the original 8:00 am cutoff for all attempts that day. Discover earlier artifact runs through authenticated `GET /api/workflow?action=artifact-runs&mailbox=<profile>` and follow its cursor; then use `artifacts` to discover files within each run. Do not guess filenames or restart a saved review from an empty ledger.

Save and hash-verify `checkpoint.json` after collection, accepted review, rendering, verified publication, and accepted delivery. Include the mailbox, edition date/cutoff, stage, ledger version/hash, completed pagination cursors and named source/edition artifact references with hashes. Persist collection and review evidence before a ledger update, and the edition model before publication. Reread the manifest after saving. No tokens belong in checkpoints.

On recovery, verify referenced bytes, the mailbox, cutoff and the latest ledger/receipts. Reuse saved full collection and approved reviews; recalculate views from the current shared ledger at the original cutoff so later reviews and user dismissals are preserved. Resume the first unfinished stage. A publication without a receipt requires Sent Items reconciliation before sending. An ambiguous send must never be retried automatically.

The cloud client retries read-only network failures and HTTP 408/429/500/502/503/504 with bounded backoff and Retry-After handling. It does not automatically retry writes. Recover a lost write response through readback and version/reservation checks. A failed executor cannot run its own retry loop, so scheduled recovery attempts must check the same day's receipts and resume missing stages only. Record failures clearly even when the scheduler labels the attempt completed.

| Condition | Response |
| --- | --- |
| Core collection, authentication, artifact write or publication fails | Report the concrete failure. Preserve the last verified edition and report missing dates. |
| Related-mail retrieval is incomplete | Record the actual search and limits. Keep the affected open matter uncertain. |
| Reservation conflict or unclear send response | Keep the reservation and inspect Sent Items and receipts. Reservations do not expire automatically. Use the original reservation's run ID if exact evidence confirms an accepted send. |
| Edition already sent | Skip duplicate delivery. A corrected online edition keeps its reporting cutoff and separate publication verification. |

Use the authenticated `/api/workflow` endpoint via the bundled cloud client. `state` returns ledger data, version and SHA-256. `status` returns reservations and receipts, with `runs[].receipt` as JSON text. Discover artifact names with `artifacts` and `runId` and follow the cursor. Artifact/run names accept letters, digits, hyphens, underscores and periods. Keep credentials, artefacts and real mailbox data out of source Git.

<details>
<summary>Migration test and cutover checklist</summary>

Verify the production profile, a fully paginated bounded Inbox/Sent collection, a full-body fetch and cloud state in a fresh hosted task. Store and reread a hashed audit artifact. Republish the existing reviewed snapshot with its original cutoff and metrics. Send a clearly labelled migration test to the approved daily recipients with a separate `test` reservation and receipt. Verify the Sent Items copy, plain-text website link and zero attachments before pausing local schedules. Test receipts never advance the daily delivery cutoff.

</details>

<details>
<summary>Detailed workflow chart</summary>

```mermaid
flowchart TD
    subgraph Start["1 · Start the hosted run"]
        Daily["Daily · 8:00 am Sydney<br/>Every day, including weekends<br/>Approved daily recipients"]
        Weekly["Weekly · Tuesday 9:00 am Sydney<br/>Approved weekly recipient"]
        Access{"Owner workflow session and<br/>approved Outlook connection verified?"}
        Daily --> Access
        Weekly --> Access
        Access -- Yes --> Bundle["Keep the session token in memory<br/>Load the approved renderer and workflow bundle"]
        Bundle --> State["Read the shared cloud backlog version<br/>and delivery records"]
        State --> Windows["Set reporting and review windows<br/>Daily: from the last accepted daily send cutoff<br/>Weekly: latest seven Sydney dates<br/>Ledger: review changes since its last cutoff"]
    end

    subgraph Review["2 · Review Outlook and update the backlog"]
        Collect["Fully paginate Inbox, Sent Items and related searches<br/>Check accessible Archive and fetch available full bodies"]
        Deleted["Check tracked deletions against fully paginated Deleted Items<br/>Record confirmed dismissals separately and update counts"]
        Assess["Search for each active or changed issue using specific evidence<br/>Keep incomplete reviews uncertain and open<br/>Require explicit email evidence to close an issue"]
        Save{"Versioned backlog update accepted?"}
        Reload["Reread the latest version<br/>and reconcile the reviewed changes"]
        Snapshot["Read back the saved backlog at the edition cutoff<br/>Carry forward unresolved issues and original opening dates"]
        Artifacts["Save collection, evidence, reviewed changes,<br/>edition data and audit records outside Git"]
        CheckArtifacts{"Stored artifacts verified by hash?"}
        Collect --> Deleted --> Assess --> Save
        Save -- Version conflict --> Reload --> Save
        Save -- Yes --> Snapshot --> Artifacts --> CheckArtifacts
    end

    subgraph Publish["3 · Render and publish"]
        Render["Prepare short summaries and registers<br/>Link stable comment rooms and render approved HTML"]
        Verify{"Published HTML verified by hash?"}
        Ready["Serve the edition at /newsletter<br/>Keep newer editions safe from older runs<br/>Save the exact HTML for email"]
        Render --> Verify
        Verify -- Yes --> Ready
    end

    subgraph Delivery["4 · Send once and verify"]
        Check["Check delivery receipts and fully paginated Sent Items<br/>Match edition subject, date and recipients"]
        Prior{"Matching send or<br/>existing reservation?"}
        Reserve{"Delivery reservation acquired?"}
        Send["Send through the approved Outlook connection<br/>Use a plain-text website link and zero attachments<br/>Use approved recipients and empty CC/BCC"]
        Confirm{"Exact Sent Items copy verified?"}
        Recover["Inspect the existing receipt, reservation and Sent Items<br/>Use the original reservation if a send is confirmed"]
        Outcome{"Send status established?"}
        Receipt["Record the separate delivery receipt<br/>Advance successful delivery coverage"]
        Done["Edition already recorded<br/>Skip duplicate email"]
        Hold["Report the unresolved send<br/>Keep the reservation and hold retries"]
        Check --> Prior
        Prior -- No --> Reserve
        Prior -- Yes --> Recover
        Reserve -- Yes --> Send --> Confirm
        Reserve -- Conflict --> Recover
        Confirm -- Yes --> Receipt
        Confirm -- Unclear --> Recover
        Recover --> Outcome
        Outcome -- Receipt already recorded --> Done
        Outcome -- Sent copy verified --> Receipt
        Outcome -- Still unclear --> Hold
    end

    Windows --> Collect
    CheckArtifacts -- Yes --> Render
    Ready --> Check
    Access -- No --> Fail["Stop and report the specific failure"]
    Save -- Validation or storage failure --> Fail
    CheckArtifacts -- No --> Fail
    Verify -- No --> Fail

    subgraph Migration["One-time migration verification"]
        Test["Run in a fresh hosted task<br/>Verify Outlook access, collection and full-body retrieval<br/>Read the cloud bundle and backlog, then verify audit storage"]
        Replay["Republish the existing reviewed snapshot<br/>Preserve its cutoff and metrics"]
        TestSend["Send a clearly labelled test to the approved daily recipients<br/>Verify the plain-text link and zero attachments and record a separate test receipt"]
        Cutover["After the test succeeds, pause local schedules<br/>Keep the cloud ledger authoritative for both editions"]
        Test --> Replay --> TestSend --> Cutover
    end
```

The publication check verifies the stored HTML. The separate send check verifies that Outlook accepted the email and saved it to Sent Items. Individual recipient inboxes require separate confirmation.

</details>
