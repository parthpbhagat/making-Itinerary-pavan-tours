// --- BUS SEAT MAP MODULE (49-SEATER) ---
const keySeatMap = 'pavanToursSeatMapV1';
const keySeatMapMeta = 'pavanToursSeatMapMetaV1';
let seatMapData = safeLoad(keySeatMap, {}, false);
let seatMapMeta = safeLoad(keySeatMapMeta, { tourName: 'Jaisalmer Desert Delight (3N / 4D)', travelDate: '' }, false);
let activeSeatMapNo = null;

function renderSeatMapPage() {
  const page = $('#seatMapPage');
  if (!page) return;
  seatMapData = safeLoad(keySeatMap, {}, false);
  const pad = n => String(n).padStart(2, '0');

  const bookedNums = [];
  const availNums = [];
  for (let i = 1; i <= 49; i++) {
    if (seatMapData[String(i)]?.booked) bookedNums.push(i);
    else availNums.push(i);
  }

  const cellHtml = num => {
    const b = seatMapData[String(num)];
    if (b && b.booked) {
      return `<td data-smap-seat="${num}" style="border-radius:5px;text-align:center;padding:6px 4px;cursor:pointer;background:#fee2e2;border:2px solid #dc2626;color:#7f1d1d;">
        <span style="display:block;font-size:13px;font-weight:700;">${pad(num)}</span>
        <span style="display:block;font-size:9px;font-weight:700;color:#b91c1c;">✓ BOOKED</span>
        <span style="display:block;font-size:10px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${safe(b.name || 'Guest')}</span>
      </td>`;
    }
    return `<td data-smap-seat="${num}" style="border-radius:5px;text-align:center;padding:6px 4px;cursor:pointer;background:#fff;border:1.5px solid #16a34a;color:#14532d;">
      <span style="display:block;font-size:13px;font-weight:700;">${pad(num)}</span>
      <span style="display:block;font-size:9px;font-weight:700;color:#15803d;">AVAILABLE</span>
    </td>`;
  };

  const rowsHtml = [];
  for (let r = 0; r < 11; r++) {
    const base = r * 4;
    rowsHtml.push(`<tr>
      ${cellHtml(base + 1)}
      ${cellHtml(base + 2)}
      <td style="text-align:center;font-size:10px;color:#64748b;font-weight:700;">ROW ${r + 1}</td>
      ${cellHtml(base + 3)}
      ${cellHtml(base + 4)}
    </tr>`);
  }
  rowsHtml.push(`<tr>${cellHtml(45)}${cellHtml(46)}${cellHtml(47)}${cellHtml(48)}${cellHtml(49)}</tr>`);

  const pkgSuggestions = allPackages().map(p => `<option value="${safe(p.title)}">`).join('');

  page.innerHTML = `
    <div class="workspace-actions">
      <button type="button" class="back-link" id="smapBackHome">← All Packages</button>
      <span class="status-note">Booked: ${bookedNums.length} | Available: ${availNums.length} (Click any seat to Book / Edit Name)</span>
      <a class="button button-quiet button-small" href="seat%20map/49%20Seater%20Bus%20Seating%20Chart.html" target="_blank" rel="noopener" style="text-decoration:none;">↗ Open Standalone Chart</a>
      <button type="button" class="button button-quiet button-small" id="smapResetBtn">↺ Reset All</button>
      <button type="button" class="button button-primary button-small" id="smapPdfBtn">⇩ Download Seat Map PDF</button>
    </div>

    <div class="catalog-controls" style="max-width:820px;margin:0 auto 14px;">
      <div class="catalog-search-wrap">
        <input type="text" class="catalog-search" id="smapTourInput" list="smapTourList" value="${safe(seatMapMeta.tourName || '')}" placeholder="Enter Tour Name for Seat Map Heading (e.g. Jaisalmer / Nepal / Puri)">
        <datalist id="smapTourList">${pkgSuggestions}</datalist>
        <input type="text" id="smapDateInput" value="${safe(seatMapMeta.travelDate || '')}" placeholder="Travel Date (e.g. 20 Feb 2027)" style="border:1px solid var(--ui-input-border);background:var(--ui-input-bg);color:var(--ink);border-radius:5px;padding:9px 12px;min-width:190px;">
      </div>
    </div>

    <div class="paper" id="seatMapPaper" style="max-width:820px;margin:0 auto;">
      <header class="print-head">
        <div class="print-head-left">
          <img src="${LOGO_URL}" alt="Pavan Tours & Travels" onerror="this.hidden=true">
          <div class="print-brand">
            <h2>PAVAN TOURS & TRAVELS</h2>
            <p>49-Seater Bus Seating Chart (સીટ મેપ)</p>
            <p class="tagline">Dream It, Plan It, Live It</p>
          </div>
        </div>
        <div class="print-head-right">
          <strong>Booked: ${bookedNums.length} | Available: ${availNums.length}</strong>
          <span>2×2 Push-Back Coach (Total 49 Seats)</span>
        </div>
      </header>

      <div style="background:#fbf5e9;border-left:4px solid #e77b34;padding:10px 14px;margin-bottom:14px;border-radius:0 4px 4px 0;">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:#e77b34;">Tour / Bus Route</div>
        <div id="smapHeadingTour" style="font:700 18px/1.25 var(--serif);color:#102b40;">${safe(seatMapMeta.tourName || 'Tour Seat Map')}${seatMapMeta.travelDate ? ` · <span style="font-size:14px;color:#e77b34;">${safe(seatMapMeta.travelDate)}</span>` : ''}</div>
      </div>

      <div style="border:2px solid #334155;border-radius:14px 14px 8px 8px;padding:12px;background:#f8fafc;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1.5px dashed #94a3b8;padding-bottom:8px;margin-bottom:10px;font-size:11px;font-weight:700;color:#334155;">
          <span style="border:1px solid #64748b;background:#e2e8f0;padding:3px 10px;border-radius:4px;">ENTRY DOOR</span>
          <span>↑ FRONT ↑</span>
          <span style="border:1px solid #64748b;background:#e2e8f0;padding:3px 10px;border-radius:4px;">DRIVER</span>
        </div>
        <table style="width:100%;border-collapse:separate;border-spacing:6px 5px;table-layout:fixed;">
          <thead>
            <tr style="font-size:11px;color:#64748b;">
              <th>Window (L)</th><th>Aisle (L)</th><th style="width:14%;">Aisle</th><th>Aisle (R)</th><th>Window (R)</th>
            </tr>
          </thead>
          <tbody>${rowsHtml.join('')}</tbody>
        </table>
      </div>
    </div>

    <div class="modal-backdrop hidden" id="smapModal">
      <div class="modal-card" style="max-width:400px;">
        <div class="modal-head">
          <h3 id="smapModalTitle">Seat Booking</h3>
          <button type="button" class="tiny-button" id="smapCancelBtn">×</button>
        </div>
        <div class="field"><label for="smapPaxName">Passenger Name (સીટ પર દેખાશે)</label><input id="smapPaxName" placeholder="e.g. ARVINDBHAI GEDIYA"></div>
        <div class="field"><label for="smapPaxPhone">Mobile No. (Optional)</label><input id="smapPaxPhone" type="tel" placeholder="e.g. 9825567085"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
          <button type="button" class="button button-quiet button-small" id="smapFreeBtn">Mark Available</button>
          <button type="button" class="button button-primary button-small" id="smapSaveBtn">✓ Book Seat</button>
        </div>
      </div>
    </div>
  `;

  const updateSeatMapHeading = () => {
    seatMapMeta.tourName = ($('#smapTourInput')?.value || '').trim();
    seatMapMeta.travelDate = ($('#smapDateInput')?.value || '').trim();
    localStorage.setItem(keySeatMapMeta, JSON.stringify(seatMapMeta));
    const el = $('#smapHeadingTour');
    if (el) {
      el.innerHTML = `${safe(seatMapMeta.tourName || 'Tour Seat Map')}${seatMapMeta.travelDate ? ` · <span style="font-size:14px;color:#e77b34;">${safe(seatMapMeta.travelDate)}</span>` : ''}`;
    }
  };
  $('#smapTourInput')?.addEventListener('input', updateSeatMapHeading);
  $('#smapDateInput')?.addEventListener('input', updateSeatMapHeading);

  $('#smapBackHome').addEventListener('click', () => { showView('home'); renderHome(); });
  $('#smapResetBtn').addEventListener('click', () => {
    if (!confirm('Reset all 49 seats to Available?')) return;
    seatMapData = {};
    localStorage.setItem(keySeatMap, JSON.stringify(seatMapData));
    renderSeatMapPage();
  });
  $('#smapPdfBtn').addEventListener('click', () => {
    const clean = s => (s || '').trim().replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
    const tName = clean(seatMapMeta.tourName || '49_Seater');
    downloadPdf($('#seatMapPaper'), `Pavan_Tours_${tName}_Seat_Map.pdf`, $('#smapPdfBtn'));
  });

  page.querySelectorAll('[data-smap-seat]').forEach(td => {
    td.addEventListener('click', () => {
      activeSeatMapNo = Number(td.dataset.smapSeat);
      const ex = seatMapData[String(activeSeatMapNo)] || {};
      $('#smapModalTitle').textContent = `Seat #${pad(activeSeatMapNo)} — Booking`;
      $('#smapPaxName').value = ex.name || '';
      $('#smapPaxPhone').value = ex.phone || '';
      $('#smapModal').classList.remove('hidden');
      $('#smapPaxName').focus();
    });
  });

  $('#smapCancelBtn').addEventListener('click', () => $('#smapModal').classList.add('hidden'));
  $('#smapSaveBtn').addEventListener('click', () => {
    const name = $('#smapPaxName').value.trim();
    if (!name) { alert('Please enter Passenger Name.'); return; }
    seatMapData[String(activeSeatMapNo)] = { booked: true, name, phone: $('#smapPaxPhone').value.trim() };
    localStorage.setItem(keySeatMap, JSON.stringify(seatMapData));
    $('#smapModal').classList.add('hidden');
    renderSeatMapPage();
  });
  $('#smapFreeBtn').addEventListener('click', () => {
    delete seatMapData[String(activeSeatMapNo)];
    localStorage.setItem(keySeatMap, JSON.stringify(seatMapData));
    $('#smapModal').classList.add('hidden');
    renderSeatMapPage();
  });
}
