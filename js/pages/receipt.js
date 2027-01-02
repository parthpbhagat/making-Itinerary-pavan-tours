// --- RECEIPT MODULE ---
function defaultReceipt(prefill) {
  const nextNum = String(savedReceipts.length + 1).padStart(3, '0');
  const fin = prefill ? currentFinancials() : null;
  const todayFormatted = (() => {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  })();
  const paxCount = prefill?.persons || 1;
  const perRate = prefill ? (Number(prefill.basePrice) || 0) : 0;
  return {
    id: 'rcpt-' + Date.now(),
    receiptNo: `PTT-${new Date().getFullYear()}-${nextNum}`,
    receiptType: 'Cash Receipt',
    guestName: prefill?.guestName || '',
    guestPhone: prefill?.guestPhone || '',
    packageTitle: prefill?.title || 'PURI – KOLKATTA - GANGASAGAR',
    bookingDate: todayFormatted,
    journeyDate: prefill?.departureDate ? formatTravelDate(prefill.departureDate) : '',
    returnDate: '',
    totalAmount: prefill ? (prefill.includeCost ? fin.grandTotal : perRate * paxCount) : 0,
    totalNote: prefill && perRate ? `(Rs. ${perRate} * ${paxCount} pax)` : '',
    advancePaid: prefill?.advancePaid || 0,
    advanceNote: `(DATE ${todayFormatted})`,
    remarks: 'Note . Any sightseen extra cost not include',
    includeBankQr: false
  };
}

function openReceiptView(prefill) {
  currentReceipt = prefill ? defaultReceipt(prefill) : (currentReceipt || defaultReceipt());
  showView('receipt');
  renderReceiptPage();
}

function renderReceiptPreview() {
  const r = currentReceipt;
  if (!r) return;
  const paper = $('#receiptPaper');
  if (!paper) return;
  const totalNum = Number(r.totalAmount) || 0;
  const advNum = Number(r.advancePaid) || 0;
  const hasManualPending = r.pendingAmount !== undefined && r.pendingAmount !== '';
  const balance = hasManualPending ? Math.max(0, Number(r.pendingAmount) || 0) : Math.max(0, totalNum - advNum);

  const pendInput = $('#r-pendingAmount');
  if (pendInput && document.activeElement !== pendInput && !hasManualPending) {
    pendInput.placeholder = String(balance);
  }
  const pendBadge = $('#r-pendingLive');
  if (pendBadge) pendBadge.textContent = `Rs. ${balance}/-`;

  paper.innerHTML = `
    <div class="receipt-frame">
      <div class="receipt-top-logo">
        <img src="receipt_logo.png" alt="PAVAN TOURS & TRAVELS" onerror="this.src=LOGO_URL">
      </div>
      <div class="receipt-contact-line">
        contact number-<strong>9909900089/ 9913190089</strong><br>
        205 Sunrise Mall, nr. Swaminarayan Temple Mansi<br>
        circle, judge’s bungalow road Ahmedabad – 380015
      </div>
      <h2 class="receipt-title-heading">${safe(r.receiptType || 'Cash Receipt')}</h2>
      <div class="receipt-table-wrap">
        <div class="receipt-watermark"><img src="${LOGO_URL}" alt="" onerror="this.hidden=true"></div>
        <table class="receipt-box-table">
          <tbody>
            <tr><th>Guest Name</th><td>${safe(r.guestName || '-')}</td></tr>
            <tr><th>Guest Contact Number</th><td>${safe(r.guestPhone || '-')}</td></tr>
            <tr><th>Package (Destination)</th><td>${safe(r.packageTitle || '-')}</td></tr>
            <tr><th>Booking Date</th><td>${safe(r.bookingDate || '-')}</td></tr>
            <tr><th>Journey Date</th><td>${safe(r.journeyDate || '-')}</td></tr>
            <tr><th>Return Date</th><td>${safe(r.returnDate || '-')}</td></tr>
            <tr><th>Total Amount</th><td>Rs. ${totalNum}/- ${r.totalNote ? safe(r.totalNote) : ''}</td></tr>
            <tr><th>Advance Amount</th><td>Rs. ${advNum}/- ${r.advanceNote ? safe(r.advanceNote) : ''}</td></tr>
            <tr><th>Pending Amount</th><td>Rs. ${balance}/-</td></tr>
          </tbody>
        </table>
      </div>
    </div>
    <div class="receipt-below">
      ${r.remarks ? `<p class="receipt-note-line">${safe(r.remarks)}</p>` : ''}
      <p class="receipt-pending-line">PENDING AMOUNT Rs. <span>${balance}/-</span></p>
      ${r.includeBankQr ? bankQrMarkup(balance, 'rcptUpiQr') : ''}
    </div>
  `;
  if (r.includeBankQr) renderUpiQr('rcptUpiQr', balance);
}

function renderReceiptPage() {
  const page = $('#receiptPage');
  if (!currentReceipt) currentReceipt = defaultReceipt();
  const r = currentReceipt;
  const pkgOptions = allPackages().map(p => `<option value="${safe(p.title)}" ${r.packageTitle === p.title ? 'selected' : ''}>${safe(p.title)}</option>`).join('');

  page.innerHTML = `
    <div class="workspace-actions">
      <button type="button" class="back-link" id="rcptBackHome">← All Packages</button>
      <span class="status-note" id="rcptStatus">${savedReceipts.length} saved receipts</span>
      <button type="button" class="button button-quiet button-small" id="rcptNewBtn">＋ New Receipt</button>
      <button type="button" class="button button-whatsapp button-small" id="rcptWaBtn">💬 WhatsApp Receipt</button>
      <button type="button" class="button button-quiet button-small" id="rcptDriveBtn">☁ Save PDF to Drive</button>
      <button type="button" class="button button-dark button-small" id="rcptSaveBtn">💾 Save Receipt</button>
      <button type="button" class="button button-primary button-small" id="rcptPdfBtn">⇩ Download Receipt PDF</button>
    </div>
    <div class="workspace">
      <aside class="editor-panel">
        <div class="editor-head"><h2>Receipt Builder</h2></div>
        <div class="form-grid">
          <div class="field"><label for="r-receiptType">Receipt Heading</label>
            <select id="r-receiptType" data-rcpt="receiptType">
              ${['Cash Receipt', 'UPI Payment Receipt', 'Bank Transfer Receipt', 'Booking Receipt'].map(t => `<option ${r.receiptType === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="field"><label for="r-bookingDate">Booking Date</label><input id="r-bookingDate" data-rcpt="bookingDate" value="${safe(r.bookingDate || '')}" placeholder="e.g. 22/12/2026"></div>
          <div class="field span-2"><label for="r-guestName">Guest Name</label><input id="r-guestName" data-rcpt="guestName" value="${safe(r.guestName)}" placeholder="e.g. AMISHABEN SHAH"></div>
          <div class="field span-2"><label for="r-guestPhone">Guest Contact Number</label><input id="r-guestPhone" type="tel" data-rcpt="guestPhone" value="${safe(r.guestPhone)}" placeholder="e.g. 9712984678"></div>
          <div class="field span-2"><label for="r-packageTitle">Package (Destination)</label><input id="r-packageTitle" list="rcptPkgList" data-rcpt="packageTitle" value="${safe(r.packageTitle)}"><datalist id="rcptPkgList">${pkgOptions}</datalist></div>
          <div class="field span-2"><label for="r-journeyDate">Journey Date & Mode</label><input id="r-journeyDate" data-rcpt="journeyDate" value="${safe(r.journeyDate || '')}" placeholder="e.g. 20-02-2027 (AMDAVAD TO PURI BY TRAIN)"></div>
          <div class="field span-2"><label for="r-returnDate">Return Date & Mode</label><input id="r-returnDate" data-rcpt="returnDate" value="${safe(r.returnDate || '')}" placeholder="e.g. 27-02-2027 (KOLKATA TO AMDAVAD BY FLIGHT)"></div>
          <div class="field"><label for="r-totalAmount">Total Amount (₹)</label><input id="r-totalAmount" type="number" min="0" inputmode="numeric" data-rcpt="totalAmount" value="${r.totalAmount === '' || r.totalAmount === undefined ? '' : safe(r.totalAmount)}" placeholder="e.g. 186989"></div>
          <div class="field"><label for="r-totalNote">Total Breakdown Note</label><input id="r-totalNote" data-rcpt="totalNote" value="${safe(r.totalNote || '')}" placeholder="e.g. (Rs. 16999 * 11 pax)"></div>
          <div class="field"><label for="r-advancePaid">Advance Amount (₹)</label><input id="r-advancePaid" type="number" min="0" inputmode="numeric" data-rcpt="advancePaid" value="${r.advancePaid === '' || r.advancePaid === undefined ? '' : safe(r.advancePaid)}" placeholder="e.g. 55000"></div>
          <div class="field"><label for="r-advanceNote">Advance Date / Note</label><input id="r-advanceNote" data-rcpt="advanceNote" value="${safe(r.advanceNote || '')}" placeholder="e.g. (DATE 22/12/2026)"></div>
          <div class="field span-2">
            <label for="r-pendingAmount">Pending Amount (₹) — Auto: <strong id="r-pendingLive" style="color:var(--orange)">Rs. 0/-</strong></label>
            <input id="r-pendingAmount" type="number" min="0" inputmode="numeric" data-rcpt="pendingAmount" value="${r.pendingAmount === '' || r.pendingAmount === undefined ? '' : safe(r.pendingAmount)}" placeholder="Leave blank for auto (Total - Advance)">
          </div>
          <div class="field span-2"><label for="r-remarks">Bottom Note</label><input id="r-remarks" data-rcpt="remarks" value="${safe(r.remarks || '')}"></div>
        </div>
        <div class="switch-row">
          <span><strong>Include Bank & UPI QR</strong><small>Show bank details & scan-to-pay QR below receipt</small></span>
          <input class="switch" type="checkbox" id="rcptBankToggle" ${r.includeBankQr ? 'checked' : ''}>
        </div>
        ${savedReceipts.length ? `
          <fieldset class="fieldset"><legend>Saved Receipts</legend>
            <div style="display:grid;gap:6px;">
              ${savedReceipts.slice(0, 10).map(item => `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 9px;border:1px solid var(--line);border-radius:4px;font-size:12px;">
                  <div><strong>${safe(item.guestName || 'Guest')}</strong><br><small style="color:var(--muted)">Total: Rs. ${Number(item.totalAmount) || 0}/- · Adv: Rs. ${Number(item.advancePaid) || 0}/-</small></div>
                  <div style="display:flex;gap:4px;">
                    <button type="button" class="button button-quiet button-small" data-load-rcpt="${safe(item.id)}">Open</button>
                    <button type="button" class="tiny-button" data-del-rcpt="${safe(item.id)}" title="Delete">×</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </fieldset>` : ''}
      </aside>
      <section class="preview-wrap">
        <div class="preview-label"><span>Receipt PDF Preview</span><span>A4 · Exact Receipt Layout</span></div>
        <article class="paper" id="receiptPaper" style="min-height:680px;padding:22px;"></article>
      </section>
    </div>
  `;

  renderReceiptPreview();

  page.querySelectorAll('[data-rcpt]').forEach(el => {
    el.addEventListener('input', () => {
      currentReceipt[el.dataset.rcpt] = el.value;
      renderReceiptPreview();
    });
  });

  $('#rcptBankToggle')?.addEventListener('change', e => {
    currentReceipt.includeBankQr = e.target.checked;
    renderReceiptPreview();
  });

  $('#rcptBackHome').addEventListener('click', () => { showView('home'); renderHome(); });
  $('#rcptNewBtn').addEventListener('click', () => { currentReceipt = defaultReceipt(); renderReceiptPage(); });
  $('#rcptSaveBtn').addEventListener('click', async () => {
    const idx = savedReceipts.findIndex(x => x.id === currentReceipt.id);
    const snap = clone(currentReceipt);
    if (idx >= 0) savedReceipts[idx] = snap;
    else savedReceipts.unshift(snap);
    localStorage.setItem(keyReceipts, JSON.stringify(savedReceipts));
    await apiFetch('/api/receipts', { method: 'POST', body: JSON.stringify(snap) });
    renderReceiptPage();
    $('#rcptStatus').textContent = `Saved to DB for ${currentReceipt.guestName || 'Guest'}`;
  });
  $('#rcptDriveBtn')?.addEventListener('click', async () => {
    const clean = s => (s || '').trim().replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
    const fname = `Pavan_Receipt_${clean(currentReceipt.guestName || 'Guest')}_${clean(currentReceipt.bookingDate || '')}.pdf`;
    const built = await buildPdfFile($('#receiptPaper'), fname);
    if (!built) { alert('PDF generator is still loading.'); return; }
    const rec = await uploadToGoogleDrive('Receipts', built.filename, built.file, 'application/pdf', $('#rcptDriveBtn'), {
      recordType: 'Receipt',
      guestName: currentReceipt.guestName || 'Guest',
      packageTitle: currentReceipt.packageTitle || '',
      travelDate: currentReceipt.journeyDate || currentReceipt.bookingDate || '',
      amount: Number(currentReceipt.totalAmount) || 0
    });
    if (rec) $('#rcptStatus').textContent = rec.drive_url ? `Saved to Drive & indexed in DB` : `Uploaded ${built.filename} to Drive/Receipts`;
  });
  $('#rcptPdfBtn').addEventListener('click', () => {
    const clean = s => (s || '').trim().replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
    downloadPdf($('#receiptPaper'), `Pavan_Receipt_${clean(currentReceipt.guestName || 'Guest')}_${clean(currentReceipt.bookingDate || '')}.pdf`, $('#rcptPdfBtn'));
  });
  $('#rcptWaBtn').addEventListener('click', () => {
    const totalNum = Number(currentReceipt.totalAmount) || 0;
    const advNum = Number(currentReceipt.advancePaid) || 0;
    const hasManual = currentReceipt.pendingAmount !== undefined && currentReceipt.pendingAmount !== '';
    const balance = hasManual ? Math.max(0, Number(currentReceipt.pendingAmount) || 0) : Math.max(0, totalNum - advNum);
    const msg = `*PAVAN TOURS & TRAVELS — ${currentReceipt.receiptType || 'Cash Receipt'}*\nGuest: ${currentReceipt.guestName || 'Guest'}\nContact: ${currentReceipt.guestPhone || '-'}\nPackage: ${currentReceipt.packageTitle}\nBooking Date: ${currentReceipt.bookingDate}\nJourney: ${currentReceipt.journeyDate || '-'}\nReturn: ${currentReceipt.returnDate || '-'}\nTotal Amount: Rs. ${totalNum}/- ${currentReceipt.totalNote || ''}\nAdvance Paid: Rs. ${advNum}/- ${currentReceipt.advanceNote || ''}\n*Pending Amount: Rs. ${balance}/-*`;
    openWhatsAppModal(msg, currentReceipt.guestPhone);
  });
  page.querySelectorAll('[data-load-rcpt]').forEach(btn => {
    btn.addEventListener('click', () => {
      const found = savedReceipts.find(x => x.id === btn.dataset.loadRcpt);
      if (found) { currentReceipt = clone(found); renderReceiptPage(); }
    });
  });
  page.querySelectorAll('[data-del-rcpt]').forEach(btn => {
    btn.addEventListener('click', async () => {
      if (!confirm('Delete this saved receipt?')) return;
      const id = btn.dataset.delRcpt;
      savedReceipts = savedReceipts.filter(x => x.id !== id);
      localStorage.setItem(keyReceipts, JSON.stringify(savedReceipts));
      await apiFetch(`/api/receipts/${encodeURIComponent(id)}`, { method: 'DELETE' });
      renderReceiptPage();
    });
  });
}

