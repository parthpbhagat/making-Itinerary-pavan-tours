// --- SAVED QUOTATIONS REGISTER ---
let quoteFilterStatus = 'all';

function renderQuotationsPage() {
  const page = $('#quotationsPage');
  const filtered = savedQuotations.filter(q => quoteFilterStatus === 'all' || q.status === quoteFilterStatus);
  page.innerHTML = `
    <div class="workspace-actions">
      <button type="button" class="back-link" id="qBackHome">← All Packages</button>
      <span class="status-note">${filtered.length} saved quotations</span>
      <div class="filter-pills">
        ${['all', 'Inquiry', 'Follow-up', 'Confirmed', 'Cancelled'].map(s => `<button type="button" class="pill-btn ${quoteFilterStatus === s ? 'active' : ''}" data-qstatus="${s}">${s === 'all' ? 'All' : s}</button>`).join('')}
      </div>
    </div>
    <div class="manifest-card" style="overflow-x:auto;">
      <table class="manifest-table">
        <thead>
          <tr><th>Date</th><th>Guest Name</th><th>Package</th><th>Travel Date</th><th>Pax</th><th>Est. Total</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          ${filtered.map(q => `
            <tr>
              <td>${safe(q.savedAt)}</td>
              <td><strong>${safe(q.guestName)}</strong>${q.guestPhone ? `<br><small>${safe(q.guestPhone)}</small>` : ''}</td>
              <td>${safe(q.packageTitle)}</td>
              <td>${safe(formatTravelDate(q.departureDate) || '-')}</td>
              <td>${safe(q.persons)}</td>
              <td><strong>${money(q.totalAmount)}</strong></td>
              <td>
                <select data-change-qstatus="${safe(q.id)}" style="padding:4px 6px;border-radius:4px;border:1px solid var(--line);background:var(--ui-input-bg);color:var(--ink);">
                  ${['Inquiry', 'Follow-up', 'Confirmed', 'Cancelled'].map(st => `<option ${q.status === st ? 'selected' : ''}>${st}</option>`).join('')}
                </select>
              </td>
              <td>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <button type="button" class="button button-quiet button-small" data-open-quote="${safe(q.id)}">Open</button>
                  <button type="button" class="button button-dark button-small" data-rcpt-quote="${safe(q.id)}">Receipt</button>
                  <button type="button" class="tiny-button" data-del-quote="${safe(q.id)}" title="Delete">×</button>
                </div>
              </td>
            </tr>
          `).join('') || '<tr><td colspan="8" style="text-align:center;padding:24px;color:var(--muted);">No saved quotations yet. Open any package and click "📂 Save Quotation".</td></tr>'}
        </tbody>
      </table>
    </div>
  `;

  $('#qBackHome').addEventListener('click', () => { showView('home'); renderHome(); });
  page.querySelectorAll('[data-qstatus]').forEach(b => b.addEventListener('click', () => { quoteFilterStatus = b.dataset.qstatus; renderQuotationsPage(); }));
  page.querySelectorAll('[data-change-qstatus]').forEach(sel => {
    sel.addEventListener('change', () => {
      const item = savedQuotations.find(x => x.id === sel.dataset.changeQstatus);
      if (item) {
        item.status = sel.value;
        localStorage.setItem(keyQuotations, JSON.stringify(savedQuotations));
        apiFetch('/api/quotations', { method: 'POST', body: JSON.stringify(item) });
      }
    });
  });
  page.querySelectorAll('[data-open-quote]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = savedQuotations.find(x => x.id === btn.dataset.openQuote);
      if (!item) return;
      selectedId = item.packageId || item.snapshot.id;
      current = clone(item.snapshot);
      showView('workspace');
      renderEditor();
      renderDocument();
    });
  });
  page.querySelectorAll('[data-rcpt-quote]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = savedQuotations.find(x => x.id === btn.dataset.rcptQuote);
      if (!item) return;
      current = clone(item.snapshot);
      openReceiptView(current);
    });
  });
  page.querySelectorAll('[data-del-quote]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (!confirm('Delete this saved quotation?')) return;
      savedQuotations = savedQuotations.filter(x => x.id !== btn.dataset.delQuote);
      localStorage.setItem(keyQuotations, JSON.stringify(savedQuotations));
      apiFetch(`/api/quotations/${encodeURIComponent(btn.dataset.delQuote)}`, { method: 'DELETE' });
      renderQuotationsPage();
    });
  });
}

