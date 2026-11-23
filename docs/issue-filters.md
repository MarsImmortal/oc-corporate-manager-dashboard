# Issue filters

Use the categories in `templates/dashboard/issue-types.mjs` as a controlled vocabulary:

| ID | Label |
| --- | --- |
| `maintenance` | Maintenance issue |
| `new-proposal` | New proposal |
| `general-enquiry` | General enquiry |
| `oc-certificate-review` | OC certificate review |
| `agm-doc-pack-review` | AGM Doc pack review |
| `invoice-pending-payment` | Invoice pending payment |
| `agm-meeting` | AGM meeting |
| `other` | Other |

Every reviewed source and backlog matter carries an `issueTypes` array. More than one issue may apply, such as maintenance and invoice pending payment. An omitted/unrecognised classification renders as Other; the renderer never derives categories from keywords or changes a matter's status. All filter options remain available even when none of the current items matches.

Classify using the actual request and reviewed context. OC certificate review concerns owners corporation certificates, not insurance certificates of currency or land information certificates. AGM Doc pack review covers current draft agenda, notices, budgets or resolution materials for an AGM pack; old AGM minutes requested for legal evidence do not qualify automatically. Invoice pending payment requires evidence of pending approval, payment processing or an overdue/payment request, rather than an invoice mentioned in completed correspondence. Use Other when the issue is outside these categories or unclear. Categories are organisational labels, not confirmation of a debt, responsibility or severity.

On a new/updated backlog change, set `issueTypes` when the reviewed topic changes. Unspecified categories persist with the matter and do not reset `openedAt`. To correct categorisation without altering evidence or lifecycle timestamps, pass `classifications: {"EXISTING-MATTER-ID": ["maintenance"]}` in a review to `updateBacklogFile`/`update-backlog.mjs`; no lifecycle change is needed. Unknown matter IDs or category IDs are rejected. Keep all real state and review files outside this repository.

Issue dropdowns are available in Open correspondence, All messages and Peer OC managers, including the metric-card drilldowns. They combine with each table's search and other dropdowns, reveal matching rows beyond the compact preview and reset with Clear filters. Summary metrics continue to describe the complete snapshot rather than the currently filtered table. Peer mail has Show all/Show fewer controls and a native expandable fallback when scripts are unavailable.

Run `node --test templates/dashboard/issue-types.test.mjs templates/dashboard/open-backlog.test.mjs`. Checks exercise the generated browser script: multi-category selection, combining filters, hidden older rows, empty results, clearing, expansion, category validation and preservation of backlog dates/status.
