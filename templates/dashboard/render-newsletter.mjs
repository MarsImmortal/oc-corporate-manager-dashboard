import {ISSUE_TYPES,issueTypesFor,issueLabelsFor,matchesMailFilters} from './issue-types.mjs';
import {groupOpenByBuilding} from './building-summary.mjs';
import {commentUrl} from './newsletter-comments.mjs';
import {reference,design,savedComments} from './newsletter-assets.mjs';
import {initDeleteLog} from './newsletter-delete-log.mjs';

// Retain the supplied reference and apply the newsletter design layer.
const css = reference.match(/<style>([\s\S]*?)<\/style>/)[1];
const font = reference.match(/<link[^>]+fonts.googleapis.com[^>]+>/)[0].replace('400;500;600&', '400;500;600;700&');
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = new Intl.DateTimeFormat('en-AU', {day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'Australia/Sydney'});
const time = value => fmt.format(new Date(value));
// Authored summaries are preferred; legacy snapshots get a compact preview.
const brief = value => {
  const text = String(value || '').replace(/\s+/g,' ').trim();
  const sentence = text.match(/^.*?[.!?](?=\s|$)/)?.[0] || text;
  const words = sentence.split(' ');
  return words.length > 18 ? words.slice(0,18).join(' ').replace(/[,;:]$/,'')+'…' : sentence;
};

const filterValues = values => [...new Set(values.map(value => String(value ?? '')).filter(Boolean))]
  .sort((a, b) => a.localeCompare(b, 'en-AU'))
  .map(value => [value, value]);

function mailFilters(label, placeholder, fields) {
  return `<div class="mail-filters" role="group" aria-label="${label}" hidden>
    <label class="mail-search">Search emails<input type="search" placeholder="${placeholder}"></label>
    ${fields.map(([key, name, all, options]) => `<label>${name}<select data-filter-key="${key}"><option value="">${all}</option>${options.map(([value, option]) => `<option value="${esc(value)}">${esc(option)}</option>`).join('')}</select></label>`).join('')}
    <button type="button" class="btn" data-clear-filters disabled>Clear filters</button>
  </div>`;
}

function initMailFilters(root) {
  for (const section of root.querySelectorAll('[data-mail-table]')) {
    const controls = section.querySelector('.mail-filters');
    if (!controls) continue;

    const search = controls.querySelector('input');
    const selects = Array.from(controls.querySelectorAll('select'));
    const clear = controls.querySelector('[data-clear-filters]');
    const status = section.querySelector('[data-mail-count]');
    const empty = section.querySelector('[data-mail-empty]');
    const showAll = section.querySelector('[data-show-all]');
    const sort = section.querySelector('[data-sort-open-duration]');
    const rows = Array.from(section.querySelectorAll('[data-mail-row]'), row => ({
      row,
      text: Array.from(row.querySelectorAll('[data-mail-search]'), cell => cell.textContent.toLowerCase()).join(' '),
    }));
    const limit = Number(section.dataset.previewLimit || rows.length);
    let expanded = false;

    function update() {
      const terms = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const active = selects.filter(select => select.value);
      const filtering = terms.length > 0 || active.length > 0;
      let shown = 0;
      for (const [index, {row, text}] of rows.entries()) {
        const visible = filtering
          ? matchesMailFilters(text,row.dataset,terms,active.map(select=>({key:select.dataset.filterKey,value:select.value})))
          : expanded || index < limit;
        row.hidden = !visible;
        if (visible) shown++;
      }
      status.textContent = section.dataset.previewLimit
        ? `${shown} of ${rows.length} shown`
        : `${shown} of ${rows.length} messages`;
      empty.hidden = shown > 0;
      clear.disabled = !filtering;
      if(showAll){showAll.hidden=filtering || rows.length<=limit;showAll.textContent=expanded?'Show fewer':'Show all';}
    }

    search.addEventListener('input', update);
    for (const select of selects) select.addEventListener('change', update);
    clear.addEventListener('click', () => {
      search.value = '';
      for (const select of selects) select.value = '';
      expanded = false;
      update();
      search.focus();
    });
    showAll?.addEventListener('click',()=>{expanded=!expanded;update();});
    if (sort) {
      const header = section.querySelector('[data-open-duration-heading]');
      sort.hidden = false;
      sort.addEventListener('click', () => {
        const ascending = header.getAttribute('aria-sort') === 'descending';
        const direction = ascending ? 1 : -1;
        rows.sort((a, b) => {
          const left = a.row.dataset.openDuration;
          const right = b.row.dataset.openDuration;
          if (left === '' || right === '') return Number(left === '') - Number(right === '');
          return direction * (Number(left) - Number(right));
        });
        empty.before(...rows.map(({row}) => row));
        header.setAttribute('aria-sort', ascending ? 'ascending' : 'descending');
        const nextOrder = ascending ? 'most days first' : 'fewest days first';
        sort.title = 'Sort by days open, ' + nextOrder;
        sort.setAttribute('aria-label', sort.title);
        sort.firstElementChild.textContent = ascending ? '↑' : '↓';
        update();
      });
    }
    for(const fallback of section.querySelectorAll('[data-filter-fallback]'))fallback.hidden=true;
    controls.hidden = false;
    update();
  }
}

function initCommentLinks(root){
  if(root.__commentLinksBound)return;root.__commentLinksBound=true;
  let dialog,frame,heading,signIn,reload,activeLink;
  root.addEventListener?.('click',event=>{
    const link=event.target.closest?.('a.comment-link');
    if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(!dialog){
      dialog=document.createElement('dialog');dialog.className='issue-comment-dialog';
      dialog.setAttribute('aria-label','Issue comments');
      const header=document.createElement('header');
      heading=document.createElement('h2');
      const close=document.createElement('button');close.type='button';close.className='btn';close.textContent='Close';
      close.addEventListener('click',()=>dialog.close());
      frame=document.createElement('iframe');frame.title='Saved comments for this issue';frame.referrerPolicy='no-referrer';
      const auth=document.createElement('div');auth.className='comment-sign-in';
      const note=document.createElement('p');note.textContent='Sign in once, then reload your comments. The newsletter stays open.';
      signIn=document.createElement('a');signIn.textContent='Sign in to shared comments';signIn.target='_blank';signIn.rel='noopener noreferrer';
      reload=document.createElement('button');reload.type='button';reload.className='btn';reload.textContent='Reload comments';reload.addEventListener('click',()=>{const url=new URL(frame.src);url.searchParams.set('reload',String(Date.now()));frame.src=url.href;});
      auth.append(note,signIn,reload);
      window.addEventListener('message',message=>{if(message.source===frame.contentWindow&&message.origin===new URL(frame.src).origin&&message.data?.type==='newsletter-comments-ready'){auth.hidden=true;frame.classList.remove('is-loading');frame.removeAttribute('aria-hidden');}});
      header.append(heading,close);dialog.append(header,auth,frame);document.body.append(dialog);
      dialog.addEventListener('close',()=>activeLink?.focus());
    }
    heading.textContent=link.getAttribute('aria-label')||'Issue comments';
    activeLink=link;
    const room=new URL(link.href);room.searchParams.set('embed','1');
    signIn.href=room.origin+'/connected';
    const previous=frame.getAttribute('src')?new URL(frame.src):null;
    if(!previous||previous.origin!==room.origin||previous.pathname!==room.pathname){
      signIn.parentElement.hidden=false;
      frame.classList.add('is-loading');frame.setAttribute('aria-hidden','true');
      frame.src=room.href;
    }
    dialog.showModal();
  });
}

function initNewsletter(root) {
  initMailFilters(root);
  initCommentLinks(root);
  initDeleteLog(root);
  const dialog = root.querySelector('#metric-dialog');
  if (typeof dialog?.showModal !== 'function') return;

  const title = dialog.querySelector('h2');
  const content = dialog.querySelector('.metric-dialog-content');
  for (const tile of root.querySelectorAll('[data-metric-detail]')) {
    tile.setAttribute('aria-haspopup', 'dialog');
    tile.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      const source = root.querySelector(tile.dataset.metricDetail) || root.querySelector(tile.hash)?.closest('section, details');
      if (!source) return;
      event.preventDefault();

      const details = document.createElement('div');
      if (source.matches('[data-mail-table]')) {
        details.setAttribute('data-mail-table', '');
        if (source.dataset.previewLimit) details.dataset.previewLimit = String(source.querySelectorAll('[data-mail-row]').length);
      }
      details.className = tile.dataset.metricStyle || '';
      for (const child of source.children) {
        if (!child.matches('h2, summary, .section-meta:not([data-mail-count])')) details.append(child.cloneNode(true));
      }
      for (const field of details.querySelectorAll('.mail-filters input, .mail-filters select')) field.value = '';
      title.textContent = tile.querySelector('.metric-label').textContent;
      content.replaceChildren(details);
      initMailFilters(content);
      dialog.showModal();
      content.scrollTop = 0;
    });
  }
  dialog.addEventListener('close', () => content.replaceChildren());
}

function metricTile(count, label, target, detail, style = '', note = '') {
  return `<a class="tile metric-tile" href="#${target}" data-metric-detail="${detail}" data-metric-style="${style}"${note ? ` title="${esc(note)}"` : ''}><b>${count}</b><span class="metric-label">${esc(label)}</span><span class="metric-arrow" aria-hidden="true">›</span></a>`;
}
const extra = `
.btn{text-decoration:none;display:inline-block}.eyebrow{font-size:11px;letter-spacing:1px;color:var(--mute);margin:0 0 4px}.sub{font-size:13px}.context{margin:0 0 12px;max-width:none}.cols{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}.stack .card{margin-bottom:10px}.card h3{font-size:13px;margin:0 0 4px}.card p{font-size:12px;color:var(--mute);margin:4px 0}.card .source{font-size:12px}.card time{font-size:11px;color:var(--mute)}.source{white-space:nowrap}td small{display:block;color:var(--mute);font-size:11px;margin-top:3px}.section-meta{font-size:12px;color:var(--mute);margin:0 0 6px}.note.block{max-width:none;margin:8px 0 12px}.detail-register{margin-top:16px}.detail-register summary{cursor:pointer;font-size:14px;font-weight:600;color:var(--teal)}.detail-register details{padding:12px 0;border-top:1px solid var(--line)}.register-item{padding:10px 0;border-bottom:1px solid var(--line)}.register-item h3{font-size:13px;margin:0}.register-item p{margin:3px 0;font-size:12px}.ageing div{print-color-adjust:exact}.notice{border-left:3px solid var(--teal);padding-left:10px}.muted{color:var(--mute)}@media(max-width:860px){.cols{grid-template-columns:1fr}.bar{align-items:start}.stack{min-width:0}}@media print{.detail-register{display:none}.card,.wrap{break-inside:avoid}.context,.note.block{font-size:10px}.source{font-size:10px}.cols{grid-template-columns:1.5fr 1fr}.stack .card{padding:7px 9px}.card p{font-size:10px}.card h3{font-size:11px}th,td{font-size:11px;padding:5px 7px}h2{font-size:13px}a{color:var(--teal)}}
`;

export function renderNewsletter(data, {interactive = true} = {}) {
  return renderNewsletterDocument(data, interactive
    ? `<script>${newsletterScript}\ndocument.addEventListener('DOMContentLoaded', () => initNewsletter(document));</script>`
    : '');
}

const newsletterScript = `${matchesMailFilters.toString()}\n${initMailFilters.toString()}\n${initCommentLinks.toString()}\n${initDeleteLog.toString()}\n${initNewsletter.toString()}`;

function renderNewsletterDocument(data, script = '') {
  const {manager,cutoff,coverage,open=[],events=[],register=[],extraSignals=[],updates=[]} = data;
  const cadence = data.cadence === 'weekly' ? 'Weekly' : 'Daily';
  const comments=data.comments===false?null:(data.comments||savedComments);
  const mailbox=data.backlog?.mailbox||comments?.mailbox;
  const deleteLog = data.deleteLog === true && !data.fictional && data.backlog?.mailbox;
  const deleteButton = item => deleteLog && item?.id && item.latestEvidence?.id
    ? `<button type="button" class="thread-delete" data-thread-delete hidden data-mailbox="${esc(mailbox)}" data-matter-id="${esc(item.id)}" data-source-id="${esc(item.latestEvidence.id)}" data-issue-title="${esc(item.title)}" aria-label="${esc('Delete open thread: '+item.title)}" title="Delete open thread"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 3v7m4-7v7"/></svg></button>`
    : '';
  const deleteDialog = deleteLog ? `<dialog id="delete-log-dialog" class="metric-dialog delete-log-dialog" aria-labelledby="delete-log-title">
    <header class="metric-dialog-header"><h2 id="delete-log-title"></h2><button type="button" class="btn" data-delete-close autofocus>Close</button></header>
    <div class="metric-dialog-content">
      <p data-delete-title></p>
      <form>
        <p>This removes the thread from Open correspondence. The Outlook email stays in Outlook.</p>
        <label>Action taken<textarea required maxlength="2000" rows="4"></textarea></label>
        <button type="submit" class="btn thread-delete-submit">Delete thread</button>
      </form>
      <p role="status" aria-live="polite"></p><ol></ol>
    </div>
  </dialog>` : '';
  const sourceMeta=new Map();
  for(const item of [...register,...(data.contextRegister||[]),...events,...updates]){
    if(!item.webLink)continue;
    const previous=sourceMeta.get(item.webLink)||{};
    sourceMeta.set(item.webLink,{...previous,...item,id:item.id||previous.id,subject:item.subject||previous.subject,matterId:item.matterId||previous.matterId});
  }
  const issueLinks=new Map();
  for(const item of open)for(const link of [item.webLink,item.openingEvidence?.webLink]){
    if(!link)continue;if(!issueLinks.has(link))issueLinks.set(link,new Set());issueLinks.get(link).add(item.issueId||item.id||item.ref);
  }
  const source = (value, label='View email ↗',item, allowDelete = false) => {
    if (!value) return '<span class="muted">Source unavailable</span>';
    const url = new URL(value);
    if (url.protocol !== 'https:' || !['outlook.office.com','outlook.office365.com','outlook.live.com'].includes(url.hostname) || url.username || url.password || url.port) throw new Error('Expected an Outlook HTTPS source URL');
    const email=`<a class="source" href="${esc(value)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    const remove = allowDelete ? deleteButton(item) : '';
    if(!comments?.baseUrl||!mailbox)return remove ? `<span class="source-actions">${email}${remove}</span>` : email;
    const meta=sourceMeta.get(value),linked=issueLinks.get(value);
    const issue=item?.issueId||item?.matterId||(item?.openedAt?(item.id||item.ref):undefined)||meta?.matterId||(linked?.size===1?[...linked][0]:undefined);
    const entity=issue?'issue:'+issue:'message:'+(meta?.id||value);
    const title=item?.title||meta?.subject||meta?.title||'Issue comments';
    const href=commentUrl(comments.baseUrl,mailbox,entity,title);
    return `<span class="source-actions">${email}<a class="comment-link" href="${esc(href)}" target="newsletter-issue-comments" rel="noopener noreferrer" aria-label="${esc('Comments: '+title)}" title="Open saved comments"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-8l-6 4v-4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M7 9h10M7 13h7"/></svg></a>${remove}</span>`;
  };
  const age = value => {
    const hours = (Date.parse(cutoff)-Date.parse(value))/36e5;
    if (!Number.isFinite(hours) || hours < 0) return {label:'Unknown',band:-1};
    return {hours,label:hours<1?'<1h':hours<24?`${Math.floor(hours)}h`:`${Math.floor(hours/24)}d`,band:hours<24?0:hours<96?1:hours<192?2:3};
  };
  const sorted = [...open].sort((a,b)=>(age(b.openedAt).hours??-Infinity)-(age(a.openedAt).hours??-Infinity)||a.ref.localeCompare(b.ref));
  const openSort = sorted.length > 1 ? '<button type="button" class="open-sort" data-sort-open-duration aria-label="Sort by days open, fewest days first" title="Sort by days open, fewest days first" hidden>Sort <span aria-hidden="true">↓</span></button>' : '';
  const signals = [...open.filter(x=>x.signal).map(x=>({...x,signal:x.signal})),...extraSignals].sort((a,b)=>Date.parse(b.latest)-Date.parse(a.latest)||a.ref.localeCompare(b.ref));
  const bands = ['Under 1 day','1–under 4 days','4–under 8 days','8+ days'];
  const colours = ['var(--r1)','var(--olive)','var(--r2)','var(--r3)'];
  const counts = bands.map((_,index)=>open.filter(x=>age(x.openedAt).band===index).length);
  const tableRow = (item, index) => {
    const a = age(item.openedAt);
    const ageLabel = a.band >= 0 && item.openedAtBasis === 'earliest-observed' ? '≥'+a.label : a.label;
    return `<tr data-mail-row data-issue-types="${esc(issueTypesFor(item).join(' '))}" data-building="${esc(item.property)}" data-age-band="${a.band}" data-open-duration="${a.hours ?? ''}"${index >= 5 ? ' hidden' : ''}><td data-mail-search><strong>${esc(item.property)}</strong></td><td data-mail-search>${esc(item.title)}<small class="issue-label">${esc(issueLabelsFor(item))}</small><span hidden>${esc(item.ref)}</span></td><td data-mail-search><time datetime="${esc(item.latest)}">${esc(time(item.latest))} AEDT</time><small>${esc(item.sender)}</small></td><td class="n ${a.band===3?'r':a.band===2?'o':''}"><span class="age-badge age-${a.band}"${item.openedAtBasis === 'earliest-observed' ? ' title="At least this long; original request may predate the available evidence"' : ''}>${esc(ageLabel)}</span></td><td>${source(item.webLink,'View email ↗',item,true)}</td></tr>`;
  };
  const openFilters = open.length ? mailFilters('Filter open correspondence', 'Subject, sender, building or reference', [
    ['issueTypes', 'Issue', 'All issues', ISSUE_TYPES],
    ['ageBand', 'Open for', 'All durations', [...bands.map((label, index) => [index, label]), ...(open.some(item => age(item.openedAt).band === -1) ? [[-1, 'Unknown']] : [])]],
  ]) : '';
  const registerFilters = register.length ? mailFilters('Filter source messages', 'Subject, sender or reference', [
    ['issueTypes', 'Issue', 'All issues', ISSUE_TYPES],
    ['folder', 'Folder', 'All folders', filterValues(register.map(item => item.folder))],
  ]) : '';
  const peerMessages = register.filter(item =>
    (item.direction === 'received' || (!item.direction && item.folder === 'Inbox')) &&
    /^[^@\s]+@advancestrataconsulting\.com\.au$/i.test(String(item.senderEmail || '').trim())
  ).sort((a,b) => Date.parse(b.date)-Date.parse(a.date) || a.ref.localeCompare(b.ref));
  const peerFilters = peerMessages.length ? mailFilters('Filter peer OC managers', 'Subject or sender', [
    ['issueTypes','Issue','All issues',ISSUE_TYPES],
  ]) : '';
  const peerTable = (items, filterable = true) => `<div class="wrap" role="region" aria-label="Emails from peer OC managers" tabindex="0"><table><thead><tr><th scope="col">From</th><th scope="col">Email</th><th scope="col">Received</th><th scope="col">Source</th></tr></thead><tbody>${items.map((item,index) => `<tr${filterable ? ' data-mail-row data-peer-message="'+esc(item.ref)+'" data-issue-types="'+esc(issueTypesFor(item).join(' '))+'"'+(index>=5?' hidden':'') : ''}><td data-mail-search>${esc(item.sender)}</td><td data-mail-search>${esc(item.subject)}<small class="issue-label">${esc(issueLabelsFor(item))}</small></td><td>${esc(time(item.date))} AEDT</td><td>${source(item.webLink,'View email ↗',item)}</td></tr>`).join('')}${filterable?`<tr data-mail-empty${items.length?' hidden':''}><td colspan="4">No emails match your filters.</td></tr>`:''}</tbody></table></div>`;
  const peerSection = `<section class="peer-section" aria-labelledby="peer-title" data-mail-table data-preview-limit="5"><h2 id="peer-title">Peer OC managers <span class="section-count">${peerMessages.length}</span></h2>${peerMessages.length ? peerFilters+'<p class="section-meta" data-mail-count role="status">'+Math.min(5,peerMessages.length)+' of '+peerMessages.length+' shown</p>'+peerTable(peerMessages)+'<button type="button" class="btn show-all" data-show-all hidden>Show all</button>' : '<p class="section-meta">No emails from peer OC managers.</p>'}${peerMessages.length > 5 ? `<details class="peer-overflow" data-filter-fallback><summary>View ${peerMessages.length-5} more emails</summary>${peerTable(peerMessages.slice(5),false)}</details>` : ''}</section>`;
  const shownEvents=events.slice(0,data.maxEvents ?? events.length);
  const buildings = groupOpenByBuilding(open);
  const buildingCard = building => `<details class="building-card"><summary><span>${esc(building.name)}</span><span class="building-count">${building.issues.length} open ${building.issues.length === 1 ? 'issue' : 'issues'}</span></summary><div class="building-issues">${building.issues.map(issue => {
    const items = [...issue.items].sort((a,b)=>Date.parse(b.latest)-Date.parse(a.latest));
    const latest = items[0];
    const opening = [...items].filter(item=>Number.isFinite(Date.parse(item.openedAt))).sort((a,b)=>Date.parse(a.openedAt)-Date.parse(b.openedAt))[0];
    const duration = age(opening?.openedAt);
    return `<article class="building-issue"><h3>${esc(latest.title)}</h3><p><span class="age-badge age-${duration.band}">Open for ${opening?.openedAtBasis === 'earliest-observed' && duration.band >= 0 ? '≥' : ''}${esc(duration.label)}</span> <span>Latest email · ${esc(time(latest.latest))} AEDT</span></p>${items.map(item=>source(item.webLink,items.length > 1 ? esc(item.ref)+' ↗' : 'View email ↗',item)).join(' · ')}</article>`;
  }).join('')}</div></details>`;
  const buildingSection = `<section class="buildings-section" aria-labelledby="buildings-title"><h2 id="buildings-title">Buildings</h2>${buildings.length ? `<div class="building-list">${buildings.slice(0,5).map(buildingCard).join('')}</div>${buildings.length > 5 ? `<details class="building-overflow"><summary>View ${buildings.length-5} more buildings / groups</summary><div class="building-list">${buildings.slice(5).map(buildingCard).join('')}</div></details>` : ''}` : '<p class="section-meta">No open issues in this snapshot.</p>'}</section>`;
  const shownSignals=signals.slice(0,data.maxSignals ?? signals.length);
  const eventCard=(e,full=false)=>`<article class="card"><h3>${esc(e.dateLabel || [e.day,e.date,e.month || 'NOV'].join(' '))} · ${esc(e.title)}</h3><p>${esc(full ? e.detail : brief(e.summary || e.detail))}</p>${source(e.webLink)}</article>`;
  const signalCard=(s,full=false)=>`<article class="card"><h3>${esc(s.property)} · ${esc(s.title)}</h3><p>${esc(full ? s.signal : brief(s.attentionSummary || s.summary || s.signal))}</p><time datetime="${esc(s.latest)}">${esc(time(s.latest))} AEDT</time> · ${source(s.webLink,'View email ↗',s)}</article>`;
  return `<!DOCTYPE html>
<html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><title>${esc(manager)} · ${cadence} newsletter</title>${font}${script}<style>${css}\n${extra}\n${design}\n@media print{.context,.note.block{font-size:10px}.source,.card .source{font-size:10px}.cols{grid-template-columns:1.5fr 1fr}.stack .card{padding:7px 9px}.card p{font-size:10px}.card h3{font-size:11px}th,td{font-size:11px;padding:5px 7px}h2{font-size:13px}}</style></head><body><main>
<div class="bar"><div><p class="eyebrow">ADVANCE STRATA · ${cadence.toUpperCase()} NEWSLETTER${data.fictional?' · FICTIONAL SAMPLE':''}</p><h1>${esc(manager)}’s ${cadence.toLowerCase()} brief</h1><p class="sub">${esc(data.periodLabel || time(cutoff)+' AEDT')}</p></div></div>
<div class="tiles">${metricTile(open.length, 'Selected open threads', 'open-title', '[data-preview-limit]', '', 'Email-inferred source items; conversation grouping is unavailable')}${metricTile(register.length, data.messageLabel || 'Messages scanned', 'source-register', '#source-register')}${metricTile(events.length, 'Upcoming dated events', 'events-title', '#all-events', 'events-section')}${metricTile(signals.length, 'Items with attention signals', 'signals-title', '#all-signals', 'signals-section')}</div>
<section aria-labelledby="age-title"><h2 id="age-title">Time open</h2><div class="ageing" aria-label="Open duration of carried outstanding matters">${counts.map((count,i)=>count?`<div style="flex:${count};background:${colours[i]}">${count}</div>`:'').join('')||'<span class="empty">No open items in this snapshot.</span>'}</div><div class="legend">${bands.map((label,i)=>`<span><svg width="10" height="10" aria-hidden="true"><rect width="10" height="10" rx="2" fill="${colours[i]}"/></svg> ${label} · ${counts[i]}</span>`).join('')}</div></section>
<div class="cols"><div>${deleteLog ? `<button class="btn delete-log-trigger" type="button" data-delete-log hidden data-mailbox="${esc(mailbox)}">Delete log</button>` : ''}<section aria-labelledby="open-title" data-mail-table data-preview-limit="5"><h2 id="open-title">Open correspondence</h2>${openFilters}<div class="open-table-tools"><p class="section-meta" data-mail-count role="status">${Math.min(5,open.length)} of ${open.length} shown</p>${openSort}</div><div class="wrap" role="region" aria-label="Open correspondence" tabindex="0"><table><thead><tr><th scope="col">Building</th><th scope="col">Subject</th><th scope="col">Latest email</th><th scope="col" data-open-duration-heading aria-sort="descending">Open for</th><th scope="col">Source</th></tr></thead><tbody>${sorted.map(tableRow).join('')}<tr data-mail-empty${open.length ? ' hidden' : ''}><td colspan="5">${open.length ? 'No emails match your filters.' : 'No selected open items.'}</td></tr></tbody></table></div></section>${updates.length ? `<section class="progress-section"><h2>${cadence === 'Weekly' ? 'This week’s updates' : 'Latest updates'}</h2><div class="card">${updates.map(u=>`<p>${esc(brief(u.summary || u.text))} · ${source(u.webLink)}</p>`).join('')}</div></section>` : ''}${buildingSection}${peerSection}</div>
<div><section class="events-section" aria-labelledby="events-title"><h2 id="events-title">Upcoming events &amp; meetings</h2><p class="section-meta">Next 30 days · ${shownEvents.length} of ${events.length}${events.length>shownEvents.length ? ' · <a href="#all-events">Full list ↓</a>' : ''}</p><div class="stack">${shownEvents.map(e=>eventCard(e)).join('')||'<div class="card empty">No upcoming events.</div>'}</div></section><section class="signals-section" aria-labelledby="signals-title"><h2 id="signals-title">Needs attention</h2><p class="section-meta">${shownSignals.length} of ${signals.length} shown${signals.length>shownSignals.length ? ' · <a href="#all-signals">Full list ↓</a>' : ''}</p><div class="stack">${shownSignals.map(s=>signalCard(s)).join('')||'<div class="card empty">No attention items.</div>'}</div></section></div></div>
<div class="detail-register"><details id="source-details"><summary>Source details</summary><p class="note block">${esc(coverage)}</p><p class="note block">${esc(data.limits)}</p>${data.dispositions?.length ? `<details id="dismissed-issues"><summary>Dismissed issues · ${data.dispositions.length}</summary><p class="note block">Removed from open-work counts by the deleted-source dismissal policy. This is not confirmation of completed work. Workflow dispositions applied at ${esc(time(data.dispositionCutoff||cutoff))} AEDT; email reporting coverage remains unchanged.</p>${data.dispositions.map(d=>`<article class="register-item"><h3>${esc(d.id)} · ${esc(d.property)} · ${esc(d.title)}</h3><p>${esc(d.reason)}</p><p>${esc(time(d.at))} AEDT · ${esc(d.basis)}</p></article>`).join('')}</details>` : ''}${data.contextRegister?.length ? `<details id="context-register"><summary>Related context sources · ${data.contextRegister.length}</summary>${data.contextRegister.map(m=>`<article class="register-item"><h3>${esc(m.subject)}</h3><p>${esc(time(m.date))} AEDT · ${esc(m.sender)} · ${source(m.webLink)}</p></article>`).join('')}</details>` : ''}<p class="note block">As at ${esc(time(cutoff))} AEDT. Fixed snapshot; no automatic refresh. Open status is inferred from reviewed email; deleted-source dismissals are separate workflow decisions. Open duration is measured from the earliest evidenced outstanding request and does not reset on a reply. ≥ marks a minimum age where the original opening date is unknown. Latest email is shown separately. Age colours show open duration, not severity. Physical completion and payment receipt are unverified. Email links open the supporting message directly in Outlook.</p></details>${updates.length ? `<details id="all-updates"><summary>All updates · ${updates.length}</summary>${updates.map(u=>`<article class="register-item"><p>${esc(u.text)}</p>${source(u.webLink)}</article>`).join('')}</details>` : ''}${events.length ? `<details id="all-events"><summary>All events · ${events.length}</summary><div class="stack">${events.map(e=>eventCard(e,true)).join('')}</div></details>` : ''}${signals.length ? `<details id="all-signals"><summary>All attention items · ${signals.length}</summary><div class="stack">${signals.map(s=>signalCard(s,true)).join('')}</div></details>` : ''}<details id="full-open"><summary>All open items · ${open.length}</summary>${sorted.map(item=>`<article class="register-item"><h3>${esc(item.ref)} · ${esc(item.property)} · ${esc(item.title)}</h3><p>${esc(item.note)}</p>${item.contextReview?.assessment === 'uncertain' ? `<p class="note block">Related-email review incomplete: ${esc(item.contextReview.reason)} ${esc(item.contextReview.limits.join(' '))}</p>` : ''}<p>Open for ${item.openedAtBasis === 'earliest-observed' && age(item.openedAt).band >= 0 ? '≥' : ''}${esc(age(item.openedAt).label)}${item.openedAt ? ' · Since '+esc(time(item.openedAt))+' AEDT' : ''}${item.openingEvidence?.webLink ? ' · '+source(item.openingEvidence.webLink,'Opening email ↗',item) : ''}</p><p>Latest email: ${esc(time(item.latest))} AEDT · ${esc(item.sender)} · ${source(item.webLink,'View email ↗',item,true)}</p></article>`).join('')}</details><details id="source-register" data-mail-table><summary>All messages · ${register.length}</summary>${registerFilters}${register.length ? `<p class="section-meta" data-mail-count role="status">${register.length} of ${register.length} source messages</p>` : ''}<div class="wrap"><table><thead><tr><th scope="col">Reference / folder</th><th scope="col">Email</th><th scope="col">Review note</th><th scope="col">Source</th></tr></thead><tbody>${register.map(m=>`<tr data-mail-row data-issue-types="${esc(issueTypesFor(m).join(' '))}" data-folder="${esc(m.folder)}"><td data-mail-search>${esc(m.ref)} · ${esc(m.folder)}<small>${esc(time(m.date))} AEDT</small></td><td data-mail-search>${esc(m.subject)}<small>${esc(m.sender)}</small><small class="issue-label">${esc(issueLabelsFor(m))}</small></td><td>${esc(m.note)}</td><td>${source(m.webLink)}</td></tr>`).join('')}<tr data-mail-empty${register.length ? ' hidden' : ''}><td colspan="4">${register.length ? 'No emails match your filters.' : 'No source messages in this snapshot.'}</td></tr></tbody></table></div></details></div>
<dialog id="metric-dialog" class="metric-dialog" aria-labelledby="metric-dialog-title"><header class="metric-dialog-header"><h2 id="metric-dialog-title"></h2><form method="dialog"><button class="btn" autofocus>Close</button></form></header><div class="metric-dialog-content"></div></dialog>${deleteDialog}</main></body></html>`;
}

/**
 * A browser-only selector for already generated account snapshots.
 * Switching never authorizes a mailbox, calls the connector, or merges records.
 * `html` must be a trusted newsletter generated by this renderer, not an email body.
 */
export function renderAccountDashboard(accounts, {initialAccountId} = {}) {
  if (!Array.isArray(accounts) || !accounts.length) throw new Error('At least one account is required');
  const ids = new Set();
  for (const account of accounts) {
    if (!/^[a-z0-9_-]+$/i.test(account.id) || ids.has(account.id)) throw new Error('Account IDs must be unique and use letters, numbers, underscores or hyphens');
    ids.add(account.id);
    if (!account.label || !account.email) throw new Error('Account label and email are required');
    if (account.status !== 'unavailable' && !account.newsletter && !account.html) throw new Error('A ready account requires its own newsletter snapshot');
  }
  const selected = initialAccountId || accounts[0].id;
  if (!ids.has(selected)) throw new Error('Initial account is not in the dashboard');
  const skeleton = renderNewsletterDocument({manager:'Accounts',cutoff:'2026-01-01T00:00:00Z',coverage:'',limits:''});
  const head = skeleton.match(/<head>([\s\S]*?)<\/head>/)[1].replace(/<title>[\s\S]*?<\/title>/, '<title>Outlook newsletter dashboard</title>');
  const unavailable = account => `<main><div class="bar"><div><p class="eyebrow">OUTLOOK NEWSLETTER</p><h1>${esc(account.label)}</h1><p class="sub">${esc(account.email)} · Awaiting verified mailbox access</p></div></div><div class="tiles">${['Selected open threads','Messages scanned','Upcoming dated events','Items with attention signals'].map(label=>`<div class="tile"><b aria-label="Unavailable">—</b><span>${label}</span></div>`).join('')}</div><p class="note block notice" role="status">${esc(account.reason || 'No newsletter has been collected for this account. Select or connect this mailbox in the Outlook plugin, then regenerate its newsletter.')}</p><p class="note block">No messages have been scanned for this view. Counts are unavailable, rather than zero. The dropdown selects saved newsletter views; it does not sign in or grant mailbox access.</p></main>`;
  const templates = accounts.map(account => {
    const html = account.status === 'unavailable' ? unavailable(account) : (account.newsletter ? renderNewsletterDocument(account.newsletter) : account.html);
    let body = html.includes('<body>') ? html.match(/<body>([\s\S]*?)<\/body>/)[1] : html;
    // Apply the current design hooks to earlier generated snapshots without
    // changing their reporting periods, evidence, counts or message links.
    if (account.html) body = body
      .replace('<section aria-labelledby="events-title">','<section class="events-section" aria-labelledby="events-title">')
      .replace('<section aria-labelledby="signals-title">','<section class="signals-section" aria-labelledby="signals-title">')
      .replace('<section><h2>Updates reported this week</h2>','<section class="progress-section"><h2>Updates reported this week</h2>')
      .replace(/<td class="n ([^"]*)">([^<]*)<\/td>/g, (_,cls,label) => {
        const band=cls.includes('r')?3:cls.includes('o')?2:/h$/.test(label)?0:1;
        return `<td class="n ${cls}"><span class="age-badge age-${band}">${label}</span></td>`;
      });
    if (/<script\b/i.test(body) || /<\/template\s*>/i.test(body)) throw new Error('Account snapshots cannot contain scripts or template terminators');
    return `<template id="account-${esc(account.id)}" data-label="${esc(account.label)}" data-summary="${esc(account.summary || account.email)}">${body}</template>`;
  }).join('');
  return `<!DOCTYPE html><html lang="en-AU"><head>${head}<style>.account-switcher{max-width:1200px;margin:0 auto;padding:16px 16px 0}.account-switcher .ctl{align-items:center}.account-switcher label{font-weight:700}.account-switcher select{max-width:100%;min-width:240px;font-weight:700}.account-switcher .note{max-width:none;margin:8px 0 0}.account-switcher select:focus-visible{outline:3px solid var(--teal);outline-offset:3px}@media(max-width:560px){.account-switcher .ctl{align-items:stretch;flex-direction:column}.account-switcher select{min-width:0;width:100%}}@media print{.account-switcher{display:none}}</style></head><body><nav class="account-switcher" aria-label="Newsletter account"><div class="ctl"><label for="newsletter-account">Account</label><select id="newsletter-account">${accounts.map(account=>`<option value="${esc(account.id)}"${account.id===selected?' selected':''}>${esc(account.label)} · ${esc(account.email)}${account.status==='unavailable'?' · Awaiting connection':''}</option>`).join('')}</select></div><p class="note" id="account-summary" aria-live="polite"></p></nav><div id="account-view"></div>${templates}<script>
"use strict";
${newsletterScript}
const selector=document.getElementById('newsletter-account');
function showAccount(){
  const template=document.getElementById('account-'+selector.value);
  const view=document.getElementById('account-view');
  view.replaceChildren(template.content.cloneNode(true));
  initNewsletter(view);
  document.getElementById('account-summary').textContent=template.dataset.summary;
  document.title=template.dataset.label+' · Newsletter dashboard';
}
selector.addEventListener('change',showAccount);
showAccount();
</script></body></html>`;
}
