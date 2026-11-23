# Newsletter layout

Include an Issue filter in Open correspondence, All messages and Peer OC managers, using `issue-types.mjs`: Maintenance issue, New proposal, General enquiry, OC certificate review, AGM Doc pack review, Invoice pending payment, AGM meeting, plus Other for nonmatches/uncertain classification. Save an `issueTypes` array on source records and backlog matters, using the IDs in `ISSUE_TYPES`. Multiple categories may apply. Categorise from reviewed message/matter context, not a subject keyword alone; distinguish OC certificates from insurance certificates and current AGM pack review from old AGM records requested for litigation. Payment categories need evidence of payment/approval still pending; an invoice mention alone is insufficient. Issue labels do not determine open/closed state, restart ages, merge matters or change counts. Preserve categories through carry-over. See `docs/issue-filters.md`.

Open-thread carry-over is required for both daily and weekly newsletters. Use one persistent per-mailbox ledger outside the repository via `templates/dashboard/open-backlog.mjs` and `update-backlog.mjs`; follow `docs/backlog-workflow.md`. New-period messages are an incremental review, never a replacement open list. Keep every unresolved matter across date windows and quiet days until explicit evidence resolves that particular matter. Preserve stable IDs; never match solely by subject, property or sender. A reply/acknowledgement, age, archival or silence is not closure. Keep the resolution history. Show “Open for” from the earliest evidenced outstanding request and “Latest email” separately; replies do not reset opening dates. The age bar, filters and oldest-first order use open duration, not email recency. Use ≥ for earliest-observed/minimum opening ages and Unknown when no opening evidence exists. Keep ledger/history messages outside the reporting-period Messages scanned and peer-mail counts; disclose coverage and incomplete backfill only in Source details.

Always include a separate “Peer OC managers” section listing every received source email whose actual sender address has the exact domain `advancestrataconsulting.com.au`, regardless of inferred open/closed state. Retain `senderEmail` and `direction` (`received`/`sent`) on source-register records; classify using sender metadata, never display names, quoted senders or recipient addresses. Exclude sent messages and newsletter delivery copies. Show sender, subject, received date and direct Outlook source link. Keep the section compact with five recent messages and an expandable remainder. It is a subset of the existing source inventory: do not add a fifth metric card or double-count messages.

Design refinement approved 18 November 2026: keep the newsletter clean and minimal. Do not show Print / PDF or Open Outlook header controls, duplicate manager labels, or explanatory coverage/limitation paragraphs in the main dashboard. Keep the reporting period, metrics and actual newsletter content prominent. Place required source coverage, inference limits and snapshot metadata in a collapsed “Source details” section at the bottom. Retain direct Outlook links on individual items, metric interactions, filters and complete registers.

The primary newsletter design, approved on 11 November 2026, is the current `templates/dashboard/render-newsletter.mjs` with `templates/dashboard/newsletter-design.css`: larger bold text, tinted metric cards, teal correspondence/progress, blue scanned-message metrics, violet events, amber attention cards and labelled age badges. Use this design for all future newsletters until the user requests further changes. `templates/dashboard/index.html` is its fictional preview. The original reference below remains unchanged; do not revert the approved design layer to the reference's smaller typography.

For all future newsletters in this project, use `templates/dashboard/projectDashboard.html` as the visual boilerplate. It is an unchanged copy of the original reference.

Use `templates/dashboard/render-newsletter.mjs` to produce newsletters. Preserve the reference’s compact header, IBM Plex Sans and Fraunces fonts, neutral background, four metric cards, age bar, left-hand table, right-hand cards, responsive breakpoints and landscape print layout. Do not substitute a large coloured masthead or a single-column editorial layout.

Retain the events, attention and open-correspondence sections. Keep real Outlook message links as native HTTPS anchors opening Outlook on the web directly in a new tab. Do not create an intermediate message HTML page or fabricate source URLs.

Default for every daily, weekly or other newsletter: use the approved layout in `templates/dashboard/render-newsletter.mjs`, with the compact dashboard header, age bar, left correspondence table and progress section, plus stacked event and attention cards on the right. Preserve this layout unless the user requests a change.

Always retain the four summary cards in this order, calculating their values for each newsletter:

1. Selected open threads
2. Messages scanned
3. Upcoming dated events
4. Items with attention signals

Where conversation IDs are unavailable, disclose that the first count represents selected email source items rather than distinct conversations. Retain the card labels and order; never reuse a previous newsletter's counts as new data.

Keep real mailbox data outside this repository. Save generated real-data newsletters in the task’s authorized artifact directory; keep only fictional samples, source code and generic instructions here. Disclose source coverage and inference limits. The old reference’s random records and priority score are visual-demo code, not extraction rules.
