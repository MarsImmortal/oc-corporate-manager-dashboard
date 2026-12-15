export function initDeleteLog(root) {
  if (!document.body.hasAttribute('data-thread-deletion-enabled') || root.__deleteLogBound) return;
  root.__deleteLogBound = true;
  const dialog = root.querySelector('#delete-log-dialog');
  if (!dialog) return;
  const form = dialog.querySelector('form');
  const title = dialog.querySelector('h2');
  const action = form.querySelector('textarea');
  const status = dialog.querySelector('[role="status"]');
  const history = dialog.querySelector('ol');
  const close = dialog.querySelector('[data-delete-close]');
  const submit = form.querySelector('[type="submit"]');
  const endpoint = '/api/thread-deletions';
  let active, requestId, opener, logRequest, busy = false;

  for (const control of root.querySelectorAll('[data-thread-delete], [data-delete-log]')) control.hidden = false;
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    logRequest?.abort();
    opener?.focus();
  });
  dialog.addEventListener('cancel', event => { if (busy) event.preventDefault(); });

  async function json(url, options) {
    const response = await fetch(url, options);
    const result = await response.json();
    if (!response.ok) throw Error(result.error);
    return result;
  }

  root.addEventListener('click', async event => {
    const button = event.target.closest?.('[data-thread-delete], [data-delete-log]');
    if (!button || dialog.open) return;
    opener = button;
    active = button.hasAttribute('data-thread-delete') ? button : null;
    form.hidden = !active;
    history.hidden = Boolean(active);
    history.replaceChildren();
    status.textContent = '';
    title.textContent = active ? 'Delete open thread' : 'Delete log';
    dialog.querySelector('[data-delete-title]').textContent = active?.dataset.issueTitle || '';
    dialog.showModal();
    if (active) {
      action.value = '';
      requestId = crypto.randomUUID();
      action.focus();
      return;
    }
    const currentRequest = new AbortController();
    logRequest = currentRequest;
    status.textContent = 'Loading…';
    try {
      const query = new URLSearchParams({mailbox: button.dataset.mailbox});
      const {entries} = await json(endpoint + '?' + query,{signal:currentRequest.signal});
      if (currentRequest.signal.aborted) return;
      const format = new Intl.DateTimeFormat('en-AU', {dateStyle:'medium',timeStyle:'short',timeZone:'Australia/Sydney'});
      for (const entry of entries) {
        const row = document.createElement('li');
        const label = document.createElement('strong');
        label.textContent = entry.title || entry.matterId;
        const detail = document.createElement('p');
        detail.textContent = entry.reason;
        const byline = document.createElement('small');
        byline.textContent = entry.actorEmail + ' · ' + format.format(new Date(entry.at)) + ' Sydney time';
        row.append(label, detail, byline);
        if (entry.restored) {
          const restored = document.createElement('p');
          restored.textContent = 'Restored by ' + entry.restored.actorEmail + ' · ' + format.format(new Date(entry.restored.at)) + ' Sydney time';
          row.append(restored);
        }
        if (entry.canRestore) {
          const restore = document.createElement('button');
          restore.type = 'button';
          restore.className = 'btn';
          restore.textContent = 'Restore to open threads';
          restore.setAttribute('aria-label','Restore to open threads: ' + (entry.title || entry.matterId));
          const restoreRequestId = crypto.randomUUID();
          restore.addEventListener('click', async () => {
            if (busy) return;
            busy = close.disabled = restore.disabled = true;
            status.textContent = 'Restoring…';
            try {
              await json(endpoint,{
                method:'POST',headers:{'Content-Type':'application/json'},
                body:JSON.stringify({action:'restore',mailbox:button.dataset.mailbox,
                  matterId:entry.matterId,deletionId:entry.decisionId,requestId:restoreRequestId}),
              });
              status.textContent = 'Restored. Refreshing the edition…';
              window.location.reload();
            } catch (error) {
              status.textContent = error.message || 'The restore could not be confirmed. Retry to check.';
              busy = close.disabled = restore.disabled = false;
            }
          });
          row.append(restore);
        }
        history.append(row);
      }
      status.textContent = entries.length ? '' : 'No manual deletions recorded.';
    } catch (error) {
      if (!currentRequest.signal.aborted) status.textContent = error.message || 'The delete log could not be loaded.';
    }
  });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    const reason = action.value.trim();
    if (!active || busy) return;
    if (!reason) {
      status.textContent = 'Enter the action taken.';
      action.focus();
      return;
    }
    busy = submit.disabled = close.disabled = action.disabled = true;
    status.textContent = 'Saving…';
    const {mailbox, matterId, sourceId} = active.dataset;
    try {
      await json(endpoint, {
        method:'POST', headers:{'Content-Type':'application/json'},
        body:JSON.stringify({mailbox, matterId, sourceId, reason, requestId}),
      });
      status.textContent = 'Saved. Refreshing the edition…';
      window.location.reload();
    } catch (error) {
      status.textContent = error.message || 'The save could not be confirmed. Retry to check.';
      busy = submit.disabled = close.disabled = action.disabled = false;
    }
  });
}
