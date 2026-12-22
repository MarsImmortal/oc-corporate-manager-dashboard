import test from 'node:test';import assert from 'node:assert/strict';
import {retryRead} from './retry-read.mjs';
test('read recovery handles network failures, gateway errors and retry-after',async()=>{
  const delays=[];let n=0;
  const response=await retryRead(async()=>{n++;if(n===1)throw Error('disconnected');if(n===2)return new Response('gateway',{status:502});if(n===3)return new Response('busy',{status:429,headers:{'Retry-After':'12'}});return Response.json({saved:true});},{wait:async ms=>delays.push(ms)});
  assert.deepEqual(await response.json(),{saved:true});assert.deepEqual(delays,[1000,3000,12000]);
});
test('permanent failures are not retried and transient retries are bounded',async()=>{
  let n=0;const response=await retryRead(async()=>{n++;return new Response('forbidden',{status:403});},{wait:async()=>{}});assert.equal(response.status,403);assert.equal(n,1);
  n=0;const failed=await retryRead(async()=>{n++;return new Response('gateway',{status:502});},{wait:async()=>{}});assert.equal(failed.status,502);assert.equal(n,4);
});
