import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {ISSUE_TYPES,issueTypesFor,validateIssueTypes} from './issue-types.mjs';
import {renderNewsletter} from './render-newsletter.mjs';
import {reconcileBacklog,backlogAt} from './open-backlog.mjs';

test('approved categories support overlapping issues without guessing from subject text',()=>{
 assert.equal(ISSUE_TYPES.length,8);
 assert.deepEqual(issueTypesFor({subject:'Paid invoice and proposed AGM',issueTypes:[]}),['other']);
 assert.deepEqual(validateIssueTypes(['maintenance','invoice-pending-payment','maintenance']),['maintenance','invoice-pending-payment']);
 assert.throws(()=>validateIssueTypes(['unknown']));
});
test('categorising a carried matter does not reset dates, reopen it or change evidence',()=>{
 const mailbox='fictional@example.test',cutoff='2026-11-18T00:00:00Z';
 const evidence={id:'fictional-source',at:'2026-11-01T00:00:00Z',webLink:'https://outlook.office.com/mail/inbox/id/FICTIONAL',sender:'Sample'};
 const initial=reconcileBacklog(undefined,{mailbox,cutoff,changes:[{id:'M1',changeId:'open',action:'open',title:'Pump repair',property:'Sample',evidence}]});
 const updated=reconcileBacklog(initial,{mailbox,cutoff,classifications:{M1:['maintenance','invoice-pending-payment']}});
 assert.deepEqual(updated.matters[0].history,initial.matters[0].history);
 const before=backlogAt(initial,cutoff).open[0],after=backlogAt(updated,cutoff).open[0];
 assert.equal(after.openedAt,before.openedAt);assert.equal(after.latest,before.latest);assert.equal(after.webLink,before.webLink);assert.equal(after.status,'open');assert.deepEqual(after.issueTypes,['maintenance','invoice-pending-payment']);
 assert.throws(()=>reconcileBacklog(initial,{mailbox,cutoff,classifications:{missing:['maintenance']}}));
});

test('generated browser filters reveal matching hidden backlog rows, combine controls, clear and expand',()=>{
 const html=renderNewsletter({manager:'Sample',cutoff:'2026-11-18T00:00:00Z'});
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const context=vm.createContext({document:{addEventListener(){}}});vm.runInContext(script,context);
 const field=(dataset={})=>({value:'',hidden:true,dataset,listeners:{},addEventListener(type,fn){this.listeners[type]=fn;},fire(type){this.listeners[type]?.();},focus(){}});
 const search=field(),issue=field({filterKey:'issueTypes'}),building=field({filterKey:'building'}),age=field({filterKey:'ageBand'}),clear=field(),showAll=field();
 const sort={...field(),setAttribute(name,value){this[name]=value;},firstElementChild:{}};
 const header={'aria-sort':'descending',getAttribute(name){return this[name];},setAttribute(name,value){this[name]=value;}};
 const rows=Array.from({length:7},(_,i)=>({hidden:false,dataset:{openDuration:i===6?'':String(6-i),issueTypes:i===6?'maintenance invoice-pending-payment':'general-enquiry',building:i===6?'Sample Court':'Other Court',ageBand:i===6?'3':'0'},querySelectorAll(){return [{textContent:i===6?'Pump repair invoice':'General question'}];}}));
 const status={textContent:''},empty={before(...ordered){this.order=ordered;}},fallback={hidden:false};
 const controls={hidden:true,querySelector:q=>q==='input'?search:clear,querySelectorAll:()=>[issue,building,age]};
 const selectors={'.mail-filters':controls,'[data-mail-count]':status,'[data-mail-empty]':empty,'[data-show-all]':showAll,'[data-sort-open-duration]':sort,'[data-open-duration-heading]':header};
 const section={dataset:{previewLimit:'5'},querySelector:q=>selectors[q]??null,querySelectorAll:q=>q==='[data-mail-row]'?rows:q==='[data-filter-fallback]'?[fallback]:[]};
 context.initMailFilters({querySelectorAll:()=>[section]});
 assert.equal(rows.filter(x=>!x.hidden).length,5);assert(fallback.hidden);
 showAll.fire('click');assert.equal(rows.filter(x=>!x.hidden).length,7);showAll.fire('click');assert.equal(rows.filter(x=>!x.hidden).length,5);
 issue.value='maintenance';issue.fire('change');assert(!rows[6].hidden);assert.equal(rows.filter(x=>!x.hidden).length,1);
 issue.value='invoice-pending-payment';issue.fire('change');assert(!rows[6].hidden);
 building.value='Other Court';building.fire('change');assert(rows.every(x=>x.hidden));assert(empty.hidden===false);
 building.value='Sample Court';age.value='3';search.value='PUMP';search.fire('input');assert(!rows[6].hidden);
 clear.fire('click');assert.equal(issue.value,'');assert.equal(search.value,'');assert.equal(rows.filter(x=>!x.hidden).length,5);assert(clear.disabled);
 assert.equal(sort.hidden,false);
 sort.fire('click');
 assert.equal(header['aria-sort'],'ascending');
 assert.deepEqual(empty.order, [...rows.slice(0,6).reverse(),rows[6]]);
 assert.deepEqual(rows.filter(row=>!row.hidden),rows.slice(1,6));
 issue.value='maintenance';issue.fire('change');
 sort.fire('click');
 assert.equal(header['aria-sort'],'descending');
 assert.deepEqual(empty.order,rows);
 assert.deepEqual(rows.filter(row=>!row.hidden),[rows[6]]);
});

test('all requested filter options and multi-category row data render in newsletters',()=>{
 const html=renderNewsletter({manager:'Sample',cutoff:'2026-11-18T00:00:00Z',open:[{ref:'F1',property:'Sample Court',title:'Pump repair',sender:'Sample',latest:'2026-11-17T00:00:00Z',openedAt:'2026-11-01T00:00:00Z',issueTypes:['maintenance','invoice-pending-payment']}],register:[{ref:'F1',folder:'Inbox',direction:'received',senderEmail:'fictional@advancestrataconsulting.com.au',sender:'Sample',subject:'Pump repair',date:'2026-11-17T00:00:00Z',issueTypes:['maintenance','invoice-pending-payment']}]});
 for(const [id,label] of ISSUE_TYPES)assert(html.includes(`<option value="${id}">${label}</option>`));
 assert.equal((html.match(/data-filter-key="issueTypes"/g)||[]).length,3);
 assert.equal((html.match(/data-issue-types="maintenance invoice-pending-payment"/g)||[]).length,3);
 assert(html.includes('Latest email</th>'));assert(html.includes('data-open-duration-heading aria-sort="descending">Open for</th>'));assert.equal((html.match(/class="tile metric-tile"/g)||[]).length,4);
 assert(html.includes('data-open-duration="408"'));
});
