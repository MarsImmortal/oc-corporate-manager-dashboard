// Fictional design-review data only. No mailbox calls, tokens or invented source URLs.
export const BASE_CUTOFF = '2026-11-23T22:00:00Z';
const buildings = {
  harbour: 'Harbour Gardens', banksia: 'Banksia Court', river: 'Riverwalk',
  acacia: 'Acacia Place', unknown: 'Building unconfirmed', admin: 'Administration / portfolio',
};
const definitions = [
  ['M01','harbour','Confirm foyer lighting quote decision','2026-11-02T22:00:00Z',['maintenance','new-proposal'],'Needs my response','Committee requests a decision on the revised lighting quote.','Committee approval remains pending before the contractor can proceed.'],
  ['M02','banksia','Confirm roof inspection access','2026-11-09T22:00:00Z',['maintenance'],'Waiting on others','Contractor awaits confirmation of roof access for the inspection.',null],
  ['M03','harbour','Approve garden invoice for payment','2026-11-15T22:00:00Z',['maintenance','invoice-pending-payment'],'Needs my response','The garden invoice is awaiting committee approval for payment.','Payment approval is still outstanding; no payment confirmation is available.'],
  ['M04','river','Review current AGM document pack','2026-11-18T22:00:00Z',['agm-doc-pack-review'],'Needs my response','Review the current draft agenda and budget before pack distribution.',null],
  ['M05','acacia','Review owners corporation certificate','2026-11-20T22:00:00Z',['oc-certificate-review'],'Needs my response','The conveyancer requests review of the draft owners corporation certificate.',null],
  ['M06','river','Confirm AGM attendance arrangements','2026-11-22T22:00:00Z',['agm-meeting'],'Waiting on others','The secretary is confirming attendance and meeting room access.',null],
  ['M07','unknown','Identify building for access enquiry',null,['general-enquiry'],'Needs my response','The sender has not identified the building for their access enquiry.',null],
  ['M08','admin','Confirm portfolio handover checklist','2026-11-23T21:00:00Z',['other'],'Waiting on others','A peer manager is checking the portfolio handover checklist.',null],
];

export function createDemo() {
  const matters = definitions.map(([id,buildingId,title,openedAt,issueTypes,workflow,note,signal], i) => ({
    id, ref:id, status:'open', buildingId, buildingName:buildings[buildingId], property:buildings[buildingId],
    issueId:`ISSUE-${id}`, identityReason:'Explicit building and request identity in this authored fictional scenario.',
    title, openedAt, openedAtBasis:id==='M01'?'earliest-observed':'confirmed', issueTypes, workflow, note, signal,
    attentionSummary:signal, latest:`2026-11-23T${String(14+i).padStart(2,'0')}:00:00Z`,
    sender:i%2?'Sample contractor':'Sample committee member',
    history:[{at:openedAt || '2026-11-23T20:00:00Z',text:note,kind:'Opening context'}],
  }));
  const register=matters.map((m,i)=>({ref:`E${String(i+1).padStart(2,'0')}`,matterId:m.id,subject:m.title,
    date:m.latest,folder:'Inbox',direction:'received',sender:m.sender,senderEmail:`sender${i}@example.test`,
    issueTypes:m.issueTypes,note:m.note}));
  const peerContexts = [
    ['AGM draft budget comments','agm-doc-pack-review','M04','The current AGM budget draft needs a final review.'],
    ['Handover checklist update','other','M08','Checklist received; several handover confirmations remain outstanding.'],
    ['AGM room arrangements','agm-meeting','M06','The secretary is checking meeting room access.'],
    ['OC certificate review notes','oc-certificate-review','M05','Review notes for the owners corporation certificate are available.'],
    ['Portfolio meeting notes','other',null,'Informational meeting notes; no outstanding request established.'],
    ['Owner enquiry referred','general-enquiry','M07','Building identity is still missing from the access enquiry.'],
  ];
  peerContexts.forEach(([subject,type,matterId,note],i)=>register.push({ref:`P0${i+1}`,matterId,subject,note,
    date:`2026-11-23T${String(16+i).padStart(2,'0')}:30:00Z`,folder:'Inbox',direction:'received',
    sender:['Alex · sample OC manager','Jordan · sample OC manager'][i%2],
    senderEmail:`fictional-peer-${i+1}@advancestrataconsulting.com.au`,issueTypes:[type]}));
  return {cutoff:BASE_CUTOFF,step:0,matters,register,changed:[],resolutions:[],updates:[],events:[
    {id:'V1',matterId:'M02',dateLabel:'26 NOV · 10:00 am',title:'Roof inspection',summary:'Banksia Court inspection is proposed; roof access still needs confirmation.',detail:'Proposed contractor inspection on 26 November at 10 am. Access is not yet confirmed.'},
    {id:'V2',matterId:'M04',dateLabel:'27 NOV · 3:00 pm',title:'AGM pack review',summary:'Riverwalk’s draft agenda and budget need review before distribution.',detail:'Fictional review checkpoint for the current AGM pack.'},
    {id:'V3',matterId:'M06',dateLabel:'30 NOV · 6:00 pm',title:'Annual general meeting',summary:'Riverwalk’s meeting is scheduled; attendance arrangements remain pending.',detail:'Fictional meeting date; the secretary is confirming attendance and room access.'},
  ]};
}

export function advanceDemo(previous) {
  if(previous.step>=3)return previous;
  const next=structuredClone(previous), step=++next.step;
  const at=`2026-11-23T22:0${step}:00Z`;
  next.cutoff=at;
  let matter,text,subject;
  if(step===1){
    matter=next.matters.find(m=>m.id==='M02');
    subject='Roof inspection: access still required';
    text='The contractor confirms availability; roof access is still awaiting confirmation.';
    matter.note=text;matter.signal='Inspection is approaching and access remains unconfirmed.';
    matter.attentionSummary=matter.signal;matter.workflow='Needs my response';
  } else if(step===2){
    text='The building manager reports a lift fault and requests a contractor callout.';
    matter={id:'M09',ref:'M09',status:'open',buildingId:'banksia',buildingName:buildings.banksia,
      property:buildings.banksia,issueId:'ISSUE-M09',identityReason:'The fictional report explicitly identifies Banksia Court and a separate lift fault.',
      title:'Arrange lift fault callout',openedAt:at,openedAtBasis:'confirmed',issueTypes:['maintenance'],
      workflow:'Needs my response',note:text,signal:'A lift fault has been reported; a contractor callout is requested.',history:[]};
    subject='Lift fault callout requested';next.matters.push(matter);
  } else {
    matter=next.matters.find(m=>m.id==='M01');
    subject='Foyer lighting quote: committee decision confirmed';
    text='The committee explicitly approves the quote, resolving the request for a decision.';
    matter.status='resolved';matter.resolvedAt=at;matter.resolutionReason=text;matter.note=text;matter.signal=null;
    next.resolutions.push({id:matter.id,at,reason:text});
  }
  matter.latest=at;matter.sender=step===3?'Sample committee chair':'Sample building manager';
  matter.history.push({at,text,kind:step===3?'Explicit resolution':'Incoming email'});
  if(!next.changed.includes(matter.id))next.changed.push(matter.id);
  next.register.push({ref:`SIM-${step}`,matterId:matter.id,subject,date:at,folder:'Inbox',direction:'received',
    sender:matter.sender,senderEmail:'fictional-sender@example.test',issueTypes:[...matter.issueTypes],note:text});
  next.updates.unshift({matterId:matter.id,summary:text,text});
  return next;
}

export function newsletterData(state) {
  return {manager:'Sample manager',cadence:'daily',fictional:true,comments:false,cutoff:state.cutoff,
    periodLabel:'24 November 2026 · Demo mailbox',
    coverage:'Fictional prototype only. No mailbox has been connected or scanned. Displayed counts describe simulated records. Selected open threads counts tracked source matters, not distinct Outlook conversations. The reporting-period inventory excludes historical opening context.',
    limits:'All classifications, buildings and relationships were explicitly authored for this demo. Building unconfirmed and Administration / portfolio are kept separate. The prototype uses memory only; reload or Reset demo restores the starting scenario. Workflow choices do not close matters. Production requires an authenticated backend and one evidence-reviewed per-mailbox backlog shared across daily and weekly views.',
    open:state.matters.filter(m=>m.status==='open'),register:state.register,events:state.events,
    updates:state.updates.length?state.updates:[{summary:'Riverwalk’s current AGM pack is ready for the manager’s review.',text:'Fictional progress update: the current draft agenda and budget have been assembled for review.'}],
  };
}
