const stamp=value=>{const n=Date.parse(value);if(!Number.isFinite(n))throw Error('Invalid disposition timestamp');return n;};
const link=value=>{const u=new URL(value);if(u.protocol!=='https:'||!['outlook.office.com','outlook.office365.com','outlook.live.com'].includes(u.hostname)||u.username||u.password)throw Error('Direct Outlook source required');};

// Dismissal is a newsletter workflow decision, never evidence that work completed.
export function dispositionAt(matter,at,latestAt){
  const decision=(matter.dispositionHistory||[]).filter(x=>stamp(x.at)<=stamp(at)).sort((a,b)=>stamp(a.at)-stamp(b.at)).at(-1);
  if(!decision||decision.action==='restore'||(latestAt&&stamp(latestAt)>stamp(decision.at)))return null;
  return decision;
}

export function applySourceDispositions(previous,{mailbox,checkedAt,decisions=[],sourceIdentities={}}){
  stamp(checkedAt);if(previous?.mailbox!==mailbox)throw Error('Disposition mailbox mismatch');
  const state=structuredClone(previous);state.reviewRequirements='matter-discovery-v1';state.dispositionPolicy='deleted-source-dismissal-v1';
  for(const [id,identity] of Object.entries(sourceIdentities)){
    const matter=state.matters.find(m=>m.id===id);
    if(!matter||!matter.history.some(e=>[e.change.evidence,e.change.openingEvidence].some(s=>s&&(s.id===identity.sourceId||s.webLink===identity.sourceLink))))throw Error('Source identity must match exact stored issue evidence');
    if(!identity.bodyComplete||!/^[a-f0-9]{64}$/.test(identity.bodySha256||'')||!identity.senderEmail?.includes('@')||!identity.subject||!identity.rawMessageId||!Number.isFinite(Date.parse(identity.receivedAt)))throw Error('Complete source body fingerprint and actual message metadata required');
    link(identity.sourceLink);(matter.sourceIdentities||={})[identity.sourceId]=structuredClone(identity);
  }
  for(const decision of decisions){
    const matter=state.matters.find(x=>x.id===decision.matterId);
    if(!matter||!decision.decisionId||!['dismiss','restore'].includes(decision.action)||!decision.reason?.trim())throw Error('Stable matter, decision and reason required');
    if(decision.at!==checkedAt)throw Error('Disposition time must equal its checked time');
    const match=decision.sourceMatch;
    if(!match?.sourceId||!match.sourceLink)throw Error('Disposition requires the exact tracked source');link(match.sourceLink);
    if(!matter.history.some(e=>[e.change.evidence,e.change.openingEvidence].some(s=>s&&(s.id===match.sourceId||s.webLink===match.sourceLink))))throw Error('Disposition source is not part of this issue');
    if(!['explicit-user-confirmation','verified-deleted-message'].includes(decision.basis))throw Error('Deletion/dismissal evidence required');
    if(decision.basis==='verified-deleted-message'){
      const proof=match.deletedMessage;if(!proof?.id||!proof.webLink||!proof.folderId||proof.folderPath!=='Deleted Items')throw Error('Verified Deleted Items evidence required');link(proof.webLink);
      if(!['same-message-id','internet-message-id','complete-body-fingerprint','reviewed-message-context'].includes(match.method))throw Error('Subject/date similarity cannot prove deletion identity');
      if(match.method==='same-message-id'&&match.sourceId!==proof.id)throw Error('Exact message IDs differ');
      if(match.method==='internet-message-id'&&(!match.internetMessageId||match.internetMessageId!==proof.internetMessageId))throw Error('Internet message IDs differ');
      if(match.method==='complete-body-fingerprint'&&(!/^[a-f0-9]{64}$/.test(match.bodySha256||'')||match.bodySha256!==proof.bodySha256||!match.metadataVerified||match.originalFetchStatus!==404))throw Error('Complete matching body, missing original and verified sender/date/subject required');
      if(match.method==='reviewed-message-context'&&(!match.uniqueCandidate||!match.metadataVerified||match.originalFetchStatus!==404||!proof.bodyReviewed||!match.identityReason?.trim()||!match.senderEmail||!match.subject||!match.receivedAt||stamp(match.receivedAt)!==stamp(proof.at)||match.subject!==proof.subject||match.senderEmail.toLowerCase()!==proof.senderEmail?.toLowerCase()))throw Error('Unique exact metadata, missing original and reviewed Deleted Items body/context required');
    }
    const history=matter.dispositionHistory||=[];const existing=history.find(d=>d.decisionId===decision.decisionId);
    if(existing){if(JSON.stringify(existing)!==JSON.stringify(decision))throw Error('A decision ID cannot be changed');continue;}
    history.push(structuredClone(decision));
  }
  return state;
}
