import {createHash} from 'node:crypto';

export function commentUrl(baseUrl,mailbox,entity,title){
  const base=new URL(baseUrl);
  if(base.protocol!=='https:'||base.username||base.password||base.search||base.hash||base.pathname!=='/')throw new Error('Comments require a trusted HTTPS service origin');
  if(!mailbox?.trim()||!entity?.trim())throw new Error('Comments require a mailbox and stable issue/message identity');
  const key=createHash('sha256').update(JSON.stringify([mailbox.trim().toLowerCase(),entity])).digest('hex');
  return `${base.origin}/room/${key}#title=${encodeURIComponent(String(title||'Issue comments').slice(0,200))}`;
}

// Map only exact stored evidence identities, never similar subjects or senders.
export function attachCommentMatters(data,state){
  const links=new Map();
  for(const matter of state.matters){
    const issueId=[...matter.history].reverse().find(e=>e.change.issueId)?.change.issueId||matter.id;
    for(const event of matter.history)for(const evidence of [event.change.evidence,event.change.openingEvidence]){
      if(!evidence)continue;for(const key of [evidence.id,evidence.webLink].filter(Boolean)){
        if(!links.has(key))links.set(key,new Set());links.get(key).add(issueId);
      }
    }
  }
  const copy=structuredClone(data);
  for(const items of [copy.register,copy.contextRegister,copy.events,copy.updates])for(const item of items||[]){
    const ids=new Set([...(links.get(item.id)||[]),...(links.get(item.webLink)||[])]);
    if(ids.size===1)item.matterId=[...ids][0];
  }
  return copy;
}
