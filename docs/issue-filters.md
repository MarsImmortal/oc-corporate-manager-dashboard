# Issue filters

Save a reviewed `issueTypes` array on source records and backlog matters. Multiple categories can apply. Unknown or omitted classifications display as Other.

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

- **OC certificates** concern owners corporations. Insurance and land information certificates do not qualify.
- **AGM pack review** concerns the current draft pack. Historic minutes for litigation need their own classification.
- **Pending invoices** require evidence of pending approval, processing or payment. An invoice mention is insufficient.

Set categories from reviewed context. To correct categories without changing lifecycle, use `classifications: {"EXISTING-MATTER-ID": ["maintenance"]}` in a backlog review. The updater rejects unknown IDs and retains categories when omitted.

Open correspondence, All messages and Peer OC managers share the vocabulary. Filters combine with search, reveal matching rows beyond the preview and leave summary metrics intact. Peer mail supports an expandable fallback without scripts. Test with `node --test templates/dashboard/issue-types.test.mjs`.
