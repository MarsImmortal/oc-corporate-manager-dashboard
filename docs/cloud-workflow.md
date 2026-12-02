# Cloud newsletter workflow

Deletion/review repair approved 2 December 2026: follow `docs/source-dismissals.md` before rendering either cadence. The cloud ledger enables `matter-discovery-v1`; every non-dismissed active/changed matter requires an actual issue-specific search, with `kind:'related-matter'`, `matterIds:[id]` and a concrete evidence-based `basis`. Generic Inbox/Sent/Archive inventories cannot substitute for related review, even for uncertain assessments. Check tracked source deletion using full Deleted Items pagination and exact reviewed identities. Persist dismissals separately through `source-dispositions`, never as fake resolutions or a new mailbox coverage cutoff. Use the bundled `source-dismissals.mjs`, updated `backlogAt` and cloud client to exclude dismissed matters and recalculate all dependent counts. On the first repaired run review all remaining active issues, not just newly received messages. Runtime artifact names can be discovered with authenticated GET `?action=artifacts&runId=...`; follow its cursor when present. This repair does not change schedules, recipients, comment access or send deduplication.

The hosted Site supplies the approved source bundle and one authoritative runtime ledger. The Site MCP tool `start_newsletter_workflow` requires the verified Site owner. Verify the separate Outlook connection's profile against the approved production mailbox address and connection ID in the private hosted schedule configuration. Stop if the production connection is unavailable or fails verification. Reader and commenter permissions are separate from workflow access.

Call the MCP tool and keep its short-lived session token only in memory. Use its `baseUrl` with `Authorization: Bearer <session.token>` for `/api/workflow`. Do not include tokens in prompts, files, shell arguments or output. A fresh cloud task must prove it can obtain this session and use the approved production Outlook connection. An unavailable connection is a concrete failure. Report the failure and preserve the cloud ledger and previous publication.

GET `?action=bundle` returns `{revision,files}`. Write each file into an isolated cloud source directory, rejecting absolute paths and `..`. This source includes `templates/dashboard/cloud-client.mjs`, the approved renderer, design, comments config and workflow documentation. Runtime evidence/HTML belongs in a separate artifact directory outside source Git. Do not commit any repository during routine runs.

Construct `CloudNewsletter` from the session. `await cloud.call('state')` returns `{version,sha256,state}`; retain its version. `await cloud.call('status')` returns current ledger metadata and delivery reservations/receipts. The `runs[].receipt` value is JSON text. Use the last accepted daily receipt's cutoff for daily coverage, not a preview or ledger review cutoff. Weekly reporting covers the latest seven Sydney calendar dates through cutoff. Separately collect all updates since ledger.reviewedThrough. Both cadences share this one cloud ledger. Local ledger files are migration backups, not an independent authority after cutover.

Follow `AGENTS.md`, `docs/related-mail-review.md`, `docs/backlog-workflow.md`, issue/building/comments instructions and template-local instructions. Fully paginate Inbox/Sent and related searches using returned cursors; fetch complete available bodies sequentially in batches of four to avoid rate limits. Retry transient failures safely. Keep incomplete matter history uncertain and carried open. Preserve earlier opening dates, context reviews, all issue categories and exact Outlook source anchors. Age is calculated at the current cutoff. Exclude newsletter delivery copies and do not count older context in reporting metrics. Quiet days still show the full active backlog.

Apply a reviewed delta using `cloud.call('review',{expectedVersion:version,review})`. The server runs the same `reconcileBacklog` validation and optimistic version check. It requires current `related-mail-v1` reviews for all active/changed matters. On conflict reread and reconcile; never replace a ledger with a new-period selection. Re-read `state` after save and call `backlogAt(state,cutoff)` for the edition. Persist raw collection, reviewed evidence, delta, edition JSON, HTML and audits through `cloud.artifact(runId,name,utf8Content)`; each write verifies stored SHA. Names/runId accept letters, numbers, hyphens, underscores and periods only. Fail explicitly if durable writes fail.

Supply authored short summaries, stable buildings/issues and all required registers. Use `await cloud.publish(data,state)`: it calls `attachCommentMatters` before the approved renderer, uploads HTML and verifies its stored hash. Save the returned exact `html` to the cloud artifact directory and attach that same file to the authorised email. The stable online link remains `/newsletter`. Older cutoffs cannot replace newer editions. Publication does not establish email success.

Before sending, check receipt records and the approved mailbox's fully paginated Sent Items for the exact edition subject, date and recipients. Do not duplicate an accepted daily edition. Then reserve its delivery with `cloud.call('reserve',{cadence:'daily',editionDate:'YYYY-MM-DD',runId,recipients:[...]})`. A conflict blocks sending; inspect state/Sent Items instead. Reservations never expire automatically, because an interrupted send may have been accepted. Do not release/retry an ambiguous send blindly. A recovery that finds the accepted mail may finalize its existing reservation using that reservation's runId and exact evidence.

Daily To is exactly the three approved daily recipients. Weekly To is the approved weekly recipient only. Use the exact To addresses and subject conventions from the private hosted schedule configuration for sending and duplicate checks. The daily subject uses the Sydney edition date. The weekly subject uses its reporting dates. Leave CC and BCC empty and save to Sent Items. Use Outlook `send_email` with a short plain-text introduction, the stable online link and the HTML attachment from the cloud artifact directory (<3 MB). Start daily work at 8:00 Australia/Sydney, including weekends and DST. Processing can finish after the trigger.

After an accepted send, locate the exact item in Sent Items and confirm recipient addresses, subject, time, attachment presence and empty CC/BCC. Save via `cloud.call('receipt',{cadence,editionDate,runId,receipt:{cutoff,recipients,subject,attachment,sentItemsEvidence:[...],sendResult,...}})`. This independently advances successful delivery coverage. Accepted sending is not proof of every recipient's Inbox delivery. Reconcile ledger reviews independently of sending. Report concrete failures and missing dates; never relabel an old edition as fresh or fabricate backdated deliveries.

Migration test: verify the approved production Outlook profile, a fully paginated bounded Inbox/Sent collection and a complete-body fetch. Verify cloud state and the source bundle in a fresh hosted task, then store and read back an audit artifact. Render the latest already-reviewed edition with its original cutoff and metrics and verify idempotent cloud publication. Send the HTML attachment to the three approved daily recipients using a separate `test` reservation and receipt and the approved migration test subject with the Sydney test date. Label it as the existing dated, reviewed snapshot. Do not change the last successful daily cutoff for a test. Disable the local daily schedule only after this hosted test succeeds. Keep the approved weekly timing and audience and use the same cloud state after cutover.

## Cloud workflow chart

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
        Send["Send through the approved Outlook connection<br/>Include the online link and same HTML attachment<br/>Use approved recipients and empty CC/BCC"]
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
        TestSend["Send a clearly labelled test to the approved daily recipients<br/>Verify the attachment and record a separate test receipt"]
        Cutover["After the test succeeds, pause local schedules<br/>Keep the cloud ledger authoritative for both editions"]
        Test --> Replay --> TestSend --> Cutover
    end
```

The publication check verifies the stored HTML. The separate send check verifies that Outlook accepted the email and saved it to Sent Items. Individual recipient inboxes require separate confirmation.
