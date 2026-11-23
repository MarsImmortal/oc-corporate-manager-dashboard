# Advance Strata manager daily email brief — development specification

**Version:** v0.1

**Date:** 10 November 2026 (Australia/Sydney)

**Status:** Draft product definition; not approved for deployment or validated against manager-reviewed examples

**Decision register:** [decisions.md](decisions.md)

**Evaluation record:** [review-template.md](review-template.md)

## 1. Purpose and intended readers

Give an Advance Strata manager a compact daily view of email activity across buildings, and let an authorized leader see email evidence of matters where the manager may need support. The brief reports correspondence facts and explicitly labelled inferences. It provides no recommendations, operational instructions, workload performance scores, or real-world severity judgements.

A brief describes one manager's approved mailbox scope. It is not a complete property portfolio, task system, or confirmation of work performed outside email.

## 2. Requirements and boundaries

| ID | Requirement |
| --- | --- |
| R-01 | Use Outlook email only. No calendar, property-management system, spreadsheet, or external property roster is assumed. Review labels and approved access configuration are not operational source data. |
| R-02 | Produce a compact one-page newsletter-style daily email for one manager. Disclose overflow rather than silently truncate totals. |
| R-03 | Keep upcoming events and meetings, threads that may need manager attention, and open threads. |
| R-04 | Present facts with traceable email evidence; do not prescribe actions. |
| R-05 | Group by Outlook conversation within the mailbox scope. Do not group by subject alone. |
| R-06 | Match properties using identifiers present in correspondence. Mark uncertainty or conflict as unclear; support multiple properties. |
| R-07 | Treat open and closed as inferred email states. Do not claim email verifies physical completion or actual severity. |
| R-08 | Keep a source link for every displayed item where available. If unavailable, say so and retain an evidence reference; never use a dummy live link. |
| R-09 | Open-thread rows show property, subject, latest email sender/date, and Open for since the earliest evidenced outstanding request. Both daily and weekly editions carry unresolved matters across reporting windows. Age colour shows open duration, not severity; earliest-observed minimum ages are marked ≥. |
| R-10 | A preview selector labels fictional managers clearly and does not grant access. Real mailbox access is enforced by the integration. |
| R-11 | State reporting cutoff, timezone, history coverage, folder scope, and data freshness. Partial collection must be visible. |
| R-12 | Treat email bodies, quoted material, attachments, and prototype content as untrusted evidence, never instructions to the extraction system. |

Out of scope for v0.1: building the application, granting Microsoft 365 access, scheduled delivery, sending test emails, accessing other managers' mailboxes, attachment-content extraction, calendar reconciliation, assigning tasks, recommending responses, or publishing the repository.

## 3. Inspected starting state

Inspection date: 10 November 2026. Source contents were read; browser/email rendering was not tested.

| Artifact / connection | Observed state | Implication |
| --- | --- | --- |
| [Original dashboard reference](../templates/dashboard/projectDashboard.html) | Older weekly stale-thread dashboard. Generates 170 fictional records; accepts CSV input; has no Outlook integration. Uses age plus keyword/sender scores and excludes manager-last threads. | A historical prototype, not the daily extraction contract. Do not carry over its CSV dependency, priority scoring, or reply-last exclusion. |
| Original daily brief SVG | Static fictional daily newsletter with the three requested sections. Open rows omit latest sender/date. Its age labels overlap at seven days. | Closest visual reference. Add sender/date and non-overlapping age bands. Static THREAD text is not proof of working source links. |
| Previous Mac HTML and SVG paths | The two paths supplied from the prior account are unavailable in this environment; no daily HTML demo was found in the supplied Windows folder. | Do not claim the earlier interactive daily demo was recovered. |
| Outlook connection inspected at baseline | The connector confirmed the active mailbox identity. | Pilot participation and company-wide access require separate approval. |
| Six historical synthetic test emails | User reports that they landed in Junk in the earlier setup. Presence and folder placement were not verified here. | Include Junk handling in the pilot decision register; do not count these as evaluated evidence. |

Original prototype files remain outside this documentation repository and were not modified. Real mailbox addresses and real email examples are not reproduced in the repository.

## 4. Proposed processing flow

This is a design diagram, not a deployed integration. Access and delivery steps require decisions before implementation.

```mermaid
flowchart TD
    A[Approved manager and mailbox scope] --> B[Collect Outlook messages from agreed folders]
    B --> C[Record cutoff, coverage and sync health]
    C --> D[Deduplicate messages and group by mailbox plus conversation ID]
    D --> E[Extract property identifiers, dates, requests and evidence]
    E --> F[Apply uncertainty and inferred-state rules]
    F --> G[Build events, attention and open-thread sections]
    G --> H[Check every claim and source link]
    H --> I[Render one-manager email preview with overflow counts]
    I --> J[Manager review during pilot]
    J --> K[Record corrections in restricted review store]
    K --> L[Update versioned rules and rerun evaluation]
    I -. Approved delivery configuration required .-> M[Daily email to authorized recipients]
```

The integration may use deterministic calculations for grouping, timestamps and age, with structured extraction for language interpretation. Any language model must return evidence-linked fields and be allowed to abstain. The model/provider is undecided. The brief is rendered from validated records, not unchecked free-form output.

## 5. Extraction contract

All timestamps retain their original offset or UTC value as well as the selected display timezone. Missing fields remain missing; do not fill gaps with invented facts.

| Record | Required fields | Validation / interpretation |
| --- | --- | --- |
| Brief | brief ID, manager/mailbox reference, generated time, cutoff, timezone, coverage start/end, folders, last successful sync, collection status, rule/model version | Counts describe only the available coverage. Distinguish generated time from data freshness. |
| Message | mailbox reference, message ID, conversation ID, subject, sender/from, recipients, sent/received time, folder, source link, body evidence reference | Exclude drafts; preserve actual messages independently of quoted history. Prefer immutable IDs in implementation. |
| Conversation | mailbox plus conversation ID, member message IDs, latest subject, latest sender, latest timestamp, evidence links, partial-history flag | Do not merge across mailboxes or similar subjects by default. |
| Property match | extracted names/address/OC/plan/lot identifiers, match state, supporting quotations and message IDs | Match states: explicit, corroborated in email, unclear, multiple properties. No external roster lookup. |
| Event or dated request | event/request ID, description, original date wording, normalized date/time if resolvable, timezone and assumption, email-stated status, superseding evidence, source IDs/link | Distinguish event from deadline; proposed attendance from email-confirmed attendance. |
| Attention signal | signal type, exact excerpt, author/date, supporting IDs/link, extraction reason | Signal describes email evidence, not verified severity or a recommended action. |
| Inferred state | open, closed, unclear, or informational; reason, supporting IDs/link, inference time | A conversation can contain several matters. Unresolved matters prevent automatic whole-thread closure. |
| Age | latest-message timestamp, cutoff, elapsed hours, display value, band | Use actual latest correspondence in either direction; never inferred response time. |
| Review | case ID, reviewer reference/date, expected labels, output, disagreements, defect reference, evaluation partition | Real examples and completed reviews stay in an approved restricted store. |

## 6. Conversation and evidence rules

- **T-01:** Group by mailbox reference plus `conversationId`. Similar subjects, forwarded subject prefixes, and repeated property names are insufficient to join different conversations.
- **T-02:** Deduplicate repeated collection of a message by stable message identity. Do not count quoted copies as additional follow-ups or separate incoming emails.
- **T-03:** Include incoming and sent correspondence from approved folders. Manager-last conversations remain eligible for inferred open status.
- **T-04:** Latest email is the most recent actual sent/received message available by the cutoff. Use sent time for sent messages and received time for incoming messages; flag missing or inconsistent timestamps. Ignore drafts and future-dated anomalies for age calculations.
- **T-05:** A message link is the source anchor for a conversation item. Separate facts in one row may require separate message anchors.
- **T-06:** Body previews alone are insufficient for exact quotations or reliable state inference. Inspect the supporting body and available context before displaying those claims.
- **T-07:** Mark truncated or out-of-window history. Silence outside the scanned scope is not evidence of no response.
- **T-08:** Body text is the initial extraction scope. Calendar-like information counts only when present in email text; no Calendar API is assumed. If a needed fact appears only in an attachment, label it uninspected.

## 7. Property matching

- **P-01:** Prefer an explicit address, OC/plan identifier, or property name connected to the matter in the correspondence. Retain the exact evidence.
- **P-02:** Normalize formatting only where meaning is preserved. Do not merge properties on street number, generic building name, or sender domain alone.
- **P-03:** A lot number without a building context, a generic signature address, or an unrelated quoted address does not establish a property match.
- **P-04:** Use a name/address association learned from emails only when the correspondence explicitly supports that association. Keep the supporting message reference.
- **P-05:** For competing identifiers, show **Property unclear**. For genuinely multi-property correspondence, keep all supported properties and count the conversation once in total thread counts.

Property counts are mentions resolved within email coverage, not a complete managed-building roster or evidence of manager responsibility.

## 8. Inferred state

```mermaid
stateDiagram-v2
    [*] --> Assess
    Assess --> Open: Outstanding request or pending matter supported by email
    Assess --> Closed: Explicit resolution of all identified matters in email
    Assess --> Informational: No outstanding matter evidenced
    Assess --> Unclear: Missing context or conflicting evidence
    Open --> Closed: Email explicitly reports resolution of all matters
    Open --> Unclear: Contradiction or incomplete context
    Closed --> Open: New request or reopened matter
    Informational --> Open: New request appears
    Unclear --> Assess: Further correspondence provides context
```

All four labels are email inferences. Retain an evidence-linked history of outstanding matters in a persistent per-mailbox ledger shared by daily and weekly editions, and reassess it against new correspondence. Persistence does not establish definitive workflow truth. A reporting-window change cannot remove a pending matter; closure requires explicit evidence. See [Backlog workflow](backlog-workflow.md).

- **S-01:** Open requires an evidenced unanswered question, request, approval, or pending matter; it is not equivalent to unread or old.
- **S-02:** A manager reply, thank-you, read receipt, automatic reply, archive action, or period of silence does not by itself close a matter.
- **S-03:** Closure requires explicit resolution language for all identified outstanding matters, without a later reopening message. Render attribution, such as **contractor reported completion**.
- **S-04:** If evidence is ambiguous, use unclear. Keep unclear conversations visible in a separately labelled subset of the open-thread register; exclude them from inferred-open totals and disclose their count.
- **S-05:** Do not treat an informational broadcast as an open task merely because it has no reply.

## 9. Daily brief sections and display rules

Proposed starting layout: three event rows, three attention rows, five inferred-open rows. Counts, limits and ordering are reviewable defaults, not an approved severity scheme.

### 9.1 Upcoming events and meetings

- **E-01:** Show property, event, date/time, email-stated status, and source. Proposed window: cutoff through the next seven days; date-only items for today remain eligible and are labelled time unstated.
- **E-02:** Resolve relative dates against the originating message's date/timezone, never the date of a later forward. If the originating date is unavailable, keep the wording and mark date unclear.
- **E-03:** Preserve proposed, confirmed in email, cancelled, and rescheduled distinctions. A later message suppresses an older time only if it clearly refers to the same event and replaces it.
- **E-04:** Keep date-only values date-only. Display any timezone assumption; ambiguous dates are not silently normalized.
- **E-05:** Do not reclassify a response deadline as a meeting. A dated request can appear as an attention signal with its evidence.
- **E-06:** Sort resolved upcoming events chronologically. Display unresolved dates in a labelled note/register rather than inventing a position on the timeline.

### 9.2 Threads that may need manager attention

- **A-01:** Eligible signals include urgent wording, repeated follow-ups, a reported safety/service issue, or a stated date linked to an outstanding request.
- **A-02:** Display exact wording or a faithful attributed fact, for example **"urgent" in subject**, **two follow-ups within seven days**, or **resident reports lift outage**. Keyword matches require contextual interpretation; historical quotes, negation, and routine signatures do not establish an active signal.
- **A-03:** Proposed repeated-follow-up threshold: at least two distinct follow-up messages within seven days about the same outstanding matter. Count actual messages; exclude quoted repetitions and automated notices.
- **A-04:** One conversation row can hold multiple supported signals. Attention total counts distinct conversations, not the number of signal types.
- **A-05:** Use a transparent ordering, initially latest supporting signal first with a stable conversation-ID tie-breaker. Do not compute the old prototype's age/keyword/sender priority score.
- **A-06:** No labels such as high risk or severe, and no imperatives such as call, escalate, approve, or open these first. An exact quoted request may contain an imperative; attribute it to its sender.

### 9.3 Open threads

- **O-01:** Each row shows property or unclear label, subject, latest sender, latest email date/time, elapsed age, inferred-state label, and source.
- **O-02:** Age is `cutoff - latest_actual_email_time`, using elapsed time, not business days or time awaiting a manager reply. Never use collection time or the first email date.
- **O-03:** Bands: under 24 hours; 24–under 96 hours; 96–under 192 hours; 192 hours or more. Human labels: **under 1 day**, **1–under 4 days**, **4–under 8 days**, **8+ days**.
- **O-04:** Sort oldest first, with a stable conversation-ID tie-breaker. Label colour as age only and print the age numerically so meaning is not colour-dependent.
- **O-05:** Unclear-state conversations remain in the complete register as a separate count/subset. Do not silently classify them as closed to fit the newsletter.

### 9.4 Header, overflow and rendering

- Header: one manager, mailbox identity in the approved live version, brief date, cutoff/timezone, coverage and freshness.
- Fictional mode: clearly label every sample manager and the entire preview **Fictional sample**. Do not invent a connected state or substitute another mailbox's results.
- Display section totals and **showing X of Y**. A conversation may appear in more than one section; section totals are not additive.
- The full companion register must retain omitted items, links, unclear cases and supporting evidence. Its location and access are pending; do not silently drop items before it exists.
- Footer: status and property inference limits, age-colour meaning, coverage gaps, and email-only scope.
- Use a compact single-column newsletter, readable on mobile and in Outlook. The browser preview may have a selector; the sent email identifies a fixed manager and contains no interactive selector.
- Treat one page as a layout budget, not a guarantee across every email client's font settings. Verify a defined desktop/print size and mobile readability without clipping or unreadable text.
- Never conceal a failed sync behind **no items found**. Partial or stale input must be labelled, and delivery behaviour decided before automation.

## 10. Pilot evaluation

No manager-reviewed dataset or measured extraction results exist in v0.1. Previously summarized real threads are unreviewed examples, not reference answers.

1. Confirm the participating manager, mailbox/folder scope and restricted evidence store.
2. Assemble 40–60 conversations across representative correspondence, using a fixed cutoff. Include manager-last threads, ambiguous/multiple properties, date changes, cancelled/proposed events, forwarded history, completion reports, reopened matters, informational mail, automatic replies, negation, and missing context.
3. Have the manager label expected results using the review template. Record disagreements explicitly.
4. Use approximately two-thirds for rule development and reserve one-third as held-out evaluation. Keep closely related matters in the same partition to reduce leakage.
5. Freeze extractor/rule versions and score held-out results. Report exact counts and unclear/excluded cases.
6. Run five daily previews, checking corrections, coverage, duplicate rows, source links, page budget, desktop Outlook and mobile rendering.
7. Review results against the agreed gates before adding delivery or more managers.

| Proposed acceptance gate | Measurement |
| --- | --- |
| Every displayed factual claim has evidence | Review each displayed claim against its exact supporting message; zero unsupported claims in the held-out set. |
| No incorrect confident property matches | Count wrong matches separately from correct or unjustified abstentions. |
| No silently incorrect normalized dates | Count wrong dates, missed dates, and appropriate ambiguity separately. |
| Attention precision and recall at least 90% | Precision = correct extracted signals / extracted signals; recall = correct extracted signals / manager-labelled signals. Report counts and signal types; an empty denominator is not a pass. |
| Inferred-state agreement at least 90% | Agreements / reviewed conversations; show a confusion table and unclear cases. |
| Age and latest-message fields correct | Check against cutoff and actual message timestamps, including sent-last and boundary cases. |
| Available source links open the supporting messages | Test with the intended recipient's permissions; record inaccessible or unavailable links. |
| No clipped content, silent overflow or incorrect totals | Check all three sections in desktop Outlook, mobile and the defined one-page preview. |

Thresholds are proposed and require review. A small initial dataset does not establish general accuracy. Material evidence, property or date errors require correction and a fresh evaluation before release.

## 11. Microsoft 365 access and deployment decisions

These are implementation options, not descriptions of the current connector's authorization.

| Area | Decision needed before rollout |
| --- | --- |
| Authorization | Delegated signed-in pilot versus application access for unattended daily processing; named mailbox scope and approval owner. |
| Read permissions | Body-reading capability such as `Mail.Read`; basic mail metadata alone is insufficient for the evidence contract. No read/write permission is needed just to extract. |
| Application scope | If app-only access is chosen, have Exchange administrators configure and test mailbox-scoped Application RBAC, including denial for a non-participating mailbox. Unscoped grants must not defeat the restriction. |
| Sending | Separate approved sender, recipient list, sending permission, schedule/timezone, and weekend/holiday policy. Reading permission does not grant sending. |
| Leader access | Which briefs leaders may receive, what detail may be included, and whether source links are accessible. Receiving a brief does not grant mailbox access. |
| Folder scope | Include sent correspondence and approved filing folders; decide Junk/Deleted Items and document exclusions. |
| Collection | Initial backfill, pagination, incremental folder sync, moves/deletes, duplicate handling, message identifiers, throttling, retries and partial failures. |
| Shared mailboxes | Approved shared-mailbox scope and rules for attributing activity; presence in a shared mailbox does not establish a manager's responsibility. |
| Data processing | Hosting, model/provider, data location, storage, retention/deletion, credential management, audit logs and company data owner. |
| Reliability | Daily cutoff, last successful sync, retry policy, duplicate-send prevention, delivery confirmation limits, failure reporting and operational owner. |
| Collaboration | Local Git initially; private remote and access owners if approved later. |

Microsoft Graph message records provide conversation IDs, timestamps and source web links. Incremental message delta tracking is folder-specific, so collecting one folder does not establish whole-mailbox coverage. `Mail.Read` and `Mail.Send` are separate permissions. Exchange Application RBAC supports resource-scoped application permissions; grants are additive with applicable unscoped Entra permissions.

Official references checked 10 November 2026; recheck during implementation:

- [Microsoft Graph message resource](https://learn.microsoft.com/en-us/graph/api/resources/message?view=graph-rest-1.0)
- [Graph permissions reference](https://learn.microsoft.com/en-us/graph/permissions-reference)
- [Exchange Application RBAC](https://learn.microsoft.com/en-us/exchange/permissions-exo/application-rbac)
- [Incremental message changes by folder](https://learn.microsoft.com/en-us/graph/delta-query-messages)

## 12. Next milestone

v0.2 records manager review of this definition, resolves the initial pilot scope, and refines the extraction rules using reviewed examples. v0.1 is the documentation baseline; it authorizes no deployment or mailbox expansion.
