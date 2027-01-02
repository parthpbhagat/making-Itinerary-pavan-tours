// --- PASSENGER LIST & EXCEL / MANIFEST MODULE ---
let paxFilterQuery = '';
let paxFilterPkg = 'all';
let paxFilterDate = 'all';
let excelBannerTitle = 'PURI GROUP TOUR 20 FEB';

async function buildPassengerExcelFile(rows, title) {
  const banner = (title || 'PAVAN TOURS GROUP TOUR').toUpperCase();
  // Group consecutive or matching groupName rows together so Amount/Advance/Pending merge like the screenshot
  const grouped = [];
  const seenGroups = new Map();
  rows.forEach(p => {
    const gKey = (p.groupName || '').trim();
    if (gKey && seenGroups.has(gKey)) {
      seenGroups.get(gKey).push(p);
    } else {
      const arr = [p];
      if (gKey) seenGroups.set(gKey, arr);
      grouped.push(arr);
    }
  });

  if (window.ExcelJS) {
    const wb = new window.ExcelJS.Workbook();
    const ws = wb.addWorksheet('Passenger List');
    ws.columns = [
      { width: 8 },
      { width: 32 },
      { width: 16 },
      { width: 15 },
      { width: 36 },
      { width: 14 },
      { width: 18 }
    ];

    const thinBorder = {
      top: { style: 'thin', color: { argb: 'FF000000' } },
      left: { style: 'thin', color: { argb: 'FF000000' } },
      bottom: { style: 'thin', color: { argb: 'FF000000' } },
      right: { style: 'thin', color: { argb: 'FF000000' } }
    };

    // Row 1: Yellow banner with Red bold centered text
    ws.mergeCells('A1:G1');
    const bannerCell = ws.getCell('A1');
    bannerCell.value = banner;
    bannerCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF00' } };
    bannerCell.font = { name: 'Calibri', size: 16, bold: true, color: { argb: 'FFFF0000' } };
    bannerCell.alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(1).height = 28;
    for (let c = 1; c <= 7; c++) ws.getRow(1).getCell(c).border = thinBorder;

    // Row 2: Red bold column headers
    const headers = ['SR NO', 'NAME', 'MOBILE NO', 'CITY', 'AMOUNT', 'ADVANCE', 'PENDING AMOUNT'];
    const headerRow = ws.addRow(headers);
    headerRow.height = 22;
    headerRow.eachCell(cell => {
      cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFF0000' } };
      cell.alignment = { horizontal: 'center', vertical: 'middle' };
      cell.border = thinBorder;
    });

    let sr = 1;
    grouped.forEach((grp, gIdx) => {
      const startRow = ws.lastRow.number + 1;
      const first = grp[0];
      const totalAmt = Number(first.totalAmount) || 0;
      const advAmt = Number(first.advanceAmount) || 0;
      const pendingAmt = Math.max(0, totalAmt - advAmt);
      const amtText = first.amountBreakdown ? first.amountBreakdown : (totalAmt ? `${totalAmt}/-` : '');
      const advText = advAmt ? `${advAmt}/-` : '';
      const pendText = (totalAmt || advAmt) ? `${pendingAmt}/-` : '';

      grp.forEach((p, idx) => {
        const r = ws.addRow([
          sr++,
          (p.fullName || '').toUpperCase(),
          p.mobile || '',
          (p.city || '').toUpperCase(),
          idx === 0 ? amtText : '',
          idx === 0 ? advText : '',
          idx === 0 ? pendText : ''
        ]);
        r.height = 20;
        r.eachCell((cell, col) => {
          cell.font = { name: 'Calibri', size: 11 };
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
          cell.border = thinBorder;
          if (col === 5 || col === 6 || col === 7) cell.font = { name: 'Calibri', size: 11, bold: false };
        });
      });

      const endRow = ws.lastRow.number;
      if (endRow > startRow) {
        ws.mergeCells(startRow, 5, endRow, 5);
        ws.mergeCells(startRow, 6, endRow, 6);
        ws.mergeCells(startRow, 7, endRow, 7);
      }

      if (gIdx < grouped.length - 1) {
        const sep = ws.addRow(['', '', '', '', '', '', '']);
        sep.height = 14;
        sep.eachCell(c => { c.border = thinBorder; });
      }
    });

    const buffer = await wb.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const cleanTitle = banner.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
    return {
      blob,
      filename: `Pavan_Tours_${cleanTitle || 'Passenger_List'}.xlsx`,
      mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    };
  }

  // Fallback .xls if offline
  const htmlTable = `<table><tr><th colspan="7" style="background:#ffff00;color:#ff0000;font-size:16pt;">${safe(banner)}</th></tr><tr><th>SR NO</th><th>NAME</th><th>MOBILE NO</th><th>CITY</th><th>AMOUNT</th><th>ADVANCE</th><th>PENDING AMOUNT</th></tr>${rows.map((p, i) => `<tr><td>${i + 1}</td><td>${safe(p.fullName)}</td><td>${safe(p.mobile)}</td><td>${safe(p.city)}</td><td>${safe(p.amountBreakdown || p.totalAmount)}</td><td>${safe(p.advanceAmount)}</td><td>${Math.max(0, (Number(p.totalAmount) || 0) - (Number(p.advanceAmount) || 0))}</td></tr>`).join('')}</table>`;
  return {
    blob: new Blob([htmlTable], { type: 'application/vnd.ms-excel' }),
    filename: `Pavan_Tours_Passenger_List.xls`,
    mimeType: 'application/vnd.ms-excel'
  };
}

async function exportPassengerExcel(rows, title) {
  const res = await buildPassengerExcelFile(rows, title);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(res.blob);
  a.download = res.filename;
  a.click();
}

function renderPassengerListPage() {
  const page = $('#passengerListPage');
  const uniquePkgs = [...new Set([...allPackages().map(p => p.title), ...passengersList.map(p => p.packageTitle)].filter(Boolean))];
  const pkgScoped = paxFilterPkg === 'all' ? passengersList : passengersList.filter(p => p.packageTitle === paxFilterPkg);
  const pkgDatesFromCatalog = allPackages()
    .filter(p => paxFilterPkg === 'all' || p.title === paxFilterPkg)
    .map(p => p.departureDate)
    .filter(Boolean);
  const uniqueDates = [...new Set([...pkgScoped.map(p => p.travelDate), ...pkgDatesFromCatalog].filter(Boolean))];
  if (paxFilterDate !== 'all' && !uniqueDates.includes(paxFilterDate)) paxFilterDate = 'all';
  const q = paxFilterQuery.trim().toLowerCase();
  const filtered = passengersList.filter(p => {
    if (paxFilterPkg !== 'all' && p.packageTitle !== paxFilterPkg) return false;
    if (paxFilterDate !== 'all' && p.travelDate !== paxFilterDate) return false;
    if (!q) return true;
    return [p.fullName, p.mobile, p.city, p.groupName, p.idNumber, p.seatNo, p.packageTitle, p.travelDate].join(' ').toLowerCase().includes(q);
  }).sort((a, b) => paxTimestamp(a) - paxTimestamp(b));
  const childCount = filtered.filter(p => Number(p.age) > 0 && Number(p.age) <= 12).length;

  page.innerHTML = `
    <div class="workspace-actions">
      <button type="button" class="back-link" id="plistBackHome">← All Packages</button>
      <span class="status-note">${filtered.length} of ${passengersList.length} passengers shown (First-Come Order)</span>
      <button type="button" class="button button-quiet button-small" id="plistAddPax">＋ Add Passenger</button>
      <button type="button" class="button button-whatsapp button-small" id="plistExcelBtn">📊 Download Filtered Excel (.xlsx)</button>
      <button type="button" class="button button-quiet button-small" id="plistDriveBtn">☁ Save Excel to Drive</button>
      <button type="button" class="button button-dark button-small" id="plistCsvBtn">⬇ Export CSV</button>
      <button type="button" class="button button-primary button-small" id="plistPdfBtn">⇩ Download Manifest PDF</button>
    </div>

    <div class="stats-row">
      <div class="stat-box"><small>Filtered Passengers</small><strong>${filtered.length}</strong></div>
      <div class="stat-box"><small>Adults (13+)</small><strong>${filtered.length - childCount}</strong></div>
      <div class="stat-box"><small>Children (≤12)</small><strong>${childCount}</strong></div>
      <div class="stat-box"><small>Tours Listed</small><strong>${uniquePkgs.length}</strong></div>
    </div>

    <div class="catalog-controls">
      <div class="catalog-search-wrap">
        <input type="search" class="catalog-search" id="paxSearchInput" value="${safe(paxFilterQuery)}" placeholder="Search by name, mobile, city, group, or seat...">
        <select id="paxPkgFilter" style="border:1px solid var(--ui-input-border);background:var(--ui-input-bg);color:var(--ink);border-radius:5px;padding:9px 12px;">
          <option value="all">All Tour Packages</option>
          ${uniquePkgs.map(t => `<option value="${safe(t)}" ${paxFilterPkg === t ? 'selected' : ''}>${safe(t)}</option>`).join('')}
        </select>
        <select id="paxDateFilter" style="border:1px solid var(--ui-input-border);background:var(--ui-input-bg);color:var(--ink);border-radius:5px;padding:9px 12px;">
          <option value="all">All Travel Dates</option>
          ${uniqueDates.map(d => `<option value="${safe(d)}" ${paxFilterDate === d ? 'selected' : ''}>${safe(d)}</option>`).join('')}
        </select>
        <input type="text" id="excelBannerInput" value="${safe(excelBannerTitle)}" placeholder="Excel Banner Title (e.g. PURI GROUP TOUR 20 FEB)" style="border:1px solid var(--ui-input-border);background:var(--ui-input-bg);color:var(--ink);border-radius:5px;padding:9px 12px;min-width:230px;">
      </div>
    </div>

    <div class="manifest-card" style="overflow-x:auto;">
      <table class="manifest-table">
        <thead>
          <tr>
            <th>SR NO</th>
            <th>NAME</th>
            <th>BOOKED ON</th>
            <th>MOBILE NO</th>
            <th>CITY</th>
            <th>PACKAGE & TRAVEL DATE</th>
            <th>AMOUNT</th>
            <th>ADVANCE</th>
            <th>PENDING AMOUNT</th>
            <th>ACTIONS</th>
          </tr>
        </thead>
        <tbody>
          ${filtered.map((p, i) => {
    const tot = Number(p.totalAmount) || 0;
    const adv = Number(p.advanceAmount) || 0;
    const pend = Math.max(0, tot - adv);
    return `
            <tr>
              <td>${i + 1}</td>
              <td><strong>${safe(p.fullName)}</strong>${p.groupName ? `<br><small style="color:var(--orange)">${safe(p.groupName)}</small>` : ''}${p.age ? `<br><small style="color:var(--muted)">${safe(p.age)}/${safe((p.gender || '')[0] || '')} · ${safe(p.sharing || '')}</small>` : ''}</td>
              <td><small>${safe(p.bookingDate ? formatTravelDate(p.bookingDate) : '-')}</small></td>
              <td>${safe(p.mobile || '-')}</td>
              <td>${safe(p.city || '-')}</td>
              <td>${safe(p.packageTitle || '-')}<br><small style="color:var(--muted)">📅 ${safe(p.travelDate || '-')}</small></td>
              <td>${safe(p.amountBreakdown || (tot ? `${tot}/-` : '-'))}</td>
              <td>${adv ? `${adv}/-` : '-'}</td>
              <td><strong>${(tot || adv) ? `${pend}/-` : '-'}</strong></td>
              <td>
                <div style="display:flex;gap:6px;">
                  <button type="button" class="button button-quiet button-small" data-edit-pax="${safe(p.id)}">Edit</button>
                  <button type="button" class="tiny-button" data-del-pax="${safe(p.id)}" title="Delete">×</button>
                </div>
              </td>
            </tr>`;
  }).join('') || '<tr><td colspan="10" style="text-align:center;padding:24px;color:var(--muted);">No passengers found for this Package & Date filter. Click "+ Add Passenger" to record traveller details.</td></tr>'}
        </tbody>
      </table>
    </div>
  `;

  $('#plistBackHome').addEventListener('click', () => { showView('home'); renderHome(); });
  $('#plistAddPax').addEventListener('click', () => { editingPassengerId = null; showView('passengerDetail'); renderPassengerDetailPage(); });
  $('#paxSearchInput').addEventListener('input', e => {
    paxFilterQuery = e.target.value;
    renderPassengerListPage();
    const inp = $('#paxSearchInput');
    if (inp) { inp.focus(); inp.selectionStart = inp.selectionEnd = inp.value.length; }
  });
  $('#paxPkgFilter').addEventListener('change', e => {
    paxFilterPkg = e.target.value;
    paxFilterDate = 'all';
    if (paxFilterPkg !== 'all') excelBannerTitle = paxFilterPkg.toUpperCase();
    renderPassengerListPage();
  });
  $('#paxDateFilter').addEventListener('change', e => {
    paxFilterDate = e.target.value;
    if (paxFilterPkg !== 'all') {
      excelBannerTitle = `${paxFilterPkg}${paxFilterDate !== 'all' ? ' - ' + paxFilterDate : ''}`.toUpperCase();
    } else if (paxFilterDate !== 'all') {
      excelBannerTitle = `TOUR GROUP - ${paxFilterDate}`.toUpperCase();
    }
    renderPassengerListPage();
  });
  $('#excelBannerInput').addEventListener('input', e => { excelBannerTitle = e.target.value; });
  $('#plistExcelBtn').addEventListener('click', () => exportPassengerExcel(filtered, excelBannerTitle));
  $('#plistDriveBtn')?.addEventListener('click', async () => {
    const res = await buildPassengerExcelFile(filtered, excelBannerTitle);
    const rec = await uploadToGoogleDrive('Passenger Lists', res.filename, res.blob, res.mimeType, $('#plistDriveBtn'), {
      recordType: 'Passenger List',
      guestName: excelBannerTitle || 'Group Tour',
      packageTitle: paxFilterPkg === 'all' ? (excelBannerTitle || 'All Tours') : paxFilterPkg,
      travelDate: paxFilterDate === 'all' ? '' : paxFilterDate,
      amount: 0
    });
    if (rec) alert(`Uploaded "${res.filename}" to Google Drive & saved reference in Database!`);
  });
  page.querySelectorAll('[data-edit-pax]').forEach(btn => {
    btn.addEventListener('click', () => { showView('passengerDetail'); renderPassengerDetailPage(btn.dataset.editPax); });
  });
  page.querySelectorAll('[data-del-pax]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm('Remove this passenger from the list?')) return;
      passengersList = passengersList.filter(p => p.id !== btn.dataset.delPax);
      localStorage.setItem(keyPassengers, JSON.stringify(passengersList));
      await apiFetch(`/api/passengers/${encodeURIComponent(btn.dataset.delPax)}`, { method: 'DELETE' });
      renderPassengerListPage();
    });
  });
  $('#plistCsvBtn').addEventListener('click', () => {
    const headers = ['Sr', 'Full Name', 'Age', 'Gender', 'Mobile', 'ID Type', 'ID Number', 'Package', 'Travel Date', 'Sharing', 'Seat', 'Pickup', 'Meal', 'Notes'];
    const csvRows = [headers.join(',')].concat(filtered.map((p, i) => [
      i + 1, p.fullName, p.age, p.gender, p.mobile, p.idType, p.idNumber, p.packageTitle, p.travelDate, p.sharing, p.seatNo, p.pickupPoint, p.mealPref, p.notes
    ].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')));
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Pavan_Tours_Passenger_List.csv`;
    a.click();
  });
  $('#plistPdfBtn').addEventListener('click', async () => {
    const temp = document.createElement('article');
    temp.className = 'paper';
    temp.style.cssText = 'position:fixed;left:-99999px;top:0;width:794px;';
    temp.innerHTML = `
      <header class="print-head">
        <div class="print-head-left">
          <img src="${LOGO_URL}" alt="Pavan Tours">
          <div class="print-brand">
            <h2>PAVAN TOURS & TRAVELS</h2>
            <p>Ahmedabad · Gujarat · India</p>
            <p class="tagline">Dream It, Plan It, Live It</p>
          </div>
        </div>
        <div class="print-head-right">
          <strong>PASSENGER MANIFEST LIST</strong>
          <span>Tour: ${safe(paxFilterPkg === 'all' ? 'All Tours' : paxFilterPkg)}</span><br>
          <span>Total Passengers: ${filtered.length}</span>
        </div>
      </header>
      <section class="doc-section">
        <table class="overview-table">
          <thead><tr><th>#</th><th>Name</th><th>Age/Sex</th><th>Mobile</th><th>ID Proof</th><th>Sharing / Seat</th><th>Meal / Pickup</th></tr></thead>
          <tbody>
            ${filtered.map((p, i) => `<tr><td>${i + 1}</td><td><strong>${safe(p.fullName)}</strong></td><td>${safe(p.age || '-')}/${safe((p.gender || '-')[0])}</td><td>${safe(p.mobile || '-')}</td><td>${safe(p.idType)}: ${safe(p.idNumber || '-')}</td><td>${safe(p.sharing)} ${p.seatNo ? `(${safe(p.seatNo)})` : ''}</td><td>${safe(p.mealPref)} · ${safe(p.pickupPoint)}</td></tr>`).join('')}
          </tbody>
        </table>
      </section>
      <footer class="doc-footer">
        <strong>PAVAN TOURS & TRAVELS</strong> · 205, Sunrise Mall, Mansi Circle, Ahmedabad 380015 · 9909900089 / 9913190089
      </footer>
    `;
    document.body.appendChild(temp);
    await downloadPdf(temp, `Pavan_Tours_Passenger_Manifest.pdf`, $('#plistPdfBtn'));
    temp.remove();
  });
}

