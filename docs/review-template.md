# Manager review template

Version: v0.1 · Draft · Use one record per conversation at a fixed cutoff.

Keep completed records containing real email evidence in the approved restricted evidence store, not this repository. Record only synthetic or redacted examples here.

## Fictional worked example

**Entire example is fictional.** No actual property, manager, email account, or source link is represented.

| Field | Example |
| --- | --- |
| Case / evidence reference | SYN-001 |
| Cutoff | 10 November 2026, 08:00 Australia/Sydney |
| Conversation | SYN-CONV-001 in fictional mailbox SYN-MANAGER-A |
| Property evidence | Subject: "42 Example Street — inspection" |
| Messages | 6 Nov 09:00, contractor: "Could we attend on 12 November at 10 am? Please confirm access."; 9 Nov 09:00, contractor: "Following up on the proposed visit. Please confirm access." |
| Expected property | 42 Example Street; explicit address evidence |
| Expected event | 12 November, 10 am; proposed in email; timezone unstated, local assumption labelled |
| Expected attention | Date-linked request; one follow-up, so below the proposed repeated-follow-up threshold |
| Expected state | Inferred open: access confirmation requested and no answer present in this example |
| Latest sender / time | Fictional contractor; 9 November 2026, 09:00 Australia/Sydney |
| Age at cutoff | 23 hours; under-1-day band |
| Expected source | SYN-001-M2 for the latest request; SYN-001-M1 for the event proposal; no live URL |
| Prohibited conclusion | Do not say attendance is booked, work is completed, or the issue is severe. |

## Blank review record

| Field | Value |
| --- | --- |
| Case ID / restricted evidence reference | |
| Dataset partition | Development / held-out |
| Reviewer / review date | |
| Mailbox reference / conversation ID | |
| Cutoff / timezone / coverage / missing context | |
| Expected property / evidence / ambiguity | |
| Expected event / date wording / normalized date / timezone / status | |
| Expected attention signals / exact evidence / supporting message IDs | |
| Expected inferred state / reason / supporting message IDs | |
| Expected latest sender / timestamp / age | |
| Expected inclusion in each section | |
| Extractor output / rule and model version | |
| Property result | Correct / wrong / appropriately unclear / unjustifiably unclear |
| Date result | Correct / wrong / appropriately unclear / missed |
| Attention result | True positives / false positives / false negatives by signal |
| State result | Agree / disagree / insufficient context |
| Evidence result | Supported / unsupported / source missing or wrong |
| Presentation / source-link result | |
| Disagreement / adjudication | |
| Defect ID / changed rule / retest result | |

## Review protocol

1. Label expected results before looking at extractor output where practical.
2. Judge only email available by the cutoff. Separate outside knowledge from email evidence.
3. Distinguish an incorrect answer from insufficient context; never force a property or state label.
4. Freeze held-out labels and rule version before scoring. Do not tune rules on held-out results; if reused, select a fresh held-out set for the next release.
5. Count missing predictions as well as incorrect displayed predictions. Report numerators, denominators, unclear cases, and coverage exclusions.
6. Record review disagreements and resolve them with the manager/product owner before treating a label as a reference answer.
