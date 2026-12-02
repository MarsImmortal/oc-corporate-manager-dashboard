import test from 'node:test';
import assert from 'node:assert/strict';
import {groupOpenByBuilding} from './building-summary.mjs';
import {reconcileBacklog,backlogAt} from './open-backlog.mjs';
import {renderNewsletter} from './render-newsletter.mjs';

test('counts reviewed issues across threads and building aliases without merging unrelated requests',()=>{
  const items=[
    {id:'A',property:'Sample Court OC1',buildingId:'court',buildingName:'Sample Court',issueId:'leak',title:'Water leak',conversationId:'thread1'},
    {id:'B',property:'12 Sample Street',buildingId:'court',buildingName:'Sample Court',issueId:'leak',title:'New email about leak',conversationId:'thread2'},
    {id:'C',property:'Sample Court',buildingId:'court',buildingName:'Sample Court',title:'Water leak',conversationId:'thread1'},
    {id:'D',property:'Other Court',title:'Water leak'},
    {id:'E',property:'Sample Court',status:'resolved'},
  ];
  const groups=groupOpenByBuilding([...items,items[0]]);
  assert.deepEqual(groups.map(x=>[x.name,x.issues.length]),[['Sample Court',2],['Other Court',1]]);
  assert.equal(groups[0].issues[0].items.length,2);
  assert.throws(()=>groupOpenByBuilding([{id:'A',property:'One',issueId:'same'},{id:'B',property:'Two',issueId:'same'}]),/different buildings/);
});

test('identity review persists without resetting opening age, status or latest message',()=>{
  const evidence={id:'fictional',at:'2026-11-01T00:00:00Z',webLink:'https://outlook.office.com/mail/inbox/id/FICTIONAL',sender:'Sample'};
  const first=reconcileBacklog(undefined,{mailbox:'sample@example.test',cutoff:'2026-11-20T00:00:00Z',changes:[{id:'A',changeId:'open',action:'open',title:'Pump',property:'Sample Court OC1',evidence}]});
  const changed=reconcileBacklog(first,{mailbox:first.mailbox,cutoff:first.reviewedThrough,changes:[{id:'A',changeId:'review-building',action:'update',evidence,buildingId:'court',buildingName:'Sample Court',identityReason:'Reviewed same named complex and OC reference.'}]});
  const before=backlogAt(first,first.reviewedThrough).open[0],after=backlogAt(changed,changed.reviewedThrough).open[0];
  for(const key of ['openedAt','latest','status','webLink'])assert.equal(after[key],before[key]);
  assert.equal(after.buildingName,'Sample Court');
  const html=renderNewsletter({manager:'Sample',cutoff:changed.reviewedThrough,open:[after]});
  assert(html.includes('id="buildings-title">Buildings'));
  assert(html.includes('1 open issue'));
  assert(html.includes('Open for ≥19d'));
  assert.equal((html.match(/class="tile metric-tile"/g)||[]).length,4);
});
