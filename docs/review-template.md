# Manager review template

Use one record per conversation at a fixed cutoff. Store completed real-mail reviews in the approved restricted evidence store.

| Field | Record |
| --- | --- |
| Case and scope | Case/evidence reference, reviewer/date, development or held-out, mailbox/conversation, cutoff/timezone, coverage and gaps |
| Expected property | Match, supporting message and ambiguity |
| Expected event | Original wording, date/time/timezone, status and source |
| Expected attention | Signal, attributed evidence and source |
| Expected state | Outstanding request, resolution or uncertainty, with supporting sources |
| Expected timing | Opening evidence and age, latest sender and timestamp |
| Output | Rule/model version and expected vs actual section inclusion, counts and source links |
| Results | Correct/wrong/missing/unclear by property, date and state. True/false positives and misses by attention signal. Mark unsupported claims and presentation problems. |
| Follow-up | Disagreement, adjudication, defect, changed rule and retest |

Label expectations from evidence through the cutoff before inspecting output where practical. Freeze held-out labels and rule version before scoring. Report numerators, denominators, uncertainty and exclusions. Use a fresh held-out set after tuning, and resolve disagreements with the manager or product owner.

**Fictional example.** A contractor requested access on 6 November at 09:00 for a proposed 12 November visit, then followed up on 9 November at 09:00. At the 10 November 08:00 Sydney cutoff, access is still open for 95 hours, the latest email is the 9 November follow-up, and attendance is proposed. Use separate synthetic source references for the proposal and latest request.
