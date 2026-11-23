import fs from 'node:fs/promises';
import {setTimeout as delay} from 'node:timers/promises';
import {validateIssueTypes} from './issue-types.mjs';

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
export function reconcileBacklog(previous, {mailbox, cutoff, changes = [], classifications = {}}) {
  stamp(cutoff);
  if (!mailbox) throw new Error('Mailbox identity is required');
  if (previous && (previous.schemaVersion !== 1 || previous.mailbox !== mailbox)) throw new Error('Backlog schema/mailbox mismatch');
  const state = structuredClone(previous || {schemaVersion:1, mailbox, matters:[]});
  const ids = new Map(state.matters.map(matter => [matter.id, matter]));
  for (const change of changes) {
    if (!change.id || !change.changeId || !['open','update','resolve','reopen'].includes(change.action)) throw new Error('Stable matter ID, unique change ID and supported action are required');
    const evidence = source(change.evidence);
    if(Object.hasOwn(change,'issueTypes'))validateIssueTypes(change.issueTypes);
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
  for(const [id,values] of Object.entries(classifications)){
    const matter=ids.get(id);if(!matter)throw new Error('Cannot categorise an unknown matter');
    matter.issueTypes=validateIssueTypes(values);
  }
  if (!state.reviewedThrough || stamp(cutoff) > stamp(state.reviewedThrough)) state.reviewedThrough = cutoff;
  return state;
}

/** Daily and weekly render the same ledger at their respective cutoffs. */
export function backlogAt(state, cutoff) {
  const end = stamp(cutoff);
  if (!state.reviewedThrough || end > stamp(state.reviewedThrough)) throw new Error('Reconcile incoming/sent correspondence through the cutoff first');
  const open = [], resolved = [];
  for (const matter of state.matters) {
    let current;
    for (const {change} of matter.history.filter(event=>stamp(event.at)<=end)) {
      const evidence = change.evidence;
      if (change.action === 'open' || change.action === 'reopen') current = {
        id:matter.id, ref:matter.id, status:'open', openedAt:change.openedAt || evidence.at,
        openedAtBasis:change.openedAtBasis || 'earliest-observed', openingEvidence:change.openingEvidence || evidence, issueTypes:matter.issueTypes || ['other'],
      };
      if (!current) continue;
      for (const field of ['property','title','note','signal','conversationId','issueTypes']) if (Object.hasOwn(change,field)) current[field] = change[field];
      current.latest = evidence.at; current.sender = evidence.sender; current.webLink = evidence.webLink;
      current.latestEvidence = evidence;
      if (change.action === 'resolve') {current.status='resolved';current.resolvedAt=evidence.at;current.resolutionReason=change.reason;}
    }
    if (current) (current.status === 'open' ? open : resolved).push(current);
  }
  open.sort((a,b)=>stamp(a.openedAt)-stamp(b.openedAt) || a.id.localeCompare(b.id));
  return {open,resolved};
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
