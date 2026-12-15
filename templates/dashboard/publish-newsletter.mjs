import fs from 'node:fs/promises';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {renderNewsletter} from './render-newsletter.mjs';
import {attachCommentMatters} from './newsletter-comments.mjs';
import {applyNewsletterDispositions} from './cloud-client.mjs';

// Runtime credentials and real editions stay in the authorised artifact store, never Git.
const args=process.argv.slice(2),options=new Map();
for(let i=0;i<args.length;i+=2){if(!['--input','--config'].includes(args[i])||!args[i+1])throw Error('Usage: node publish-newsletter.mjs --input <edition.json> --config <private-publisher.json>');options.set(args[i],args[i+1]);}
try{
  const input=options.get('--input'),configPath=options.get('--config');
  if(!input||!configPath)throw Error('Both --input and --config are required.');
  const config=JSON.parse(await fs.readFile(configPath,'utf8')),base=new URL(config.baseUrl);
  if(base.protocol!=='https:'||base.pathname!=='/'||base.username||base.password||base.search||base.hash)throw Error('Publisher requires a trusted HTTPS service origin.');
  if(typeof config.publishToken!=='string'||config.publishToken.length<32)throw Error('Publisher credentials unavailable.');
  let data=JSON.parse(await fs.readFile(input,'utf8'));
  if(!['daily','weekly'].includes(data.cadence)||!Number.isFinite(Date.parse(data.cutoff)))throw Error('Edition cadence/cutoff are missing.');
  if(!config.mailbox||data.backlog?.mailbox!==config.mailbox)throw Error('Edition mailbox does not match this publisher.');
  if(!config.backlogPath)throw Error('Shared backlog path is required.');
  const ledger=JSON.parse(await fs.readFile(config.backlogPath,'utf8'));
  data=attachCommentMatters({...applyNewsletterDispositions(data,ledger,{includeRestoreBase:true}),deleteLog:true},ledger);
  const html=renderNewsletter(data),sha256=createHash('sha256').update(html).digest('hex'),cutoff=new Date(data.cutoff).toISOString();
  const endpoint=new URL('/api/newsletter',base),headers={'Authorization':'Bearer '+config.publishToken,'Content-Type':'application/json'};
  const response=await fetch(endpoint,{method:'POST',headers,redirect:'error',signal:AbortSignal.timeout(60000),body:JSON.stringify({cadence:data.cadence,cutoff,html,model:data,mailbox:config.mailbox})});
  const result=await response.json();
  if(!response.ok||result.edition?.sha256!==sha256||result.edition?.cutoff!==cutoff)throw Error(result.error||'Published content was not confirmed.');
  endpoint.searchParams.set('cadence',data.cadence);
  endpoint.searchParams.set('mailbox',config.mailbox);
  endpoint.searchParams.set('verify','1');
  const check=await fetch(endpoint,{headers,redirect:'error',signal:AbortSignal.timeout(30000)}),readback=await check.json(),latest=readback.edition;
  if(!check.ok||!latest||latest.cutoff<cutoff||readback.storageVerified!==true)throw Error('Latest-edition storage readback failed.');
  if(latest.cutoff===cutoff&&latest.sha256!==sha256)throw Error('A different revision is latest; review the concurrent publication.');
  const url=base.origin+'/newsletter?manager='+encodeURIComponent(config.mailbox)+'&cadence='+data.cadence;
  const receipt={url,cadence:data.cadence,cutoff,sha256,editionId:result.edition.id,publishedAt:result.edition.publishedAt,verifiedAt:new Date().toISOString(),latestCutoff:latest.cutoff,isLatest:latest.id===result.edition.id};
  const stem=path.resolve(input).replace(/\.json$/i,'');
  await fs.writeFile(stem+'.online.html',html);await fs.writeFile(stem+'-online-published.json',JSON.stringify(receipt,null,2)+'\n');
  console.log(JSON.stringify(receipt));
}catch(error){console.error('Newsletter publication failed: '+error.message);process.exitCode=1;}
