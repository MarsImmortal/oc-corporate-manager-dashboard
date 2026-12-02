import test from 'node:test';
import assert from 'node:assert/strict';
import {commentUrl,attachCommentMatters} from './newsletter-comments.mjs';
import {renderNewsletter} from './render-newsletter.mjs';
const base='https://comments.example.test';
test('same mailbox and issue reopen one room across editions; other issues and mailboxes are isolated',()=>{
  const room=commentUrl(base,'MANAGER@example.test','issue:M1','Old title').split('#')[0];
  assert.equal(commentUrl(base,'manager@example.test','issue:M1','New title').split('#')[0],room);
  assert.notEqual(commentUrl(base,'manager@example.test','issue:M2','Old title').split('#')[0],room);
  assert.notEqual(commentUrl(base,'other@example.test','issue:M1','Old title').split('#')[0],room);
  assert.throws(()=>commentUrl('http://comments.example.test','manager','M1','x'));
});
test('exact evidence links map to issues; ambiguous evidence and similar subjects do not merge',()=>{
  const matter=(id,evidence)=>({id,history:[{change:{evidence}}]});
  const data={register:[{id:'one',subject:'Same title'},{id:'different',subject:'Same title'},{id:'shared'}]};
  const mapped=attachCommentMatters(data,{matters:[matter('M1',{id:'one'}),matter('M1',{id:'shared'}),matter('M2',{id:'shared'})]});
  assert.equal(mapped.register[0].matterId,'M1');
  assert.equal(mapped.register[1].matterId,undefined);assert.equal(mapped.register[2].matterId,undefined);
  assert.equal(data.register[0].matterId,undefined);
});
test('newsletter opens comments in an embedded dialog and preserves exact email anchors',()=>{
  const link='https://outlook.office.com/mail/inbox/id/test';
  const html=renderNewsletter({manager:'Fictional',cutoff:'2026-11-25T00:00:00Z',coverage:'Fictional test',comments:{baseUrl:base,mailbox:'sample@example.test'},open:[{ref:'F1',id:'M1',title:'Repair <door>',property:'Sample',sender:'Sample',latest:'2026-11-24T00:00:00Z',openedAt:'2026-11-01T00:00:00Z',webLink:link}],register:[],events:[]});
  assert.match(html,/class="comment-link"/);assert.match(html,/dialog.showModal\(\)/);assert.match(html,/document.createElement\('iframe'\)/);
  assert.doesNotMatch(html,/window.open\(/);assert.ok(html.includes(`href="${link}" target="_blank"`));
  assert.ok(html.includes('Repair &lt;door&gt;'));
});
