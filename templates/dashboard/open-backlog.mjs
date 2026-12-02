import fs from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import {validateIssueTypes} from './issue-types.mjs';
import {dispositionAt} from './source-dismissals.mjs';

const stamp = value => {
  const number = Date.parse(value);
  if (!Number.isFinite(number)) throw new Error(`Invalid backlog timestamp: ${value}`);
  return number;
};
const source = value => {
  if (!value?.id || !value.webLink || !value.at) throw new Error('An evidence ID, timestamp and message link are required');
  const url = new URL(value.webLink);
  if (url.protocol !== 'https:' || !['outlook.office.com','outlook.office365.com','outlook.live.com'].includes(url.hostname) || url.username || url.password || url.port) throw new Error('Backlog evidence requires a direct Outlook HTTPS link');
  stamp(value.at);
  return {...value};
};

/** Reviewed, evidence-linked changes only. Never infer identity or closure from a subject. */
export function reconcileBacklog(previous, {mailbox, cutoff, changes = [], classifications = {}, contextPolicy, contextReviews = {}, reviewScope='full',reviewRequirements}) {
  contextPolicy ||= previous?.contextPolicy;
  stamp(cutoff);
  if (!mailbox) throw new Error('Mailbox identity is required');
  if (previous && (previous.schemaVersion !== 1 || previous.mailbox !== mailbox)) throw new Error('Backlog schema/mailbox mismatch');
  const state = structuredClone(previous || {schemaVersion:1, mailbox, matters:[]});
  if(!['full','targeted'].includes(reviewScope))throw Error('Unknown review scope');
  if(reviewRequirements)state.reviewRequirements=reviewRequirements;
  if(state.reviewRequirements&&state.reviewRequirements!=='matter-discovery-v1')throw Error('Unknown matter review requirements');
  const ids = new Map(state.matters.map(matter => [matter.id, matter]));
  if (contextPolicy && contextPolicy !== 'related-mail-v1') throw new Error('Unknown related-mail review policy');
  if (contextPolicy === 'related-mail-v1') {
    state.contextPolicy = contextPolicy;
    const required = new Set(state.matters.filter(matter => {
      const last = matter.history.filter(event=>stamp(event.at)<=stamp(cutoff)).at(-1);
      return reviewScope==='full' && last && last.change.action !== 'resolve' && !dispositionAt(matter,cutoff,last.at);
    }).map(matter=>matter.id));
    for (const change of changes) required.add(change.id);
    for (const id of Object.keys(contextReviews)) required.add(id);
    for (const id of required) {
      const review = contextReviews[id];
      if (!review || review.checkedAt !== cutoff || !['open','resolved','uncertain'].includes(review.assessment) || !review.reason?.trim()) throw new Error('Each active/changed matter needs a current related-mail assessment: '+id);
      if (!Array.isArray(review.searches) || !Array.isArray(review.sources) || !Array.isArray(review.limits)) throw new Error('Related-mail review requires searches, sources and limits');
      if(state.reviewRequirements==='matter-discovery-v1'){
        const targeted=review.searches.some(search=>search.kind==='related-matter'&&search.matterIds?.includes(id)&&search.basis?.trim()&&search.query?.trim()&&!/^(Inbox|Sent Items|Archive)\s+(updates|inventory)|^receivedDateTime\s+(ge|gt)/i.test(search.query)&&Number.isInteger(search.pages)&&((search.pages>0)||(search.pages===0&&search.error)));
        if(!targeted)throw new Error('Issue-specific related-mail discovery required; folder inventories are insufficient: '+id);
      }
      for (const item of review.sources) {source(item);if(stamp(item.at)>stamp(cutoff))throw new Error('Context evidence is later than cutoff');}
      const checked = review.searches.length > 0 && review.searches.every(search=>search.query?.trim() && search.exhausted === true && Number.isInteger(search.pages) && search.pages > 0 && !search.error);
      const bodies = review.sources.length > 0 && review.sources.every(item=>item.bodyReviewed === true);
      if (review.assessment !== 'uncertain' && (!checked || !bodies)) throw new Error('Incomplete related-mail searches/bodies must be assessed uncertain: '+id);
      for (const change of changes.filter(change=>change.id===id)) {
        if (change.action === 'resolve' && (review.assessment !== 'resolved' || !review.sources.some(item=>item.id===change.evidence?.id && item.bodyReviewed))) throw new Error('Closure requires a reviewed related-mail resolution source: '+id);
        if (change.action !== 'resolve' && review.assessment === 'resolved') throw new Error('Resolved assessment requires an explicit resolution change: '+id);
      }
    }
  }
  for (const change of changes) {
    if (!change.id || !change.changeId || !['open','update','resolve','reopen'].includes(change.action)) throw new Error('Stable matter ID, unique change ID and supported action are required');
    const evidence = source(change.evidence);
    if(Object.hasOwn(change,'issueTypes'))validateIssueTypes(change.issueTypes);
    if (Boolean(change.buildingId) !== Boolean(change.buildingName)) throw new Error('Reviewed building ID and name must be supplied together');
    if (['buildingId','buildingName','issueId'].some(key=>Object.hasOwn(change,key)) && !change.identityReason?.trim()) throw new Error('Building/issue identity requires a reviewed context reason');
    if (stamp(evidence.at) > stamp(cutoff)) throw new Error('Evidence is later than the review cutoff');
    if (change.action === 'resolve' && (!change.resolutionConfirmed || !change.reason?.trim())) throw new Error('Closure requires reviewed resolution evidence and a reason');
    if (change.openedAt && stamp(change.openedAt) > stamp(evidence.at)) throw new Error('Opening date cannot follow the supporting message');
    if (change.openedAt && stamp(change.openedAt) < stamp(evidence.at) && !change.openingEvidence) throw new Error('An earlier opening date needs its own evidence');
    if (change.openingEvidence) {
      source(change.openingEvidence);
      if (stamp(change.openingEvidence.at) !== stamp(change.openedAt || evidence.at)) throw new Error('Opening date must match its evidence');
    }
    if (change.action === 'open' && (!change.title || !change.property)) throw new Error('New matters require a title and property (or an explicit unknown property)');
    let matter = ids.get(change.id);
    if (!matter) {
      if (change.action !== 'open') throw new Error('New matters require an opening event');
      matter = {id:change.id, history:[]}; state.matters.push(matter); ids.set(matter.id,matter);
    }
    const existing = matter.history.find(event => event.changeId === change.changeId);
    if (existing) {
      if (JSON.stringify(existing.change) !== JSON.stringify(change)) throw new Error('An existing change ID cannot be reused for different evidence');
      continue;
    }
    const event = {changeId:change.changeId, at:evidence.at, reviewedAt:cutoff, change:{...change,evidence}};
    const history = [...matter.history,event].sort((a,b)=>stamp(a.at)-stamp(b.at) || a.changeId.localeCompare(b.changeId));
    let status;
    for (const entry of history) {
      const action = entry.change.action;
      if (action === 'open' && status) throw new Error('Existing matters must be updated or explicitly reopened');
      if (action === 'reopen' && status !== 'resolved') throw new Error('Only resolved matters may be reopened');
      if (['update','resolve'].includes(action) && status !== 'open') throw new Error('Only open matters may be updated or resolved');
      status = action === 'resolve' ? 'resolved' : 'open';
    }
    matter.history = history;
  }
  if (contextPolicy === 'related-mail-v1') for (const [id,review] of Object.entries(contextReviews)) {
    const matter=ids.get(id);if(!matter)throw new Error('Context review names an unknown matter');
    // Store review coverage separately so checking history never restarts the age.
    const history=matter.contextReviewHistory ||= [];
    const existing=history.find(item=>item.checkedAt===review.checkedAt);
    if(existing && JSON.stringify(existing)!==JSON.stringify(review))throw new Error('A context review cutoff cannot be reused with different evidence');
    if(!existing)history.push(structuredClone(review));
  }
  for(const [id,values] of Object.entries(classifications)){
    const matter=ids.get(id);if(!matter)throw new Error('Cannot categorise an unknown matter');
    matter.issueTypes=validateIssueTypes(values);
  }
  if (reviewScope==='full'&&(!state.reviewedThrough || stamp(cutoff) > stamp(state.reviewedThrough))) state.reviewedThrough = cutoff;
  return state;
}

/** Daily and weekly render the same ledger at their respective cutoffs. */
export function backlogAt(state, cutoff, {dispositionCutoff=cutoff}={}) {
  const end = stamp(cutoff);
  if (!state.reviewedThrough || end > stamp(state.reviewedThrough)) throw new Error('Reconcile incoming/sent correspondence through the cutoff first');
  const open = [], resolved = [], dismissed=[];
  for (const matter of state.matters) {
    let current;
    for (const {change} of matter.history.filter(event=>stamp(event.at)<=end)) {
      const evidence = change.evidence;
      if (change.action === 'open' || change.action === 'reopen') current = {
        id:matter.id, ref:matter.id, status:'open', openedAt:change.openedAt || evidence.at,
        openedAtBasis:change.openedAtBasis || 'earliest-observed', openingEvidence:change.openingEvidence || evidence, issueTypes:matter.issueTypes || ['other'],
      };
      if (!current) continue;
      for (const field of ['property','title','note','signal','conversationId','issueTypes','buildingId','buildingName','issueId','identityReason']) if (Object.hasOwn(change,field)) current[field] = change[field];
      current.latest = evidence.at; current.sender = evidence.sender; current.webLink = evidence.webLink;
      current.latestEvidence = evidence;
      if (change.action === 'resolve') {current.status='resolved';current.resolvedAt=evidence.at;current.resolutionReason=change.reason;}
    }
    if (current) {
      current.contextReview = matter.contextReviewHistory?.filter(review=>stamp(review.checkedAt)<=stamp(dispositionCutoff)).sort((a,b)=>stamp(a.checkedAt)-stamp(b.checkedAt)).at(-1);
      const disposition=dispositionAt(matter,dispositionCutoff,current.latest);
      if(current.status==='open'&&disposition){current.disposition=disposition;dismissed.push(current);}
      else (current.status === 'open' ? open : resolved).push(current);
    }
  }
  open.sort((a,b)=>stamp(a.openedAt)-stamp(b.openedAt) || a.id.localeCompare(b.id));
  return {open,resolved,dismissed};
}

/** One shared file for both cadences; lock and atomic rename prevent lost updates. */
export async function updateBacklogFile(path, review, {lockTimeoutMs = 10000} = {}) {
  const lockPath = `${path}.lock`;
  let lock;
  const deadline = Date.now()+lockTimeoutMs;
  while(!lock){
    try{lock=await fs.open(lockPath,'wx');}
    catch(error){if(error.code!=='EEXIST' || Date.now()>=deadline)throw error;await delay(100);}
  }
  const temporary = `${path}.${process.pid}.tmp`;
  try {
    let previous;
    try {previous=JSON.parse(await fs.readFile(path,'utf8'));} catch(error) {if(error.code!=='ENOENT')throw error;}
    const state = reconcileBacklog(previous,review);
    await fs.writeFile(temporary,JSON.stringify(state,null,2));
    await fs.rename(temporary,path);
    return state;
  } finally {
    await fs.rm(temporary,{force:true});
    await lock.close(); await fs.unlink(lockPath);
  }
}
