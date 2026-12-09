# Buildings and open issues

Use [building-summary.mjs](../templates/dashboard/building-summary.mjs) on the complete active backlog for both editions. Show five buildings by open-issue count and expand the rest. Each building expands to its issues, ages, latest emails and exact Outlook links.

| Situation | Rule |
| --- | --- |
| Verified building | Set `buildingId` and `buildingName` together from reviewed OC, plan, lot and address evidence. Keep `property` as the source description. Reuse canonical IDs for verified aliases. |
| Same issue across threads | Update the stable matter. For existing records proven to be the same issue, assign a shared `issueId` within one building. Retain supporting matter links. |
| Identity remains uncertain | Count each stable matter separately. Use **Building unconfirmed** for unclear locations and **Administration / portfolio** for non-building work. |

Identity changes require `identityReason` and actual supporting evidence. Use the existing latest source for identity-only reviews to preserve dates. Subject, property, category and sender similarity alone cannot justify a merge. Grouping changes neither lifecycle nor the source-item metric. Disclose deduplication and coverage limits in Source details.
