import fs from 'node:fs/promises';
import {updateBacklogFile,backlogAt} from './open-backlog.mjs';

// node update-backlog.mjs STATE.json REVIEW.json [NEWSLETTER.json OUTPUT.html]
const [statePath,reviewPath,newsletterPath,outputPath] = process.argv.slice(2);
if (!statePath || !reviewPath || Boolean(newsletterPath)!==Boolean(outputPath)) throw new Error('Usage: node update-backlog.mjs STATE.json REVIEW.json [NEWSLETTER.json OUTPUT.html]');
const review=JSON.parse(await fs.readFile(reviewPath,'utf8'));
const state=await updateBacklogFile(statePath,review);
const {open,resolved}=backlogAt(state,review.cutoff);
if(newsletterPath){
  const {renderNewsletter}=await import('./render-newsletter.mjs');
  const data=JSON.parse(await fs.readFile(newsletterPath,'utf8'));
  if(data.cutoff!==review.cutoff)throw new Error('Newsletter and backlog review cutoffs must match');
  data.open=open;data.backlog={mailbox:state.mailbox,reviewedThrough:state.reviewedThrough};
  await fs.writeFile(outputPath,renderNewsletter(data));
}
console.log(JSON.stringify({open:open.length,resolved:resolved.length,reviewedThrough:state.reviewedThrough}));
