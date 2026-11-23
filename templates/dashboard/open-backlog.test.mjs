import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {reconcileBacklog,backlogAt,updateBacklogFile} from './open-backlog.mjs';
import {renderNewsletter} from './render-newsletter.mjs';
const mailbox='fictional@example.test';
const evidence=(id,at)=>({id,at,webLink:`https://outlook.office.com/mail/inbox/id/${id}`,sender:'Fictional sender'});
const opening={id:'M1',changeId:'new',action:'open',property:'Fictional Court',title:'Quote request',note:'Quote pending',evidence:evidence('first','2026-11-01T00:00:00Z')};
const begin=()=>reconcileBacklog(undefined,{mailbox,cutoff:'2026-11-02T00:00:00Z',changes:[opening]});
test('quiet days carry open matters; replies update recency without resetting open duration in both cadences',()=>{
 let state=reconcileBacklog(begin(),{mailbox,cutoff:'2026-11-10T00:00:00Z',changes:[{id:'M1',changeId:'reply',action:'update',evidence:evidence('reply','2026-11-10T00:00:00Z'),note:'Quote still pending'}]});
 state=reconcileBacklog(state,{mailbox,cutoff:'2026-11-18T00:00:00Z',changes:[]});
 const {open}=backlogAt(state,'2026-11-18T00:00:00Z');
 assert.equal(open.length,1);assert.equal(open[0].openedAt,'2026-11-01T00:00:00Z');assert.equal(open[0].latest,'2026-11-10T00:00:00Z');
 for(const cadence of ['daily','weekly']){const html=renderNewsletter({manager:'Fictional',cadence,cutoff:'2026-11-18T00:00:00Z',open,register:[]});assert(html.includes('≥17d'));assert(html.includes('Latest email</th>'));assert(html.includes('Open for</th>'));assert(html.includes('Time open'));}
});
test('closure needs explicit reviewed evidence; historical snapshots retain then-open matters',()=>{
 const closure={id:'M1',changeId:'done',action:'resolve',evidence:evidence('done','2026-11-12T00:00:00Z')};
 assert.throws(()=>reconcileBacklog(begin(),{mailbox,cutoff:'2026-11-12T00:00:00Z',changes:[closure]}),/Closure/);
 const state=reconcileBacklog(begin(),{mailbox,cutoff:'2026-11-12T00:00:00Z',changes:[{...closure,resolutionConfirmed:true,reason:'The requested quote was provided.'}]});
 assert.equal(backlogAt(state,'2026-11-11T00:00:00Z').open.length,1);assert.equal(backlogAt(state,'2026-11-12T00:00:00Z').open.length,0);assert.equal(backlogAt(state,'2026-11-12T00:00:00Z').resolved.length,1);
 const reopened=reconcileBacklog(state,{mailbox,cutoff:'2026-11-15T00:00:00Z',changes:[{id:'M1',changeId:'reopened',action:'reopen',evidence:evidence('again','2026-11-15T00:00:00Z'),note:'Revised quote requested'}]});
 assert.equal(backlogAt(reopened,'2026-11-15T00:00:00Z').open[0].openedAt,'2026-11-15T00:00:00Z');assert.equal(reopened.matters[0].history.length,3);
});
test('retries are idempotent; subjects do not merge matters or mailboxes',()=>{
 const state=begin();assert.deepEqual(reconcileBacklog(state,{mailbox,cutoff:'2026-11-02T00:00:00Z',changes:[opening]}),state);
 assert.throws(()=>reconcileBacklog(state,{mailbox,cutoff:'2026-11-02T00:00:00Z',changes:[{...opening,note:'Changed'}]}),/reused/);
 assert.throws(()=>reconcileBacklog(state,{mailbox:'different@example.test',cutoff:'2026-11-02T00:00:00Z'}),/mailbox/);
 const two=reconcileBacklog(state,{mailbox,cutoff:'2026-11-02T00:00:00Z',changes:[{...opening,id:'M2',changeId:'new-second'}]});assert.equal(backlogAt(two,'2026-11-02T00:00:00Z').open.length,2);
 assert.throws(()=>backlogAt(state,'2026-11-03T00:00:00Z'),/Reconcile/);
 assert.throws(()=>reconcileBacklog(undefined,{mailbox,cutoff:'2026-11-02T00:00:00Z',changes:[{...opening,openedAt:'2026-10-01T00:00:00Z'}]}),/own evidence/);
});
test('persisted daily and weekly updates share state and reject simultaneous writes',async()=>{
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'newsletter-backlog-'));const file=path.join(dir,'state.json');
 try{await updateBacklogFile(file,{mailbox,cutoff:'2026-11-02T00:00:00Z',changes:[opening]});await updateBacklogFile(file,{mailbox,cutoff:'2026-11-09T00:00:00Z',changes:[]});assert.equal(backlogAt(JSON.parse(await fs.readFile(file,'utf8')),'2026-11-09T00:00:00Z').open.length,1);const lock=await fs.open(file+'.lock','wx');try{await assert.rejects(updateBacklogFile(file,{mailbox,cutoff:'2026-11-10T00:00:00Z',changes:[]},{lockTimeoutMs:0}),{code:'EEXIST'});}finally{await lock.close();await fs.unlink(file+'.lock');}}finally{for(const name of await fs.readdir(dir))await fs.unlink(path.join(dir,name));await fs.rmdir(dir);}
});
