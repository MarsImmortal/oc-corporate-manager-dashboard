import fs from 'node:fs/promises';
import {renderAccountDashboard} from './render-newsletter.mjs';

// Deterministic fictional content for design reviews. No invented mailbox links.
const open = [
  ['F01','Harbour Gardens','Confirm foyer lighting quote','Sample committee chair','2026-11-01T22:00:00Z','A revised quote was requested; approval is not established.'],
  ['F02','Banksia Court','Arrange roof inspection','Sample contractor','2026-11-05T00:30:00Z','Access arrangements remain to be confirmed.'],
  ['F03','The Ferns','Review garden maintenance scope','Sample owner','2026-11-08T23:00:00Z',null],
  ['F04','Riverwalk','Confirm annual meeting agenda','Sample secretary','2026-11-10T01:00:00Z',null],
  ['F05','Acacia Place','Approve visitor parking notice','Sample building manager','2026-11-11T00:00:00Z',null],
].map(([ref,property,title,sender,latest,signal])=>({ref,property,title,sender,latest,openedAt:latest,openedAtBasis:'earliest-observed',signal,note:'Fictional example of an inferred open source item.'}));
const register = [...open.map(x=>({ref:x.ref,folder:'Sample inbox',subject:x.title,sender:x.sender,date:x.latest,note:x.note})),
  {ref:'F06',folder:'Sample inbox',subject:'Inspection date advised',sender:'Sample contractor',date:'2026-11-10T22:00:00Z',note:'Fictional dated event.'},
  {ref:'F07',folder:'Sample inbox',subject:'Meeting arrangements',sender:'Sample secretary',date:'2026-11-10T23:00:00Z',note:'Fictional dated event.'},
  {ref:'F08',folder:'Sample inbox',direction:'received',subject:'Committee budget review',sender:'Sample OC manager',senderEmail:'fictional-peer@advancestrataconsulting.com.au',date:'2026-11-11T00:30:00Z',note:'Fictional internal correspondence for the peer section preview.'}];
const sampleIssues=[['maintenance','new-proposal'],['maintenance'],['maintenance'],['agm-meeting'],['general-enquiry']];
open.forEach((item,index)=>{item.issueTypes=sampleIssues[index];});
register.forEach((item,index)=>{item.issueTypes=sampleIssues[index] || (item.ref==='F06'?['maintenance']:item.ref==='F07'?['agm-meeting']:['agm-doc-pack-review']);});
register[7].subject='AGM document pack review';
register.push(
  {ref:'F09',folder:'Sample inbox',direction:'received',subject:'Garden invoice awaiting payment approval',sender:'Sample contractor',date:'2026-11-11T00:45:00Z',issueTypes:['maintenance','invoice-pending-payment'],note:'Fictional invoice review.'},
  {ref:'F10',folder:'Sample inbox',direction:'received',subject:'OC certificate review',sender:'Sample conveyancer',date:'2026-11-11T01:00:00Z',issueTypes:['oc-certificate-review'],note:'Fictional OC certificate enquiry.'},
);
const sampleData={
  manager:'Sample manager',cadence:'weekly',fictional:true,cutoff:'2026-11-11T02:00:00Z',periodLabel:'5–11 November 2026',
  coverage:'Design preview · All content is fictional. Selected open threads counts selected email source items, not distinct conversations. No mailbox has been scanned.',
  limits:'Open status and attention signals are illustrative email inferences. Dates and progress are fictional.',
  open,register,
  events:[{dateLabel:'12 NOV · 10:00 am',title:'Roof inspection',detail:'Banksia Court · Contractor visit; access confirmation pending.'},{dateLabel:'18 NOV · 6:00 pm',title:'Annual general meeting',detail:'Riverwalk · Sample meeting date; agenda confirmation pending.'}],
  updates:[{text:'Harbour Gardens · Revised lighting quote received; committee approval is still pending.'}],
};
const testData={
  manager:'Test manager',cadence:'weekly',fictional:true,cutoff:sampleData.cutoff,periodLabel:sampleData.periodLabel,
  coverage:'Fictional second-account preview. No real mailbox has been scanned.',
  limits:'Independent fictional test data; the selector does not authorize or connect Outlook accounts.',
  open:[{ref:'TEST-1',property:'Sample Test Court',title:'Sample quote confirmation',sender:'Sample test sender',latest:'2026-11-10T02:00:00Z',openedAt:'2026-11-01T02:00:00Z',openedAtBasis:'earliest-observed',note:'Fictional request awaiting confirmation.'}],
  register:[{ref:'TEST-1',folder:'Sample test inbox',subject:'Sample quote confirmation',sender:'Sample test sender',date:'2026-11-10T02:00:00Z',note:'Fictional second-account source item.'}],
  events:[],extraSignals:[],updates:[],
};
const html=renderAccountDashboard([
  {id:'sample',label:'Sample manager',email:'manager@example.test',summary:'Fictional layout preview · first account',newsletter:sampleData},
  {id:'test',label:'Test account (fictional)',email:'support@example.test',summary:'Fictional layout preview · independent second-account data',newsletter:testData},
]);
for(const file of ['./index.html','./dist/index.html']) await fs.writeFile(new URL(file,import.meta.url),html);
console.log('Rendered fictional newsletter previews.');
