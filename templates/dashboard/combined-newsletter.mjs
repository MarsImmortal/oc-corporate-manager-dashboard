import {renderAccountDashboard} from './render-newsletter.mjs';
import {attachCommentMatters} from './newsletter-comments.mjs';
import {applyNewsletterDispositions} from './cloud-client.mjs';

const sydneyDate=value=>new Intl.DateTimeFormat('en-CA',{timeZone:'Australia/Sydney',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
// Combine independently reviewed data for one Sydney date; never substitute one mailbox's data for another.
export function renderCombinedNewsletter(accounts,{editionDate}={}){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(editionDate||'')||!Array.isArray(accounts)||accounts.length!==2)throw Error('Two fresh mailbox editions and their Sydney edition date are required');
  const mailboxes=new Set();
  const views=accounts.map(({id,label,email,data,ledger})=>{
    if(!email||mailboxes.has(email)||ledger?.mailbox!==email||data?.backlog?.mailbox!==email)throw Error('Separate matching mailbox data and ledgers are required');
    mailboxes.add(email);
    if(data.cadence!=='daily'||sydneyDate(data.cutoff)!==editionDate||Date.parse(ledger.reviewedThrough)<Date.parse(data.cutoff))throw Error('Both mailboxes require reviewed daily editions for this Sydney date');
    return {id,label,email,newsletter:attachCommentMatters(applyNewsletterDispositions(data,ledger),ledger)};
  });
  return renderAccountDashboard(views);
}
