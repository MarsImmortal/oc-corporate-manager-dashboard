export const ISSUE_TYPES = Object.freeze([
  ['maintenance','Maintenance issue'],
  ['new-proposal','New proposal'],
  ['general-enquiry','General enquiry'],
  ['oc-certificate-review','OC certificate review'],
  ['agm-doc-pack-review','AGM Doc pack review'],
  ['invoice-pending-payment','Invoice pending payment'],
  ['agm-meeting','AGM meeting'],
  ['other','Other'],
]);
const ids = new Set(ISSUE_TYPES.map(([id])=>id));
export function validateIssueTypes(values) {
  if (!Array.isArray(values) || !values.length || values.some(value=>!ids.has(value))) throw new Error('Issue types must use the approved category IDs');
  return [...new Set(values)];
}
export function issueTypesFor(item) {
  const values=Array.isArray(item.issueTypes)?item.issueTypes.filter(value=>ids.has(value)):[];
  return values.length?[...new Set(values)]:['other'];
}
export function issueLabelsFor(item) {
  const selected=new Set(issueTypesFor(item));
  return ISSUE_TYPES.filter(([id])=>selected.has(id)).map(([,label])=>label).join(' · ');
}

// Shared by the generated browser script and tests. A matter may have several issues.
export function matchesMailFilters(text, dataset, terms, selections) {
  return terms.every(term=>text.includes(term)) && selections.every(({key,value})=>
    key==='issueTypes' ? String(dataset[key]||'').split(/\s+/).includes(value) : dataset[key]===value
  );
}
