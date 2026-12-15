import {backlogAt} from './open-backlog.mjs';

export function applyNewsletterDispositions(data, ledger, {preserveSnapshot = false, includeRestoreBase = false} = {}) {
  if (data.backlog?.mailbox && data.backlog.mailbox !== ledger.mailbox) throw Error('Edition and ledger belong to different mailboxes');
  if (preserveSnapshot && data.restoreBase) data = {...data,...data.restoreBase};
  const view = backlogAt(ledger, data.cutoff, {dispositionCutoff:data.dispositionCutoff || data.cutoff});
  const visible = new Set((data.open || []).map(matter => matter.id));
  const dismissed = preserveSnapshot ? view.dismissed.filter(matter => visible.has(matter.id)) : view.dismissed;
  const hidden = new Set(dismissed.map(matter => matter.id));
  const hiddenEvidence = new Set();
  for (const matter of ledger.matters.filter(matter => hidden.has(matter.id))) {
    for (const event of matter.history) {
      for (const evidence of [event.change.evidence, event.change.openingEvidence]) {
        if (!evidence) continue;
        hiddenEvidence.add(evidence.id);
        hiddenEvidence.add(evidence.webLink);
      }
    }
  }
  const revised = {
    ...data,
    open:preserveSnapshot ? data.open.filter(matter => !hidden.has(matter.id)) : view.open,
    dispositions:[
      ...(preserveSnapshot ? data.dispositions || [] : []),
      ...dismissed.filter(matter => matter.disposition.basis !== 'manual-thread-delete')
        .map(matter => ({id:matter.id,title:matter.title,property:matter.property,...matter.disposition})),
    ],
    extraSignals:(data.extraSignals || []).filter(signal => !hidden.has(signal.matterId || signal.id || signal.ref)
      && !hiddenEvidence.has(signal.id) && !hiddenEvidence.has(signal.webLink)),
  };
  if (includeRestoreBase && view.dismissed.some(matter => matter.disposition.basis === 'manual-thread-delete')) {
    // Save the reviewed edition before manual removals so it can display a restored thread later.
    const baseline = {...ledger,matters:ledger.matters.map(matter => ({
      ...matter,dispositionHistory:(matter.dispositionHistory || []).filter(entry =>
        entry.basis !== 'manual-thread-delete' && entry.basis !== 'manual-thread-restore'),
    }))};
    const {open,extraSignals,dispositions} = applyNewsletterDispositions(data,baseline);
    revised.restoreBase = {open,extraSignals,dispositions};
  }
  return revised;
}
