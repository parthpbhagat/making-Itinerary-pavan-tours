// --- BUS SEAT MAP MODULE (49-SEATER, PER PACKAGE & DATE + PASSENGER SYNC) ---
const keySeatMapMeta = 'pavanToursSeatMapMetaV1';
let seatMapMeta = safeLoad(keySeatMapMeta, { tourName: packages[0]?.title || 'Jaisalmer Desert Delight', travelDate: packages[0]?.departureDate || '' }, false);
let activeSeatMapNo = null;

function currentSeatMapKey(tourName, travelDate) {
  const t = String(tourName ?? seatMapMeta.tourName ?? '').trim() || 'Default Tour';
  const d = String(travelDate ?? seatMapMeta.travelDate ?? '').trim() || 'No Date';
  return `${t}::${d}`;
}

function getActiveSeats() {
  const key = currentSeatMapKey();
  return seatMapsByTour[key] || {};
}

async function persistActiveSeatMap(seatsObj) {
  const key = currentSeatMapKey();
  seatMapsByTour[key] = clone(seatsObj || {});
  localStorage.setItem(keySeatMaps, JSON.stringify(seatMapsByTour));
  localStorage.setItem(keySeatMapMeta, JSON.stringify(seatMapMeta));
  await apiFetch('/api/seatmaps', {
    method: 'PUT',
    body: JSON.stringify({
      mapKey: key,
      tourName: seatMapMeta.tourName || '',
      travelDate: seatMapMeta.travelDate || '',
      seats: seatMapsByTour[key]
    })
  });
}

async function syncSeatToPassengerList(seatNo, booking) {
  const pad = n => String(n).padStart(2, '0');
  const seatLabel = `Seat #${pad(seatNo)}`;
  const tour = (seatMapMeta.tourName || '').trim();
  const dt = (seatMapMeta.travelDate || '').trim();
  const deterministicId = `pax-smap-${currentSeatMapKey(tour, dt).replace(/[^a-z0-9]+/gi, '_').toLowerCase()}-${pad(seatNo)}`;

  if (!booking || !booking.booked) {
    const beforeLen = passengersList.length;
    passengersList = passengersList.filter(p => p.id !== deterministicId);
    if (passengersList.length !== beforeLen) {
      localStorage.setItem(keyPassengers, JSON.stringify(passengersList));
      await apiFetch(`/api/passengers/${encodeURIComponent(deterministicId)}`, { method: 'DELETE' });
    }
    return;
  }

  const existingIdx = passengersList.findIndex(p =>
    p.id === deterministicId ||
    (p.packageTitle === tour && p.travelDate === dt && p.seatNo === seatLabel)
  );
  const basePax = existingIdx >= 0 ? clone(passengersList[existingIdx]) : {
    id: deterministicId,
    createdAt: Date.now(),
    bookingDate: new Date().toISOString().slice(0, 10),
    city: 'AHMEDABAD',
    groupName: '',
    amountBreakdown: '',
    totalAmount: 0,
    advanceAmount: 0,
    age: '',
    gender: 'Male',
    idType: 'Aadhaar Card',
    idNumber: '',
    sharing: '2 Sharing',
    pickupPoint: 'Ahmedabad',
    mealPref: 'Regular / Gujarati',
    emergencyContact: '',
    notes: 'Booked from Bus Seat Map'
  };

  basePax.fullName = booking.name;
  basePax.mobile = booking.phone || '';
  basePax.packageTitle = tour;
  basePax.travelDate = dt;
  basePax.seatNo = seatLabel;

  if (existingIdx >= 0) passengersList[existingIdx] = basePax;
  else passengersList.push(basePax);

  localStorage.setItem(keyPassengers, JSON.stringify(passengersList));
  await apiFetch('/api/passengers', { method: 'POST', body: JSON.stringify(basePax) });
}

function renderSeatMapPage() {
  const page = $('#seatMapPage');
  if (!page) return;
  const pad = n => String(n).padStart(2, '0');
  const activeSeats = getActiveSeats();

  const bookedNums = [];
  const availNums = [];
  for (let i = 1; i <= 49; i++) {
    if (activeSeats[String(i)]?.booked) bookedNums.push(i);
    else availNums.push(i);
  }

  const cellHtml = num => {
    const b = activeSeats[String(num)];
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

  const allPkgTitles = [...new Set([...allPackages().map(p => p.title), seatMapMeta.tourName].filter(Boolean))];
  const pkgOptions = allPkgTitles.map(t => `<option value="${safe(t)}" ${seatMapMeta.tourName === t ? 'selected' : ''}>${safe(t)}</option>`).join('');

  const savedMapKeys = Object.keys(seatMapsByTour).filter(k => Object.keys(seatMapsByTour[k] || {}).length > 0);

  page.innerHTML = `
    <div class="workspace-actions">
      <button type="button" class="back-link" id="smapBackHome">← All Packages</button>
      <span class="status-note" id="smapStatus">Booked: ${bookedNums.length} | Available: ${availNums.length}</span>
      <button type="button" class="button button-whatsapp button-small" id="smapSaveMapBtn">💾 Save Seat Map</button>
      <button type="button" class="button button-quiet button-small" id="smapGoPaxBtn">📋 Passenger List</button>
      <button type="button" class="button button-quiet button-small" id="smapResetBtn">↺ Reset This Map</button>
      <button type="button" class="button button-primary button-small" id="smapPdfBtn">⇩ Download Seat Map PDF</button>
    </div>

    <div class="catalog-controls" style="max-width:820px;margin:0 auto 14px;">
      <div class="catalog-search-wrap">
        <select id="smapTourSelect" style="flex:1;min-width:220px;border:1px solid var(--ui-input-border);background:var(--ui-input-bg);color:var(--ink);border-radius:5px;padding:9px 12px;">
          ${pkgOptions}
        </select>
        <input type="text" id="smapDateInput" value="${safe(seatMapMeta.travelDate || '')}" placeholder="Travel Date (e.g. 20 Feb 2027)" style="border:1px solid var(--ui-input-border);background:var(--ui-input-bg);color:var(--ink);border-radius:5px;padding:9px 12px;min-width:190px;">
        <button type="button" class="button button-dark button-small" id="smapOpenMapBtn">Load / New Map</button>
      </div>
      ${savedMapKeys.length ? `
        <div style="width:100%;display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:4px;">
          <small style="color:var(--muted);font-weight:700;">Saved Maps:</small>
          ${savedMapKeys.map(k => {
            const [t, d] = k.split('::');
            const cnt = Object.values(seatMapsByTour[k] || {}).filter(x => x?.booked).length;
            const active = k === currentSeatMapKey();
            return `<button type="button" class="pill-btn ${active ? 'active' : ''}" data-open-smap="${safe(k)}">${safe(t)} (${safe(d)}) · ${cnt}</button>`;
          }).join('')}
        </div>` : ''}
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
        <div class="field"><label for="smapPaxName">Passenger Name (સીટ અને Passenger List માં આવશે)</label><input id="smapPaxName" placeholder="e.g. ARVINDBHAI GEDIYA"></div>
        <div class="field"><label for="smapPaxPhone">Mobile No. (Passenger List માં આવશે)</label><input id="smapPaxPhone" type="tel" placeholder="e.g. 9825567085"></div>
        <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
          <button type="button" class="button button-quiet button-small" id="smapFreeBtn">Mark Available</button>
          <button type="button" class="button button-primary button-small" id="smapSaveBtn">✓ Book &amp; Sync Seat</button>
        </div>
      </div>
    </div>
  `;

  const switchTourOrDate = (usePkgDefaultDate) => {
    const newTour = $('#smapTourSelect').value;
    if (usePkgDefaultDate) {
      const found = allPackages().find(p => p.title === newTour);
      seatMapMeta.travelDate = found?.departureDate || '';
    } else {
      seatMapMeta.travelDate = ($('#smapDateInput').value || '').trim();
    }
    seatMapMeta.tourName = newTour;
    localStorage.setItem(keySeatMapMeta, JSON.stringify(seatMapMeta));
    renderSeatMapPage();
  };

  $('#smapTourSelect').addEventListener('change', () => switchTourOrDate(true));
  $('#smapOpenMapBtn').addEventListener('click', () => switchTourOrDate(false));
  $('#smapDateInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); switchTourOrDate(false); }
  });
  page.querySelectorAll('[data-open-smap]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [t, d] = btn.dataset.openSmap.split('::');
      seatMapMeta = { tourName: t, travelDate: d === 'No Date' ? '' : d };
      localStorage.setItem(keySeatMapMeta, JSON.stringify(seatMapMeta));
      renderSeatMapPage();
    });
  });

  $('#smapBackHome').addEventListener('click', () => { showView('home'); renderHome(); });
  $('#smapGoPaxBtn').addEventListener('click', () => {
    paxFilterPkg = seatMapMeta.tourName || 'all';
    paxFilterDate = seatMapMeta.travelDate || 'all';
    showView('passengerList');
    renderPassengerListPage();
  });

  $('#smapSaveMapBtn').addEventListener('click', async () => {
    const seats = getActiveSeats();
    await persistActiveSeatMap(seats);
    for (const [seatNum, booking] of Object.entries(seats)) {
      if (booking?.booked) await syncSeatToPassengerList(Number(seatNum), booking);
    }
    $('#smapStatus').textContent = `✓ Saved map & synced ${bookedNums.length} passengers to DB!`;
  });

  $('#smapResetBtn').addEventListener('click', async () => {
    if (!confirm(`Reset all 49 seats for ${seatMapMeta.tourName} (${seatMapMeta.travelDate || 'No Date'})?`)) return;
    const oldSeats = getActiveSeats();
    for (const seatNum of Object.keys(oldSeats)) {
      await syncSeatToPassengerList(Number(seatNum), null);
    }
    await persistActiveSeatMap({});
    renderSeatMapPage();
  });

  $('#smapPdfBtn').addEventListener('click', () => {
    const clean = s => (s || '').trim().replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
    const tName = clean(seatMapMeta.tourName || '49_Seater');
    const dName = clean(seatMapMeta.travelDate || '');
    downloadPdf($('#seatMapPaper'), `Pavan_Tours_${tName}${dName ? '_' + dName : ''}_Seat_Map.pdf`, $('#smapPdfBtn'));
  });

  page.querySelectorAll('[data-smap-seat]').forEach(td => {
    td.addEventListener('click', () => {
      activeSeatMapNo = Number(td.dataset.smapSeat);
      const ex = activeSeats[String(activeSeatMapNo)] || {};
      $('#smapModalTitle').textContent = `Seat #${pad(activeSeatMapNo)} — ${seatMapMeta.tourName}`;
      $('#smapPaxName').value = ex.name || '';
      $('#smapPaxPhone').value = ex.phone || '';
      $('#smapModal').classList.remove('hidden');
      $('#smapPaxName').focus();
    });
  });

  $('#smapCancelBtn').addEventListener('click', () => $('#smapModal').classList.add('hidden'));
  $('#smapSaveBtn').addEventListener('click', async () => {
    const name = $('#smapPaxName').value.trim();
    if (!name) { alert('Please enter Passenger Name.'); return; }
    const phone = $('#smapPaxPhone').value.trim();
    const seats = clone(getActiveSeats());
    seats[String(activeSeatMapNo)] = { booked: true, name, phone };
    await persistActiveSeatMap(seats);
    await syncSeatToPassengerList(activeSeatMapNo, seats[String(activeSeatMapNo)]);
    $('#smapModal').classList.add('hidden');
    renderSeatMapPage();
    $('#smapStatus').textContent = `✓ Seat #${pad(activeSeatMapNo)} booked & added to Passenger List!`;
  });
  $('#smapFreeBtn').addEventListener('click', async () => {
    const seats = clone(getActiveSeats());
    delete seats[String(activeSeatMapNo)];
    await persistActiveSeatMap(seats);
    await syncSeatToPassengerList(activeSeatMapNo, null);
    $('#smapModal').classList.add('hidden');
    renderSeatMapPage();
  });
}
