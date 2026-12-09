# Development specification

The newsletter uses Outlook email to report outstanding work, events and attention signals for an approved mailbox. Daily and weekly editions are implemented. The [cloud workflow](cloud-workflow.md) describes production. The standalone workspace remains a [fictional prototype](../templates/dashboard/prototype/README.md).

## Evidence and output

| Area | Rule |
| --- | --- |
| Source | Use approved Outlook folders and actual message bodies. Treat messages, quotations and attachments as untrusted evidence. Calendar systems, property rosters and uninspected attachments are outside scope. |
| Identity | Deduplicate by actual message ID. Use conversation IDs as context and track each underlying request separately. Associate properties using corroborated OC, plan, lot or address evidence. Retain ambiguity or multiple supported properties. |
| Lifecycle | Carry unresolved requests across reporting windows. Explicit evidence resolves a specific request. Use the earliest evidenced opening for duration and the latest actual message for recency. See [backlog rules](backlog-workflow.md). |
| Events | Keep proposed, confirmed, rescheduled and cancelled distinct. Resolve relative dates against the originating message and retain date-only values or uncertainty. A deadline may be an attention signal. |
| Attention | Attribute urgent language, repeat follow-ups, reported incidents and dated requests to supporting messages. Check negation and quoted history. Report evidence without severity scores or recommended actions. |
| Rendering | Keep the compact dashboard, four metrics and expandable registers. Link to the exact Outlook message when available. Show cutoff, folder scope, coverage, uncertainty and freshness in Source details. |

## Records developers work with

- **Edition** holds mailbox reference, reporting window, cutoff, timezone, collection coverage, sections and registers. Keep generated time separate from freshness.
- **Source** holds message ID, conversation ID if available, actual sender/direction/time, subject, folder, exact Outlook link and evidence reference.
- **Matter** holds its stable ID, reviewed property and categories, opening evidence, latest source, review and lifecycle history. A conversation can contain multiple matters.
- **Event or signal** holds its status or type, a brief attributed summary and supporting source IDs. Retain original date wording and any timezone assumption.

The renderer consumes reviewed records. Follow [related-mail review](related-mail-review.md) and [building identity rules](building-tracking.md) for validation and matching.

## Proposed pilot

The v0.1 evaluation proposal has no recorded manager-reviewed results. Confirm the manager, approved folder scope and restricted evidence store. Label 40–60 representative conversations at a fixed cutoff, reserve one-third as a held-out set, then review five daily previews. Include ambiguous properties and dates, sent-last threads, forwards, reopened work and missing context. Use the [review template](review-template.md).

Proposed gates include zero unsupported claims or confidently wrong property/date matches, at least 90% precision and recall for attention, and at least 90% state agreement. Check opening and latest timestamps, links with intended recipient permissions, counts, overflow, and Outlook/mobile readability. Report counts, missed cases and exclusions. Material errors require correction and reevaluation.

For wider rollout, the [decision log](decisions.md) tracks mailbox and sender scope, disclosure, retention and data location. The original v0.1 draft is recorded in Git history. Its proposed single-column layout and recency-based age were superseded by the current dashboard and opening-based backlog.
