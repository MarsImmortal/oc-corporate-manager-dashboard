import test from 'node:test';
import assert from 'node:assert/strict';
import {reconcileBacklog,backlogAt} from './open-backlog.mjs';

const mailbox='sample@example.test',cutoff='2026-11-24T00:00:00Z';
const evidence=(id,at)=>({id,at,webLink:'https://outlook.office.com/mail/inbox/id/'+id,sender:'Fictional sender'});
const opening=evidence('opening','2026-11-01T00:00:00Z');
const resolution=evidence('resolution','2026-11-23T00:00:00Z');
const initial=()=>reconcileBacklog(undefined,{mailbox,cutoff:opening.at,changes:[{id:'M1',changeId:'open',action:'open',property:'Sample Court',title:'Repair',evidence:opening,issueTypes:['maintenance']}]});
const assessment=(value='open')=>({checkedAt:cutoff,assessment:value,reason:'Reviewed the specific request and related reply.',searches:[{query:'sample reference',pages:2,exhausted:true}],sources:[{...resolution,bodyReviewed:true}],limits:['Conversation IDs unavailable; discovery is contextual.']});
const review=(entry,changes=[])=>({mailbox,cutoff,contextPolicy:'related-mail-v1',contextReviews:entry?{M1:entry}:{},changes});
const close=()=>({id:'M1',changeId:'close',action:'resolve',evidence:resolution,resolutionConfirmed:true,reason:'Supplier explicitly confirms this repair complete.'});

test('every carried matter requires a current assessment; checking context does not reset dates',()=>{
  assert.throws(()=>reconcileBacklog(initial(),review()),/current related-mail assessment/);
  const state=reconcileBacklog(initial(),review(assessment()));
  const matter=backlogAt(state,cutoff).open[0];
  assert.equal(matter.openedAt,opening.at);assert.equal(matter.latest,opening.at);
  assert.equal(matter.contextReview.assessment,'open');
  assert.deepEqual(reconcileBacklog(state,review(assessment())),state);
  assert.equal(backlogAt(state,opening.at).open[0].contextReview,undefined);
  assert.throws(()=>reconcileBacklog(state,{mailbox,cutoff,changes:[]}),/current related-mail assessment/);
});

test('incomplete history must stay uncertain and cannot close an issue',()=>{
  const entry=assessment('uncertain');entry.searches[0].exhausted=false;entry.sources[0].bodyReviewed=false;entry.limits.push('Body retrieval incomplete.');
  const state=reconcileBacklog(initial(),review(entry));assert.equal(backlogAt(state,cutoff).open.length,1);
  assert.throws(()=>reconcileBacklog(initial(),review(entry,[close()])),/Closure requires/);
  entry.assessment='resolved';assert.throws(()=>reconcileBacklog(initial(),review(entry,[close()])),/must be assessed uncertain/);
});

test('closure requires reviewed related evidence, not a different complete message',()=>{
  const entry=assessment('resolved');entry.sources[0].id='different';
  assert.throws(()=>reconcileBacklog(initial(),review(entry,[close()])),/resolution source/);
  entry.sources[0]={...resolution,bodyReviewed:true};
  const state=reconcileBacklog(initial(),review(entry,[close()]));
  assert.equal(backlogAt(state,cutoff).resolved.length,1);
  assert.equal(backlogAt(state,opening.at).open.length,1);
});

test('matter-discovery policy rejects generic folder inventories even for uncertainty',()=>{
  const entry=assessment('uncertain');entry.sources=[];entry.searches=[{query:'Inbox updates after yesterday',pages:1,exhausted:true}];
  assert.throws(()=>reconcileBacklog(initial(),{...review(entry),reviewRequirements:'matter-discovery-v1'}),/Issue-specific/);
  entry.searches=[{query:'sample repair reference',kind:'related-matter',matterIds:['M1'],basis:'Exact repair reference from the opening source',pages:1,exhausted:true}];
  const state=reconcileBacklog(initial(),{...review(entry),reviewRequirements:'matter-discovery-v1'});assert.equal(state.reviewRequirements,'matter-discovery-v1');
});

test('targeted corrections preserve global mailbox coverage and unrelated matters',()=>{
  const before=initial();const second={id:'M2',changeId:'second',action:'open',property:'Another building',title:'Other issue',evidence:{...opening,id:'second'},issueTypes:['other']};
  const both=reconcileBacklog(before,{mailbox,cutoff:opening.at,changes:[second]});
  const after=reconcileBacklog(both,{...review(assessment('resolved'),[close()]),reviewScope:'targeted'});
  assert.equal(after.reviewedThrough,opening.at);assert.deepEqual(after.matters.find(m=>m.id==='M2'),both.matters.find(m=>m.id==='M2'));assert.equal(after.matters.find(m=>m.id==='M1').history.at(-1).change.action,'resolve');
});
