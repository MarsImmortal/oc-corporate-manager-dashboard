import test from 'node:test';
import assert from 'node:assert/strict';
import {createDemo,advanceDemo,newsletterData} from './model.mjs';
import {groupOpenByBuilding} from '../building-summary.mjs';
import {validateIssueTypes} from '../issue-types.mjs';
test('reply preserves opening evidence, identity and unresolved carry-over',()=>{
  const before=createDemo(),after=advanceDemo(before);
  const original=before.matters.find(m=>m.id==='M02'),updated=after.matters.find(m=>m.id==='M02');
  assert.equal(updated.openedAt,original.openedAt);assert.notEqual(updated.latest,original.latest);
  assert.equal(updated.issueId,original.issueId);assert.equal(updated.status,'open');
  assert.equal(newsletterData(after).open.length,8);assert.equal(after.register.length,before.register.length+1);
  assert.equal(before.step,0);
});
test('new issue adds one building issue; explicit resolution closes only the decision request',()=>{
  let state=advanceDemo(advanceDemo(createDemo()));
  assert.equal(newsletterData(state).open.length,9);
  assert.equal(groupOpenByBuilding(newsletterData(state).open).find(b=>b.id==='banksia').issues.length,2);
  state=advanceDemo(state);
  assert.equal(newsletterData(state).open.length,8);assert.equal(state.register.length,17);
  assert.equal(state.resolutions.length,1);assert.equal(state.resolutions[0].id,'M01');
  assert.equal(state.matters.find(m=>m.id==='M03').status,'open');
  assert.equal(state.matters.find(m=>m.id==='M01').history.at(-1).kind,'Explicit resolution');
  assert.equal(advanceDemo(state),state);
});
test('fixtures have explicit categories/identity and no invented Outlook URLs',()=>{
  let state=createDemo();for(let i=0;i<4;i++){
    for(const m of state.matters){validateIssueTypes(m.issueTypes);assert(m.identityReason);assert(m.issueId);assert(!m.webLink);}
    for(const m of state.register){validateIssueTypes(m.issueTypes);assert.equal(m.direction,'received');assert(!m.webLink);}
    assert.equal(state.register.filter(m=>m.senderEmail.endsWith('@advancestrataconsulting.com.au')).length,6);
    assert.equal(newsletterData(state).register.length,state.register.length);state=advanceDemo(state);
  }
});
