let state=createDemo(), automatic=false, timer=null, feedback='';
const workspace=document.getElementById('workspace');
const displayTime=value=>value?time(value)+' AEDT':'Unknown';
const matterButton=(id,label='View details')=>`<button type="button" class="detail-trigger" data-matter="${esc(id)}">${esc(label)}</button>`;

function rememberedFilters(){
  return [...workspace.querySelectorAll('[data-mail-table]')].filter(s=>!s.closest('dialog')).map(section=>({
    key:section.id||section.getAttribute('aria-labelledby'),
    values:[...section.querySelectorAll('.mail-filters input,.mail-filters select')].map(f=>f.value),
  }));
}

function render(){
  const previousDrawer=workspace.querySelector('#issue-drawer[open]');
  const drawerEntity=previousDrawer?{matter:previousDrawer.dataset.matter,message:previousDrawer.dataset.message}:null;
  const fewestDaysFirst=workspace.querySelector('#open-title')?.closest('section')
    ?.querySelector('[data-open-duration-heading]')?.getAttribute('aria-sort')==='ascending';
  const saved=rememberedFilters();
  const expanded=[...workspace.querySelectorAll('details[open]')].filter(d=>d.id).map(d=>d.id);
  const buildingExpanded=[...workspace.querySelectorAll('.building-card[open]')].map(d=>d.dataset.buildingId);
  const html=renderNewsletterDocument(newsletterData(state));
  const page=new DOMParser().parseFromString(html,'text/html');
  workspace.replaceChildren(document.importNode(page.querySelector('main'),true));
  const main=workspace.querySelector('main');
  main.querySelector('h1').textContent='My workspace';
  main.querySelector('.eyebrow').textContent='ADVANCE STRATA · FICTIONAL DEMO';
  main.querySelector('.sub').textContent='Tue 24 November · Sample manager';
  main.querySelector('.bar').insertAdjacentHTML('beforeend',`<div class="demo-actions"><button class="btn primary" data-action="simulate" ${state.step===3?'disabled':''}>${state.step===3?'Demo complete':'Demo email'}</button><details class="demo-options"><summary aria-label="Demo options">Options</summary><div><label><input type="checkbox" id="auto-demo" ${automatic?'checked':''} ${state.step===3?'disabled':''}>Auto updates · 12s</label><button class="btn" data-action="reset">Reset demo</button><small>${state.step?`Simulated sync · ${esc(displayTime(state.cutoff))}`:'Outlook not connected'}</small></div></details></div>`);
  main.querySelector('.bar').insertAdjacentHTML('afterend',`<p class="demo-feedback" role="status" aria-live="polite">${esc(feedback)}</p>`);

  const openSection=main.querySelector('#open-title').closest('section');
  const filters=openSection.querySelector('.mail-filters');
  if(filters)filters.querySelector('input').placeholder='Search issues';
  if(filters)filters.insertAdjacentHTML('beforeend',`<label>Working status<select data-filter-key="workflow"><option value="">All statuses</option><option>Needs my response</option><option>Waiting on others</option></select></label><label>Activity<select data-filter-key="changed"><option value="">All activity</option><option value="yes">Changed in demo</option></select></label>`);
  const sorted=[...state.matters.filter(m=>m.status==='open')].sort((a,b)=>(Date.parse(a.openedAt)||Infinity)-(Date.parse(b.openedAt)||Infinity)||a.ref.localeCompare(b.ref));
  openSection.querySelectorAll('[data-mail-row]').forEach((row,index)=>{
    const m=sorted[index],cell=row.children[1];
    row.dataset.workflow=m.workflow;row.dataset.changed=state.changed.includes(m.id)?'yes':'no';
    cell.firstChild.replaceWith(Object.assign(document.createElement('button'),{type:'button',className:'detail-trigger',textContent:m.title}));
    cell.querySelector('button').dataset.matter=m.id;
    cell.insertAdjacentHTML('beforeend',`<span class="workflow-label">${esc(m.workflow)}</span>${state.changed.includes(m.id)?'<span class="new-label">Updated in demo</span>':''}`);
    row.lastElementChild.classList.add('source-cell');row.lastElementChild.innerHTML=matterButton(m.id);
    row.children[0].classList.add('issue-building');row.children[1].classList.add('issue-subject');
    row.children[2].classList.add('issue-latest');row.children[3].classList.add('issue-age');
  });
  openSection.insertAdjacentHTML('beforeend','<button class="btn show-all" type="button" data-show-all hidden>Show all</button>');
  const allMessages=main.querySelector('#source-register');
  allMessages.querySelectorAll('[data-mail-row]').forEach((row,index)=>{
    const source=state.register[index];
    row.lastElementChild.innerHTML=`<button type="button" class="detail-trigger" data-message="${esc(source.ref)}">View message</button>`;
    row.children[0].classList.add('message-meta');row.children[1].classList.add('message-title');
    row.children[2].classList.add('message-note');row.children[3].classList.add('message-action');
    const button=Object.assign(document.createElement('button'),{type:'button',className:'detail-trigger',textContent:source.subject});
    button.dataset.message=source.ref;row.children[1].firstChild.replaceWith(button);
  });
  main.querySelectorAll('[data-peer-message]').forEach(row=>{
    row.lastElementChild.innerHTML=`<button type="button" class="detail-trigger" data-message="${esc(row.dataset.peerMessage)}">View message</button>`;
    row.children[0].classList.add('message-sender');row.children[1].classList.add('message-title');
    row.children[2].classList.add('message-date');row.children[3].classList.add('message-action');
    const source=state.register.find(m=>m.ref===row.dataset.peerMessage);
    const button=Object.assign(document.createElement('button'),{type:'button',className:'detail-trigger',textContent:source.subject});
    button.dataset.message=source.ref;row.children[1].firstChild.replaceWith(button);
  });
  // Keep all filtering behavior, but reveal the less-used dropdowns only on demand.
  for(const section of main.querySelectorAll('[data-mail-table]')){
    const controls=section.querySelector('.mail-filters');if(!controls)continue;
    const advanced=document.createElement('details');advanced.className='filter-disclosure';
    advanced.id=`filters-${section.id||section.querySelector('h2')?.id}`;
    const summary=document.createElement('summary');summary.textContent='Filters';advanced.append(summary);
    const grid=document.createElement('div');grid.className='filter-grid';advanced.append(grid);
    for(const field of [...controls.children])if(!field.classList.contains('mail-search'))grid.append(field);
    controls.append(advanced);
    const updateFilterCount=()=>{
      const count=[...grid.querySelectorAll('select')].filter(f=>f.value).length;
      summary.textContent=count?`Filters (${count})`:'Filters';
    };
    controls.addEventListener('change',updateFilterCount);
    controls.addEventListener('click',event=>{if(event.target.closest('[data-clear-filters]')){queueMicrotask(updateFilterCount);}});
    updateFilterCount();
  }
  const peer=main.querySelector('.peer-section');
  const peerHeading=peer.querySelector('h2');
  const peerDetails=document.createElement('details');peerDetails.className='peer-collapse';peerDetails.id='peer-expand';
  const peerSummary=document.createElement('summary');peerSummary.id='peer-title';peerSummary.innerHTML=peerHeading.innerHTML;peerDetails.append(peerSummary);
  for(const child of [...peer.children])if(child!==peerHeading)peerDetails.append(child);
  peerHeading.replaceWith(peerDetails);
  const groups=groupOpenByBuilding(state.matters.filter(m=>m.status==='open'));
  main.querySelectorAll('.building-card').forEach((card,index)=>{
    const group=groups[index];card.dataset.buildingId=group.id;
    card.querySelectorAll('.building-issue').forEach((issue,i)=>{
      issue.querySelectorAll('.muted').forEach(el=>el.remove());
      issue.insertAdjacentHTML('beforeend',matterButton(group.issues[i].items[0].id));
    });
    card.open=buildingExpanded.includes(group.id);
  });
  for(const section of main.querySelectorAll('.events-section'))section.querySelectorAll('.card').forEach((card,i)=>{
    card.querySelector('.muted')?.remove();
    if(state.events[i]?.matterId)card.insertAdjacentHTML('beforeend',matterButton(state.events[i].matterId));
  });
  const signals=state.matters.filter(m=>m.status==='open'&&m.signal).sort((a,b)=>Date.parse(b.latest)-Date.parse(a.latest)||a.ref.localeCompare(b.ref));
  for(const section of main.querySelectorAll('.signals-section'))section.querySelectorAll('.card').forEach((card,i)=>{
    card.querySelector('.muted')?.remove();
    if(signals[i])card.insertAdjacentHTML('beforeend',matterButton(signals[i].id));
  });
  const details=main.querySelector('#source-details');
  details.lastElementChild.textContent=`Scenario as at ${displayTime(state.cutoff)}. Updates are simulated only; this page has no live sync. Open duration uses the earliest evidenced outstanding request and does not reset on replies. ≥ indicates a minimum known age; Unknown means opening evidence is unavailable. No Outlook message links are invented for this demo. Production items will retain exact source links opening Outlook in a new tab.`;
  if(state.resolutions.length)main.querySelector('.progress-section .card').insertAdjacentHTML('beforeend',`<p>${matterButton('M01','View resolved quote decision')}</p>`);
  main.insertAdjacentHTML('beforeend',`<dialog class="issue-drawer" id="issue-drawer" aria-labelledby="drawer-title"><header class="drawer-header"><div><p class="eyebrow" id="drawer-building"></p><h2 id="drawer-title"></h2></div><form method="dialog"><button class="btn" aria-label="Close details">Close</button></form></header><div class="drawer-body"></div><footer class="drawer-footer"><button class="btn" disabled title="No real source message exists in this fictional demo">Open in Outlook</button><p>Available when a real mailbox and source message are connected.</p></footer></dialog>`);
  for(const {key,values} of saved){
    const section=[...main.querySelectorAll('[data-mail-table]')].find(s=>(s.id||s.getAttribute('aria-labelledby'))===key);
    section?.querySelectorAll('.mail-filters input,.mail-filters select').forEach((field,i)=>{field.value=values[i]||'';});
  }
  for(const id of expanded){const d=document.getElementById(id);if(d?.tagName==='DETAILS')d.open=true;}
  initNewsletter(main);
  if(fewestDaysFirst)openSection.querySelector('[data-sort-open-duration]')?.click();
  for(const disclosure of main.querySelectorAll('.filter-disclosure')){
    const count=[...disclosure.querySelectorAll('select')].filter(s=>s.value).length;
    disclosure.querySelector('summary').textContent=count?`Filters (${count})`:'Filters';
  }
  if(drawerEntity?.matter)showMatter(drawerEntity.matter);
  else if(drawerEntity?.message)showMessage(drawerEntity.message);
}

function openDrawer({title,building,body}){
  const drawer=document.getElementById('issue-drawer');
  const metric=document.getElementById('metric-dialog');if(metric.open)metric.close();
  drawer.querySelector('#drawer-title').textContent=title;
  drawer.querySelector('#drawer-building').textContent=building;
  drawer.querySelector('.drawer-body').innerHTML=body;
  if(!drawer.open)drawer.showModal();
}

function showMatter(id){
  const m=state.matters.find(item=>item.id===id);if(!m)return;
  const hours=m.openedAt?(Date.parse(state.cutoff)-Date.parse(m.openedAt))/36e5:null;
  const duration=hours===null?'Unknown':(m.openedAtBasis==='earliest-observed'?'≥':'')+(hours<24?Math.floor(hours)+'h':Math.floor(hours/24)+'d');
  openDrawer({title:m.title,building:m.property,body:`<div class="drawer-facts"><div><small>${m.status==='resolved'?'Duration at resolution':'Open for'}</small><strong>${esc(duration)}</strong></div><div><small>Latest email</small><strong>${esc(displayTime(m.latest))}</strong></div></div><h3>Current position</h3><p>${esc(m.note)}</p><p class="issue-label">${esc(issueLabelsFor(m))}</p>${m.status==='resolved'?`<div class="resolution"><strong>Resolved in this demo</strong><p>${esc(m.resolutionReason)}</p></div>`:`<label for="workflow-select">Working status</label><select id="workflow-select" data-workflow="${esc(m.id)}"><option ${m.workflow==='Needs my response'?'selected':''}>Needs my response</option><option ${m.workflow==='Waiting on others'?'selected':''}>Waiting on others</option></select><p class="filter-note">Changing working status leaves the issue open and preserves its opening date.</p>`}<h3>Activity &amp; evidence</h3><ol class="timeline">${[...m.history].reverse().map(e=>`<li><time>${esc(displayTime(e.at))} · ${esc(e.kind)}</time><p>${esc(e.text)}</p></li>`).join('')}</ol><h3>Related messages</h3>${state.register.filter(s=>s.matterId===id).map(s=>`<p><button class="detail-trigger" data-message="${esc(s.ref)}">${esc(s.subject)}</button><br><small>${esc(s.sender)} · ${esc(displayTime(s.date))}</small></p>`).join('')||'<p>No reporting-period message in this scenario.</p>'}`});
  const drawer=document.getElementById('issue-drawer');drawer.dataset.matter=id;delete drawer.dataset.message;
}

function showMessage(ref){
  const m=state.register.find(item=>item.ref===ref);if(!m)return;
  openDrawer({title:m.subject,building:'Fictional source message',body:`<p><strong>${esc(m.sender)}</strong><br>${esc(m.senderEmail)}<br>${esc(displayTime(m.date))}</p><p class="issue-label">${esc(issueLabelsFor(m))}</p><h3>Reviewed summary</h3><p>${esc(m.note)}</p>${m.matterId?`<h3>Tracked issue</h3><p>${matterButton(m.matterId,state.matters.find(x=>x.id===m.matterId).title)}</p>`:'<p>No outstanding matter is established for this informational message.</p>'}`});
  const drawer=document.getElementById('issue-drawer');drawer.dataset.message=ref;delete drawer.dataset.matter;
}

function simulate(){
  if(state.step===3)return;
  state=advanceDemo(state);
  feedback=[
    '',
    'New roof inspection reply. Latest email updated; the original opening date is preserved.',
    'New lift fault received. Open matters, message count, Buildings and attention cards updated.',
    'Explicit quote approval received. The decision request is resolved and retained in history.',
  ][state.step];
  if(state.step===3){automatic=false;clearInterval(timer);timer=null;}
  render();
}

workspace.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;
  if(button.dataset.matter)showMatter(button.dataset.matter);
  else if(button.dataset.message)showMessage(button.dataset.message);
  else if(button.dataset.action==='simulate')simulate();
  else if(button.dataset.action==='reset'){
    clearInterval(timer);timer=null;automatic=false;state=createDemo();feedback='Demo reset. All sample data and working statuses restored.';render();
  }
});
workspace.addEventListener('change',event=>{
  if(event.target.id==='auto-demo'){
    automatic=event.target.checked;clearInterval(timer);timer=automatic?setInterval(simulate,12000):null;
  } else if(event.target.dataset.workflow){
    const id=event.target.dataset.workflow;state.matters.find(m=>m.id===id).workflow=event.target.value;
    feedback='Working status updated in this demo. The issue remains open.';
    render();showMatter(id);document.getElementById('workflow-select').focus();
  }
});
render();
