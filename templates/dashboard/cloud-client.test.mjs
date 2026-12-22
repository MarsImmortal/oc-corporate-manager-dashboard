import test from 'node:test';import assert from 'node:assert/strict';
import {CloudNewsletter,applyNewsletterDispositions} from './cloud-client.mjs';

test('transient write failures are not automatically retried',async()=>{
  const original=globalThis.fetch;let calls=0;
  globalThis.fetch=async()=>{calls++;return Response.json({error:'gateway'},{status:502});};
  try{
    const client=new CloudNewsletter({baseUrl:'https://newsletter.example.test',token:'fictional',mailbox:'alpha@example.test'});
    await assert.rejects(client.call('reserve',{cadence:'daily'}),/502: gateway/);
    assert.equal(calls,1);
  }finally{globalThis.fetch=original;}
});
test('cloud clients reject cross-mailbox writes before networking',async()=>{
  const client=new CloudNewsletter({baseUrl:'https://newsletter.example.test',token:'fictional',mailbox:'alpha@example.test'});
  await assert.rejects(client.call('review',{mailbox:'beta@example.test'}),/another mailbox/);
  await assert.rejects(client.publish({}, {mailbox:'beta@example.test'}),/another workflow mailbox/);
  assert.throws(()=>applyNewsletterDispositions({backlog:{mailbox:'alpha@example.test'}},{mailbox:'beta@example.test'}),/different mailboxes/);
});
test('workflow requests explicitly retain the session mailbox',async()=>{
  const original=globalThis.fetch,calls=[];
  globalThis.fetch=async(url,options)=>{calls.push({url:new URL(url),options});return Response.json({ok:true});};
  try{
    const client=new CloudNewsletter({baseUrl:'https://newsletter.example.test',token:'fictional',mailbox:'alpha@example.test'});
    await client.call('state');await client.call('reserve',{cadence:'daily'});
    assert.equal(calls[0].url.searchParams.get('mailbox'),'alpha@example.test');
    assert.equal(JSON.parse(calls[1].options.body).mailbox,'alpha@example.test');
  }finally{globalThis.fetch=original;}
});
