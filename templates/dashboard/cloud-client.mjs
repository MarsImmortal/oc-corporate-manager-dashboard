import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {backlogAt} from './open-backlog.mjs';

export function applyNewsletterDispositions(data,ledger){
  if(data.backlog?.mailbox&&data.backlog.mailbox!==ledger.mailbox)throw Error('Edition and ledger belong to different mailboxes');
  const view=backlogAt(ledger,data.cutoff,{dispositionCutoff:data.dispositionCutoff||data.cutoff});
  const hidden=new Set(view.dismissed.map(m=>m.id)),hiddenEvidence=new Set();
  for(const matter of ledger.matters.filter(m=>hidden.has(m.id)))for(const event of matter.history)for(const e of [event.change.evidence,event.change.openingEvidence])if(e){hiddenEvidence.add(e.id);hiddenEvidence.add(e.webLink);}
  return {...data,open:view.open,dispositions:view.dismissed.map(m=>({id:m.id,title:m.title,property:m.property,...m.disposition})),extraSignals:(data.extraSignals||[]).filter(s=>!hidden.has(s.matterId||s.id||s.ref)&&!hiddenEvidence.has(s.id)&&!hiddenEvidence.has(s.webLink))};
}
// Keep the short-lived owner session in memory. Obtain it from the Site MCP tool.
export class CloudNewsletter {
  constructor(session){const origin=new URL(session.baseUrl);if(origin.protocol!=='https:'||origin.pathname!=='/')throw Error('Trusted service origin required');if(!session.mailbox)throw Error('A verified workflow mailbox is required');this.base=origin.origin;this.token=session.token;this.mailbox=session.mailbox;}
  async call(action,input){if(input?.mailbox&&input.mailbox!==this.mailbox)throw Error('Workflow belongs to another mailbox');const url=new URL('/api/workflow',this.base);if(!input){url.searchParams.set('action',action);url.searchParams.set('mailbox',this.mailbox);}const response=await fetch(url,{method:input?'POST':'GET',headers:{Authorization:'Bearer '+this.token,'Content-Type':'application/json'},body:input?JSON.stringify({action,...input,mailbox:this.mailbox}):undefined,redirect:'error',signal:AbortSignal.timeout(60000)});const result=await response.json();if(!response.ok)throw Error(`${response.status}: ${result.error||'Workflow request failed'}`);return result;}
  async download(directory){const bundle=await this.call('bundle');for(const [name,content] of Object.entries(bundle.files)){if(name.includes('..')||path.isAbsolute(name))throw Error('Invalid bundle path');const target=path.join(directory,name);await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,content);}return {revision:bundle.revision,files:Object.keys(bundle.files).length};}
  async artifact(runId,name,content){const result=await this.call('artifact',{runId,name,content});const expected=createHash('sha256').update(content).digest('hex');if(result.sha256!==expected)throw Error('Cloud artifact checksum mismatch');return result;}
  async publish(data,ledger){if(ledger.mailbox!==this.mailbox)throw Error('Ledger belongs to another workflow mailbox');data=applyNewsletterDispositions(data,ledger);data={...data,backlog:{...data.backlog,mailbox:this.mailbox}};const {renderNewsletter}=await import('./render-newsletter.mjs');const {attachCommentMatters}=await import('./newsletter-comments.mjs');const html=renderNewsletter(attachCommentMatters(data,ledger));const result=await this.call('publish',{cadence:data.cadence,cutoff:data.cutoff,html});if(!result.storageVerified||result.edition.sha256!==createHash('sha256').update(html).digest('hex'))throw Error('Cloud HTML verification failed');return {html,publication:result};}
}
