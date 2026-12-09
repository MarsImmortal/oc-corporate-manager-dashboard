import test from 'node:test';import assert from 'node:assert/strict';
import {renderCombinedNewsletter} from './combined-newsletter.mjs';
const account=(id)=>{const email=id+'@example.test',cutoff='2026-12-09T00:00:00.000Z';return {id,label:id,email,data:{manager:id,cadence:'daily',cutoff,backlog:{mailbox:email},register:[]},ledger:{schemaVersion:1,mailbox:email,reviewedThrough:cutoff,matters:[]}};};
test('combined HTML offers two distinct mailbox views and rejects stale or mismatched sources',()=>{
  const accounts=[account('alpha'),account('beta')],options={editionDate:'2026-12-09'};
  const html=renderCombinedNewsletter(accounts,options);
  assert.match(html,/id="newsletter-account"/);assert.match(html,/id="account-alpha"/);assert.match(html,/id="account-beta"/);
  assert.throws(()=>renderCombinedNewsletter([accounts[0],accounts[0]],options));
  const stale=account('beta');stale.data.cutoff='2026-12-07T00:00:00Z';assert.throws(()=>renderCombinedNewsletter([accounts[0],stale],options));
  const mixed=account('beta');mixed.ledger=accounts[0].ledger;assert.throws(()=>renderCombinedNewsletter([accounts[0],mixed],options));
});
