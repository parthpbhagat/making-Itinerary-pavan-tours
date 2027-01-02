// --- PASSENGER DETAIL MODULE ---
function emptyPassenger() {
  return {
    id: 'pax-' + Date.now(),
    createdAt: Date.now(),
    bookingDate: new Date().toISOString().slice(0, 10),
    fullName: '',
    mobile: '',
    city: 'AHMEDABAD',
    groupName: '',
    amountBreakdown: '',
    totalAmount: 0,
    advanceAmount: 0,
    age: '',
    gender: 'Male',
    idType: 'Aadhaar Card',
    idNumber: '',
    packageTitle: current?.title || packages[0]?.title || '',
    travelDate: current?.departureDate || '',
    sharing: '2 Sharing',
    seatNo: '',
    pickupPoint: 'Ahmedabad',
    mealPref: 'Regular / Gujarati',
    emergencyContact: '',
    notes: ''
  };
}

function paxTimestamp(p) {
  if (p.bookingDate) {
    const t = Date.parse(p.bookingDate);
    if (!Number.isNaN(t)) {
      const sub = Number(p.createdAt) || Number(String(p.id || '').replace(/\D/g, '')) || 0;
      return t * 1e6 + (sub % 1e6);
    }
  }
  return Number(p.createdAt) || Number(String(p.id || '').replace(/\D/g, '')) || 0;
}

function countPassengersFor(pkgTitle, travelDate) {
  const pkg = (pkgTitle || '').trim();
  const dt = (travelDate || '').trim();
  return passengersList.filter(x => (!pkg || x.packageTitle === pkg) && (!dt || x.travelDate === dt)).length;
}

function renderPassengerDetailPage(paxId) {
  if (paxId) editingPassengerId = paxId;
  const existing = editingPassengerId ? passengersList.find(p => p.id === editingPassengerId) : null;
  const p = existing ? clone(existing) : emptyPassenger();
  const allPkgTitles = [...new Set([...allPackages().map(pkg => pkg.title), p.packageTitle].filter(Boolean))];
  const pkgOptions = allPkgTitles.map(t => `<option value="${safe(t)}" ${p.packageTitle === t ? 'selected' : ''}>${safe(t)}</option>`).join('');
  const page = $('#passengerDetailPage');
  const initialCount = countPassengersFor(p.packageTitle, p.travelDate);

  page.innerHTML = `
    <div class="workspace-actions">
      <button type="button" class="back-link" id="paxBackHome">← All Packages</button>
      <span class="status-note" id="paxSaveStatus">${existing ? 'Editing saved passenger' : 'New passenger entry'}</span>
      <button type="button" class="button button-quiet button-small" id="paxNewEntry">＋ Clear / New</button>
      <button type="button" class="button button-dark button-small" id="goToPaxList">📋 View Passenger List (${passengersList.length})</button>
      <button type="button" class="button button-primary button-small" id="savePaxBtn">💾 Save Passenger</button>
    </div>
    <div class="manifest-card" style="max-width:920px;margin:0 auto;">
      <div class="editor-head" style="flex-wrap:wrap;gap:10px;">
        <h2>${existing ? 'Edit Passenger Detail' : 'Add Passenger Detail'}</h2>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="status-pill" id="paxPkgDateBadge">👥 ${initialCount} Passengers in this Package & Date</span>
          <button type="button" class="button button-whatsapp button-small" id="paxFilterViewBtn">📊 View & Excel for This Date</button>
        </div>
      </div>
      <div class="form-grid">
        <div class="field span-2"><label for="p-fullName">Passenger Full Name (Excel: NAME)</label><input id="p-fullName" data-pax="fullName" value="${safe(p.fullName)}" placeholder="e.g. JAGRUTI BEN SHAH"></div>
        <div class="field"><label for="p-mobile">Mobile No. (Excel: MOBILE NO)</label><input id="p-mobile" type="tel" data-pax="mobile" value="${safe(p.mobile)}" placeholder="e.g. 9825567085"></div>
        <div class="field"><label for="p-city">City (Excel: CITY)</label><input id="p-city" data-pax="city" value="${safe(p.city || 'AHMEDABAD')}" placeholder="e.g. AHMEDABAD / RAJKOT"></div>
        <div class="field"><label for="p-packageTitle">Tour Package</label><select id="p-packageTitle" data-pax="packageTitle">${pkgOptions}</select></div>
        <div class="field"><label for="p-travelDate">Tour / Travel Date</label><input id="p-travelDate" data-pax="travelDate" value="${safe(p.travelDate)}" placeholder="e.g. 20 Feb 2027"></div>
        <div class="field"><label for="p-bookingDate">Booking / Arrival Date (First-Come Order)</label><input id="p-bookingDate" type="date" data-pax="bookingDate" value="${safe(p.bookingDate || new Date().toISOString().slice(0, 10))}"></div>
        <div class="field"><label for="p-groupName">Booking Group / Family Name (for merged Excel totals)</label><input id="p-groupName" data-pax="groupName" value="${safe(p.groupName || '')}" placeholder="e.g. Group 1 - Shah Family"></div>
        <div class="field"><label for="p-amountBreakdown">Amount Breakdown Note (Excel: AMOUNT)</label><input id="p-amountBreakdown" data-pax="amountBreakdown" value="${safe(p.amountBreakdown || '')}" placeholder="e.g. 17000/- * 2 = 34000/-"></div>
        <div class="field"><label for="p-totalAmount">Total Amount (₹)</label><input id="p-totalAmount" type="number" min="0" data-pax="totalAmount" value="${safe(p.totalAmount || 0)}"></div>
        <div class="field"><label for="p-advanceAmount">Advance Amount (₹) (Excel: ADVANCE)</label><input id="p-advanceAmount" type="number" min="0" data-pax="advanceAmount" value="${safe(p.advanceAmount || 0)}"></div>
        <div class="field"><label for="p-age">Age</label><input id="p-age" type="number" min="0" max="120" data-pax="age" value="${safe(p.age)}" placeholder="e.g. 38"></div>
        <div class="field"><label for="p-gender">Gender</label>
          <select id="p-gender" data-pax="gender">
            ${['Male', 'Female', 'Other'].map(g => `<option ${p.gender === g ? 'selected' : ''}>${g}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label for="p-idType">ID Proof Type</label>
          <select id="p-idType" data-pax="idType">
            ${['Aadhaar Card', 'Passport', 'Voter ID', 'Driving License', 'PAN Card'].map(t => `<option ${p.idType === t ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label for="p-idNumber">ID Proof Number</label><input id="p-idNumber" data-pax="idNumber" value="${safe(p.idNumber)}" placeholder="e.g. XXXX-XXXX-1234"></div>
        <div class="field"><label for="p-sharing">Room / Sharing Type</label>
          <select id="p-sharing" data-pax="sharing">
            ${['2 Sharing', '3 Sharing', '4 Sharing', 'Couple Room', 'Child (5-9 Yrs)', 'Extra Mattress'].map(s => `<option ${p.sharing === s ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label for="p-seatNo">Seat / Coach / Room No.</label><input id="p-seatNo" data-pax="seatNo" value="${safe(p.seatNo)}" placeholder="e.g. Seat 4 / Room 102"></div>
        <div class="field"><label for="p-pickupPoint">Pickup Point</label><input id="p-pickupPoint" data-pax="pickupPoint" value="${safe(p.pickupPoint)}"></div>
        <div class="field"><label for="p-mealPref">Meal Preference</label>
          <select id="p-mealPref" data-pax="mealPref">
            ${['Regular / Gujarati', 'Jain Food', 'Swaminarayan Food', 'Kids Meal'].map(m => `<option ${p.mealPref === m ? 'selected' : ''}>${m}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label for="p-emergencyContact">Emergency Contact</label><input id="p-emergencyContact" type="tel" data-pax="emergencyContact" value="${safe(p.emergencyContact)}" placeholder="Family / Alternate number"></div>
        <div class="field span-2"><label for="p-notes">Medical / Special Notes</label><textarea id="p-notes" data-pax="notes" placeholder="Any allergies, wheelchair, or special request">${safe(p.notes)}</textarea></div>
      </div>
    </div>
  `;

  const updateCountBadge = () => {
    const pkgVal = $('#p-packageTitle')?.value || '';
    const dtVal = $('#p-travelDate')?.value || '';
    const cnt = countPassengersFor(pkgVal, dtVal);
    const badge = $('#paxPkgDateBadge');
    if (badge) badge.textContent = `👥 ${cnt} Passengers in this Package & Date`;
  };
  $('#p-packageTitle')?.addEventListener('change', () => {
    const chosen = allPackages().find(pkg => pkg.title === $('#p-packageTitle').value);
    const dtInput = $('#p-travelDate');
    if (chosen && dtInput && !dtInput.value.trim()) {
      dtInput.value = chosen.departureDate || '';
    }
    updateCountBadge();
  });
  $('#p-travelDate')?.addEventListener('input', updateCountBadge);
  $('#paxFilterViewBtn')?.addEventListener('click', () => {
    paxFilterPkg = $('#p-packageTitle')?.value.trim() || 'all';
    paxFilterDate = $('#p-travelDate')?.value.trim() || 'all';
    if (paxFilterPkg !== 'all') {
      excelBannerTitle = `${paxFilterPkg}${paxFilterDate !== 'all' ? ' - ' + paxFilterDate : ''}`.toUpperCase();
    }
    showView('passengerList');
    renderPassengerListPage();
  });

  $('#paxBackHome').addEventListener('click', () => { showView('home'); renderHome(); });
  $('#paxNewEntry').addEventListener('click', () => { editingPassengerId = null; renderPassengerDetailPage(); });
  $('#goToPaxList').addEventListener('click', () => { showView('passengerList'); renderPassengerListPage(); });
  $('#savePaxBtn').addEventListener('click', () => {
    page.querySelectorAll('[data-pax]').forEach(el => {
      p[el.dataset.pax] = el.type === 'number' ? Number(el.value) : el.value.trim();
    });
    if (!p.fullName) { alert('Please enter Passenger Full Name.'); return; }
    if (!p.createdAt) p.createdAt = Date.now();
    const idx = passengersList.findIndex(x => x.id === p.id);
    if (idx >= 0) passengersList[idx] = p;
    else passengersList.push(p);
    localStorage.setItem(keyPassengers, JSON.stringify(passengersList));
    apiFetch('/api/passengers', { method: 'POST', body: JSON.stringify(p) });
    editingPassengerId = p.id;
    $('#paxSaveStatus').textContent = `Saved ${p.fullName}`;
    $('#goToPaxList').textContent = `📋 View Passenger List (${passengersList.length})`;
    updateCountBadge();
  });
}

