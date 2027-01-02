// --- GOOGLE DRIVE RECORDS (DB REFERENCES + SEARCH & OPEN) ---
let driveFilterQuery = '';
let driveFilterFolder = 'all';

async function renderDriveRecordsPage() {
  const page = $('#driveRecordsPage');
  if (!page) return;

  if (dbAvailable) {
    const params = new URLSearchParams({
      q: driveFilterQuery.trim(),
      folder: driveFilterFolder
    });
    const res = await apiFetch(`/api/drive/files?${params.toString()}`);
    if (res && Array.isArray(res.files) && driveFilterQuery.trim() === '' && driveFilterFolder === 'all') {
      driveFiles = res.files;
      localStorage.setItem(keyDriveFiles, JSON.stringify(driveFiles));
    }
  }

  const q = driveFilterQuery.trim().toLowerCase();
  const filtered = (driveFiles || []).filter(f => {
    if (driveFilterFolder !== 'all' && f.folder !== driveFilterFolder) return false;
    if (!q) return true;
    return [f.file_name, f.guest_name, f.package_title, f.travel_date, f.record_type, f.folder]
      .join(' ')
      .toLowerCase()
      .includes(q);
  });

  const itinCount = (driveFiles || []).filter(f => f.folder === 'Itineraries').length;
  const rcptCount = (driveFiles || []).filter(f => f.folder === 'Receipts').length;
  const paxCount = (driveFiles || []).filter(f => f.folder === 'Passenger Lists').length;

  page.innerHTML = `
    <div class="workspace-actions">
      <button type="button" class="back-link" id="drvBackHome">← All Packages</button>
      <span class="status-note">${filtered.length} of ${(driveFiles || []).length} Drive files indexed in DB</span>
      <button type="button" class="button button-quiet button-small" id="drvConfigBtn">⚙ Drive Setup</button>
      <button type="button" class="button button-primary button-small" id="drvRefreshBtn">↻ Refresh</button>
    </div>

    <div class="stats-row">
      <div class="stat-box"><small>Total Drive Files</small><strong>${(driveFiles || []).length}</strong></div>
      <div class="stat-box"><small>Itineraries</small><strong>${itinCount}</strong></div>
      <div class="stat-box"><small>Receipts</small><strong>${rcptCount}</strong></div>
      <div class="stat-box"><small>Passenger Lists</small><strong>${paxCount}</strong></div>
    </div>

    <div class="catalog-controls">
      <div class="catalog-search-wrap">
        <input type="search" class="catalog-search" id="driveSearchInput" value="${safe(driveFilterQuery)}" placeholder="Search by guest name, file name, tour, or date...">
        <div class="filter-pills" id="driveFolderFilters">
          ${['all', 'Itineraries', 'Receipts', 'Passenger Lists'].map(f => `<button type="button" class="pill-btn ${driveFilterFolder === f ? 'active' : ''}" data-dfolder="${f}">${f === 'all' ? 'All' : f}</button>`).join('')}
        </div>
      </div>
    </div>

    <div class="manifest-card" style="overflow-x:auto;">
      <table class="manifest-table">
        <thead>
          <tr>
            <th>File Name</th>
            <th>Type / Folder</th>
            <th>Guest / Tour</th>
            <th>Travel Date</th>
            <th>Amount</th>
            <th>Saved On</th>
            <th>Open / Actions</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map(f => `
            <tr>
              <td><strong>${safe(f.file_name)}</strong>${f.drive_file_id ? `<br><small style="color:var(--muted)">ID: ${safe(f.drive_file_id.slice(0, 14))}…</small>` : ''}</td>
              <td><span class="status-pill">${safe(f.record_type || f.folder)}</span></td>
              <td><strong>${safe(f.guest_name || '-')}</strong>${f.package_title ? `<br><small style="color:var(--muted)">${safe(f.package_title)}</small>` : ''}</td>
              <td>${safe(f.travel_date || '-')}</td>
              <td>${Number(f.amount) > 0 ? money(f.amount) : '-'}</td>
              <td><small>${safe((f.created_at || '').slice(0, 10))}</small></td>
              <td>
                <div style="display:flex;gap:6px;align-items:center;">
                  <a class="button button-primary button-small" href="${safe(f.drive_url)}" target="_blank" rel="noopener" style="text-decoration:none;">🔗 Open in Drive</a>
                  <button type="button" class="tiny-button" data-del-drv="${safe(f.id)}" title="Remove reference">×</button>
                </div>
              </td>
            </tr>
          `).join('') || '<tr><td colspan="7" style="text-align:center;padding:26px;color:var(--muted);">No Google Drive files indexed yet. Save any Itinerary, Receipt, or Passenger List to Drive using "☁ Save to Drive".</td></tr>'}
        </tbody>
      </table>
    </div>
  `;

  $('#drvBackHome').addEventListener('click', () => { showView('home'); renderHome(); });
  $('#drvConfigBtn').addEventListener('click', openDriveModal);
  $('#drvRefreshBtn').addEventListener('click', () => renderDriveRecordsPage());
  $('#driveSearchInput').addEventListener('input', e => {
    driveFilterQuery = e.target.value;
    renderDriveRecordsPage();
    const inp = $('#driveSearchInput');
    if (inp) { inp.focus(); inp.selectionStart = inp.selectionEnd = inp.value.length; }
  });
  $('#driveFolderFilters').addEventListener('click', e => {
    const btn = e.target.closest('[data-dfolder]');
    if (!btn) return;
    driveFilterFolder = btn.dataset.dfolder;
    renderDriveRecordsPage();
  });
  page.querySelectorAll('[data-del-drv]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm('Remove this Drive file reference from the local database? (The file in Google Drive is not deleted.)')) return;
      const id = btn.dataset.delDrv;
      driveFiles = (driveFiles || []).filter(x => x.id !== id);
      localStorage.setItem(keyDriveFiles, JSON.stringify(driveFiles));
      await apiFetch(`/api/drive/files/${encodeURIComponent(id)}`, { method: 'DELETE' });
      renderDriveRecordsPage();
    });
  });
}
