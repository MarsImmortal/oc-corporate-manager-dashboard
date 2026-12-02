# Changelog

## Unreleased

- Temporarily removed the Building dropdown filter from newsletter/application correspondence, retaining the Buildings section and other filters.

- Added the owner-approved deleted-source dismissal policy, preserving issue/email/comment history while removing dismissed issues from newsletter counts. Strengthened related-email review so generic folder inventories cannot substitute for issue-specific searches, and added targeted corrections that do not advance global mailbox coverage.

- Migrated and verified cloud newsletter execution with an authenticated source bundle, versioned runtime backlog, evidence storage, exact-recipient delivery reservations and separate accepted-send receipts. Migrated existing state, verified a cloud test send with an HTML attachment to the three daily recipients, enabled daily 8am Sydney and weekly Tuesday 9am cloud schedules, and paused both local schedules. Main dashboard changes remain unstaged for manual commits.

- Added a stable online newsletter reader with daily/weekly editions, company-email sign-in, embedded existing comment rooms and an authenticated runtime publisher. Edition uploads preserve the reporting cutoff, resist older-run replacement and verify stored HTML; GitHub changes remain available for manual commits.

- Expanded newsletter comment participation on 25 November 2026: anyone with the newsletter/comment-service link can sign in to read and add comments, without the original three-person allowlist. Anonymous comment access remains rejected.

- Added a chat icon beside newsletter sources and an embedded issue-comment panel, with a private hosted comment store, authenticated authors, timestamps, retry-safe saves and persistent issue identities across editions. Workflow notes do not change email-evidenced backlog status. First-time sign-in is separate from the embedded commenting interaction.

- Added deeper related-email review for both newsletter cadences through the existing Outlook connector, with full-body retrieval, accessible Archive checks, per-matter coverage history and a backlog guard against closure from incomplete related-mail review. No separate Graph integration is required; full-conversation completeness is not asserted.

- Added a separate fictional interactive manager workspace prototype using the approved renderer. Includes a compact laptop layout, phone issue/message cards, expandable filters and peer mail, building drilldowns, a detail panel, working statuses and three simulated incoming-email scenarios. It has no mailbox connection; demo replies preserve opening dates and explicit resolution history remains available.

- Documented the newsletter as the first deliverable of OC Corporate Manager Dashboard. Added a fictional screenshot, demo instructions and GitHub Actions checks for the dashboard tests and generated previews. Generalised local prototype references and mailbox identifiers in the documentation.

- Added Issue filters for maintenance, proposals, general enquiries, OC certificate reviews, AGM document-pack reviews, invoices pending payment and AGM meetings, with Other as fallback. Multi-category matching works with existing search/building/age filters in open correspondence, all messages and peer mail. Categorised the saved backlog without changing lifecycle dates, status or counts; added generated-script interaction and persistence checks.

- Added a persistent per-mailbox open-matter ledger shared by daily and weekly editions, with stable IDs, evidence-backed resolution history, idempotent incremental updates and locked atomic writes. Restored previously dropped unresolved matters from saved snapshots. Open for, age bands and ordering now use opening evidence; Latest email updates separately. Minimum known ages are marked ≥. Added lifecycle/persistence tests and updated both scheduled workflows.

- Added a separate Peer OC managers section for received emails from the exact Advance Strata sender domain, using actual sender addresses and direction metadata. Includes all matching source items with a compact five-row preview and expandable remainder; existing summary metrics and source counts are retained.

- Simplified the newsletter on 18 November: removed Print / PDF and Open Outlook header controls, duplicate manager text and explanatory paragraphs from the main dashboard. Moved source coverage and inference details into a collapsed Source details section, shortened section labels and retained metric dialogs, filters, registers and message links.

- Added an accessible account dropdown for independent newsletter snapshots, preserving the approved design and four-card order. Unavailable accounts show an explicit connection state instead of zero counts or another mailbox's data. Added a fictional two-account preview.
- Confirmed the larger bold, colour-coded newsletter as the primary design until further user changes. Recorded the approval in project and template instructions and applied it to an existing weekly snapshot stored outside the repository.

- Increased newsletter text sizes and weights, added tinted summary cards, section accents and labelled age badges, and retained the compact layout, responsive breakpoints and landscape print rules. Added a reproducible fictional design preview and a separate design stylesheet; preserved the original reference.

- Saved the approved newsletter layout and four-card order as the default for daily, weekly and other newsletters, with template-local instructions and a refreshed personal reusable template.
- Restored the earlier weekly newsletter layout at the user's request while keeping the four summary cards in the requested order: selected open threads, messages scanned, upcoming dated events and attention signals. Retained the source-count limitation and Outlook links.
- Tightened fidelity to the original dashboard: render into its original HTML slots with byte-identical CSS, six table rows, two event cards and two attention cards. Removed additional layout rules and moved full evidence registers into a collapsed supplementary section.
- Added weekly newsletter support with an explicit reporting period, reported progress, compact event/attention previews and complete same-file registers. Daily output remains supported.
- Adopted the supplied `projectDashboard.html` as the canonical boilerplate for all future newsletters, preserving its original stylesheet and dashboard structure.
- Added a reusable renderer and project instructions, and restyled an existing snapshot while preserving its Outlook links and review registers.
- Added a local fictional preview adapted from the supplied dashboard’s palette, snapshot cards and responsive register.
- Included upcoming events, attention signals, open correspondence, sender/date details and non-overlapping elapsed-age bands.
- Source buttons open Outlook on the web directly. Unlinked sample items explicitly open the inbox; a session-only link control supports exact Outlook message links without another HTML page.
- Checked JavaScript rendering, supported/invalid message links, source updates and age boundaries; inspected the desktop browser layout. Authenticated Outlook access and email-client rendering were not tested.

## v0.1 — 2026-11-10

Initial development documentation based on the product discussion and inspection of the supplied local prototype files.

- Defined Outlook-only scope and the three daily-brief sections.
- Added Mermaid diagrams for the processing flow and inferred conversation state.
- Specified evidence fields, property matching, event/date handling, attention signals, age calculation, and uncertainty rules.
- Recorded prototype limitations and the distinction between connected mailbox identity and company access approval.
- Proposed a manager-reviewed evaluation method, acceptance gates, and rollout decision register.
- Added a review template using fictional data and a documented Git workflow.

Status: draft product definition. No manager-reviewed evaluation, company integration approval, automated delivery, or application implementation is claimed.
