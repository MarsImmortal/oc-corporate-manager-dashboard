# Approved newsletter default

Render shared issue comments as an embedded dialog opened by the icon beside each email link. Follow root `docs/newsletter-comments.md`, preserve `comments-config.json` and annotate exact reviewed source-to-matter matches with `attachCommentMatters` before rendering. Use stable mailbox/issue identities across daily and weekly editions. Notes must not close evidence-backed issues or alter their dates/counts. Keep authentication and stored comments private to the configured team; do not put service secrets in HTML.

Require deeper related-email review for daily and weekly status decisions using the existing Outlook connection. Follow root `docs/related-mail-review.md`; persist `contextPolicy: "related-mail-v1"` assessments for all active/changed matters. Missing/truncated history stays uncertain; require actual resolution evidence and reviewed related correspondence before closure. Preserve lifecycle ages and keep older context outside reporting metrics.

Use compact spacing and fill the left column with correspondence, progress, Buildings and Peer OC managers alongside the right event/attention stack. Preserve readable typography and responsive stacking; do not leave Buildings/peer mail waiting beneath the tallest column.

Use very short headline descriptions in daily and weekly editions: one sentence, ideally 8–16 words. Supply reviewed event/update `summary` and attention-item `attentionSummary`; retain material uncertainty. Full details belong in expandable registers/Source details. The renderer's legacy fallback is only a compact preview, not a substitute for contextual summarisation.

Include Buildings using `building-summary.mjs`, derived from the full active backlog. Count reviewed underlying issues, not email/conversation totals. Persist canonical `buildingId`/`buildingName` and optional same-issue `issueId` in evidence-linked backlog updates with `identityReason`. Do not merge on subject/property similarity. Show five buildings first and an expandable remainder; expand a building to issue ages, latest emails and Outlook links. See `docs/building-tracking.md` at the repository root. Retain four metric cards.

Retain Issue dropdowns in Open correspondence, All messages and Peer OC managers. The seven requested issues and Other are defined in `issue-types.mjs`. Persist reviewed `issueTypes` arrays in both source records and the carried backlog; multi-issue items match every applicable option. Filters combine with search, building/folder and open duration, reveal matching items beyond the five-row preview, and reset with Clear filters. Category changes must not change lifecycle dates, status or source counts. Do not guess issue types from a subject keyword alone.

Carry unresolved matters across daily/weekly windows using the shared per-mailbox ledger in `open-backlog.mjs`; never regenerate the open list from just the latest day/week. Use `update-backlog.mjs` with explicit evidence-linked changes. Render `openedAt`, `openedAtBasis` and `openingEvidence` independently of `latest`. Label columns “Open for” and “Latest email”; age bar/filter/order use `openedAt`. Preserve opening dates on replies; remove matters only with reviewed resolution evidence. Mark minimum opening ages with ≥ and missing evidence as Unknown. See `docs/backlog-workflow.md` at the repository root. Retain reporting-period counts and peer-email scope independently of carried backlog evidence.

Include “Peer OC managers” as a separate section for all received source emails from the exact `advancestrataconsulting.com.au` sender domain, including informational and resolved correspondence. Keep `senderEmail` and `direction` metadata in each register record; do not infer affiliation from a name or quoted text. Exclude outgoing emails and newsletter delivery copies. Show five recent emails, expand the rest, retain direct source links, and keep the existing four metric cards/counts.

18 November refinement: no Print / PDF or Open Outlook header controls. Keep visible copy minimal; show only the reporting period in the header subtitle. Put source coverage, inference limits and snapshot explanations in a collapsed “Source details” section at the bottom. Retain source links, filters, clickable metrics and full registers.

Primary design approved on 11 November 2026: `render-newsletter.mjs` plus `newsletter-design.css`, with larger bold typography, tinted summary cards, teal correspondence/progress, blue message metrics, violet events, amber attention cards and age badges. Retain this as the primary design until the user asks for changes. Regenerate fictional previews with `node templates/dashboard/render-sample.mjs` from the repository root.

Use `render-newsletter.mjs` for every daily, weekly or other newsletter. Preserve its approved layout: compact header, four summary cards, age bar, left-hand correspondence table and progress section, stacked event and attention cards on the right, responsive layout and landscape printing. Keep complete evidence lists in the same HTML below the compact brief. Preserve the layout unless the user requests a change.

The four summary cards always appear in this order:

1. Selected open threads
2. Messages scanned
3. Upcoming dated events
4. Items with attention signals

Calculate fresh counts for each newsletter. If conversation IDs are unavailable, disclose that selected open source items are not distinct conversation totals. Do not copy old counts or imply that a saved snapshot refreshes itself.

`projectDashboard.html` is the original visual reference. Use the approved renderer's layout. All Outlook source links must be native HTTPS anchors opening the exact supporting message in Outlook on the web, without an intermediate HTML page. Do not fabricate message URLs.

Keep only fictional sample content in this template and in Git. Store real-mailbox newsletters in the task's authorized artifact directory. Default to local HTML output; publish, send or schedule only when requested.
