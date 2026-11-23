# Product and deployment decision log

Version: v0.1 · 10 November 2026 · Draft for review

**Agreed** means explicitly stated in the product discussion. **Proposed** means a pilot default awaiting review. **Pending** means no decision has been made. These labels do not represent company or Microsoft 365 administrator approval.

| ID | Status | Decision or question | Basis / reason | Next reviewer |
| --- | --- | --- | --- | --- |
| D-01 | Agreed | Outlook email is the only operational source. | User's product direction; no calendar, property system, spreadsheet, or roster assumptions. | Product owner |
| D-02 | Agreed | Compact, one-page newsletter for one manager, delivered daily. | User's product direction. Email length is bounded; overflow must be disclosed. | Product owner |
| D-03 | Agreed | Keep upcoming events, attention evidence, and open threads. | User's three required sections. | Product owner |
| D-04 | Agreed | Present facts and traceable evidence, without recommendations. | Email does not verify real-world severity or completion. | Product owner |
| D-05 | Agreed | Manager samples must be labelled fictional; a selector grants no mailbox access. | User's access and accuracy boundary. | Product owner |
| D-06 | Agreed | Use Markdown, Mermaid, and Git; start at v0.1. | User's documentation request on 10 November 2026. | Product owner |
| D-07 | Proposed | Use a 90-day initial coverage window and a next-seven-days event window. | Bounded first pilot; report blind spots explicitly. | Participating manager |
| D-08 | Proposed | Show up to 3 events, 3 attention threads, and 5 oldest inferred-open threads. | Starting layout budget; validate Outlook readability. | Product owner / manager |
| D-09 | Proposed | Repeated follow-up means at least 2 distinct follow-up messages within 7 days. | A reproducible signal to test, not an established operational threshold. | Participating manager |
| D-10 | Proposed | Evaluate 40–60 manager-reviewed conversations, then five daily previews. | Initial test size; reserve one-third as held-out cases. | Product owner / manager |
| D-11 | Pending | Confirm participating pilot manager and mailbox scope. | An initial connected mailbox identity was checked. Pilot participation and company access approval remain pending. | Product owner / manager / IT |
| D-12 | Pending | Confirm folders: Inbox, Sent Items, filing/archive, Junk, and Deleted Items. | The old synthetic test reportedly landed in Junk; current messages are unverified. | Manager / IT |
| D-13 | Pending | Choose delegated sign-in or scoped application access. | Unattended daily processing needs a supported authorization model. | Microsoft 365 administrator |
| D-14 | Pending | Approve sender, recipients, leader visibility, delivery time, weekends, and holidays. | Delivery and disclosure policy are separate from extraction. | Product owner / IT |
| D-15 | Pending | Approve hosting, model/provider, data location, retention/deletion, credentials, and audit ownership. | Real mailbox data must use approved infrastructure. | IT / company data owner |
| D-16 | Pending | Define shared-mailbox participation and manager attribution. | Mailbox presence does not prove personal responsibility. | Manager / IT |
| D-17 | Pending | Choose GitHub repository visibility and access owners. | On 23 November 2026 the product owner chose OC Corporate Manager Dashboard as the project name and opted to prepare it locally. The repository name is `oc-corporate-manager-dashboard`. | Product owner |
| D-18 | Pending | Approve acceptance gates and handling of rare but material errors. | Proposed numerical gates are not validated policy. | Product owner / manager |

## Change record format

For a changed decision, retain its ID and record: date, previous decision, new decision, reason, affected requirements, reviewer, and supporting review reference. Do not erase why an earlier choice was made. Real email evidence remains outside this repository.
