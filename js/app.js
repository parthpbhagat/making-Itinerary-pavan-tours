// --- NAVIGATION & GLOBAL EVENTS ---
function closeMenuDrawer() {
  const drawer = $('#navDrawer');
  const toggle = $('#menuToggle');
  if (drawer) drawer.classList.add('hidden');
  if (toggle) toggle.setAttribute('aria-expanded', 'false');
}

$('#menuToggle').addEventListener('click', e => {
  e.stopPropagation();
  const drawer = $('#navDrawer');
  const isOpen = !drawer.classList.contains('hidden');
  drawer.classList.toggle('hidden', isOpen);
  $('#menuToggle').setAttribute('aria-expanded', String(!isOpen));
});

document.addEventListener('click', e => {
  if (!$('#menuWrap').contains(e.target)) closeMenuDrawer();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeMenuDrawer();
});

$('#brandHomeLink').addEventListener('click', e => {
  e.preventDefault();
  closeMenuDrawer();
  if (!$('#workspacePage').classList.contains('hidden')) backHome();
  else { showView('home'); renderHome(); }
});
$('#navPackages').addEventListener('click', () => {
  closeMenuDrawer();
  if (!$('#workspacePage').classList.contains('hidden')) backHome();
  else { showView('home'); renderHome(); }
});
$('#navReceipt').addEventListener('click', () => { closeMenuDrawer(); openReceiptView(); });
$('#navPassengerDetail').addEventListener('click', () => {
  closeMenuDrawer();
  editingPassengerId = null;
  showView('passengerDetail');
  renderPassengerDetailPage();
});
$('#navPassengerList').addEventListener('click', () => {
  closeMenuDrawer();
  showView('passengerList');
  renderPassengerListPage();
});
$('#navSeatMap')?.addEventListener('click', () => {
  closeMenuDrawer();
  showView('seatMap');
  renderSeatMapPage();
});
$('#navQuotations').addEventListener('click', () => {
  closeMenuDrawer();
  showView('quotations');
  renderQuotationsPage();
});
$('#navDriveRecords')?.addEventListener('click', () => {
  closeMenuDrawer();
  showView('driveRecords');
  renderDriveRecordsPage();
});
$('#navBankDrawer').addEventListener('click', () => { closeMenuDrawer(); openBankModal(); });
$('#navDriveDrawer')?.addEventListener('click', () => { closeMenuDrawer(); openDriveModal(); });
$('#navNewDrawer').addEventListener('click', () => { closeMenuDrawer(); openNew(); });

$('#newPackageTop').addEventListener('click', openNew);
$('#backHome').addEventListener('click', backHome);
$('#saveQuotationBtn').addEventListener('click', saveCurrentQuotation);
$('#makeReceiptFromQuote').addEventListener('click', () => openReceiptView(current));
$('#whatsappShareBtn').addEventListener('click', () => openWhatsAppModal());

$('#closeWaModal').addEventListener('click', () => $('#whatsappModal').classList.add('hidden'));
$('#copyWaText').addEventListener('click', async () => {
  await navigator.clipboard.writeText($('#waText').value);
  $('#copyWaText').textContent = '✓ Copied!';
  setTimeout(() => { $('#copyWaText').textContent = '📋 Copy Message'; }, 1600);
});
$('#sendWaBtn').addEventListener('click', () => {
  const phone = ($('#waPhone').value || '').replace(/\D/g, '');
  const url = phone
    ? `https://wa.me/${phone}?text=${encodeURIComponent($('#waText').value)}`
    : `https://wa.me/?text=${encodeURIComponent($('#waText').value)}`;
  window.open(url, '_blank', 'noopener');
});

$('#sendWaPdfBtn').addEventListener('click', async () => {
  const btn = $('#sendWaPdfBtn');
  const statusEl = $('#waPdfStatus');
  const orig = btn.textContent;
  btn.disabled = true;
  btn.textContent = 'Preparing PDF...';
  try {
    if (current && !$('#workspacePage').classList.contains('hidden')) {
      saveCurrentQuotation({ silent: true });
    }
    const targetEl = waPdfTarget?.el || $('#printDocument');
    const targetName = waPdfTarget?.filename || pdfFileName();
    const result = await buildPdfFile(targetEl, targetName);
    if (!result) throw new Error('PDF library unavailable');

    // Always download the exact PDF file directly as requested
    result.pdf.save(result.filename);

    if (navigator.canShare && navigator.canShare({ files: [result.file] })) {
      await navigator.share({
        files: [result.file],
        title: result.filename,
        text: $('#waText').value
      });
      if (statusEl) statusEl.textContent = `Downloaded & shared ${result.filename}!`;
    } else {
      try { await navigator.clipboard.writeText($('#waText').value); } catch { }
      const phone = ($('#waPhone').value || '').replace(/\D/g, '');
      const url = phone
        ? `https://wa.me/${phone}?text=${encodeURIComponent($('#waText').value)}`
        : `https://wa.me/?text=${encodeURIComponent($('#waText').value)}`;
      if (statusEl) {
        statusEl.innerHTML = `✓ PDF downloaded (<strong>${safe(result.filename)}</strong>). <a href="${url}" target="_blank" rel="noopener" style="color:var(--orange);font-weight:700;text-decoration:underline;">Click here if WhatsApp didn't open</a> — then attach/drag the PDF from Downloads.`;
      }
      // Use a temporary anchor click / location fallback so popup blocker doesn't block WhatsApp
      const waLink = document.createElement('a');
      waLink.href = url;
      waLink.target = '_blank';
      waLink.rel = 'noopener';
      document.body.appendChild(waLink);
      waLink.click();
      waLink.remove();
    }
  } catch (err) {
    if (err?.name !== 'AbortError' && statusEl) {
      statusEl.textContent = 'Could not generate PDF for sharing. Try Download PDF instead.';
    }
  } finally {
    btn.disabled = false;
    btn.textContent = orig;
  }
});

$('#openBankSettings').addEventListener('click', openBankModal);
$('#closeDriveModal')?.addEventListener('click', () => $('#driveModal').classList.add('hidden'));
$('#saveDriveUrlBtn')?.addEventListener('click', async () => {
  const url = ($('#driveWebhookInput')?.value || '').trim();
  driveWebhookUrl = url;
  localStorage.setItem(keyDriveUrl, url);
  await apiFetch('/api/settings/drive', { method: 'PUT', body: JSON.stringify({ url }) });
  if ($('#driveModalStatus')) $('#driveModalStatus').textContent = url ? '✓ Google Drive URL saved!' : 'Google Drive URL cleared.';
});
$('#syncAllDriveBtn')?.addEventListener('click', async () => {
  const ok = await syncDatabaseToDrive($('#syncAllDriveBtn'));
  if (ok && $('#driveModalStatus')) $('#driveModalStatus').textContent = '✓ Full database backup synced to Google Drive!';
});
$('#driveSaveQuoteBtn')?.addEventListener('click', async () => {
  if (!current) return;
  saveCurrentQuotation({ silent: true });
  const built = await buildPdfFile($('#printDocument'), pdfFileName());
  if (!built) { alert('PDF generator is still loading.'); return; }
  const fin = currentFinancials();
  const rec = await uploadToGoogleDrive('Itineraries', built.filename, built.file, 'application/pdf', $('#driveSaveQuoteBtn'), {
    recordType: 'Itinerary',
    guestName: (current.guestName || '').trim() || 'Valued Guest',
    packageTitle: current.title || '',
    travelDate: current.departureDate ? formatTravelDate(current.departureDate) : '',
    amount: current.includeCost ? fin.grandTotal : (Number(current.basePrice) || 0) * Math.max(1, Number(current.persons) || 1)
  });
  if (rec && $('#savedStatus')) $('#savedStatus').textContent = rec.drive_url ? `Saved to Drive & indexed in DB` : `Uploaded ${built.filename} to Drive/Itineraries`;
});
$('#closeBankModal').addEventListener('click', () => $('#bankModal').classList.add('hidden'));
$('#saveBankBtn').addEventListener('click', () => {
  bankDetails = {
    accountName: $('#bkAccountName').value.trim() || 'PAVAN TOURS & TRAVELS',
    bankName: $('#bkBankName').value.trim(),
    accountNo: $('#bkAccountNo').value.trim(),
    ifsc: $('#bkIfsc').value.trim(),
    upiId: $('#bkUpiId').value.trim()
  };
  localStorage.setItem(keyBank, JSON.stringify(bankDetails));
  apiFetch('/api/settings/bank', { method: 'PUT', body: JSON.stringify(bankDetails) });
  $('#bankModal').classList.add('hidden');
  if (!$('#workspacePage').classList.contains('hidden')) renderDocument();
  if (!$('#receiptPage').classList.contains('hidden')) renderReceiptPage();
});

$('#packageSearch').addEventListener('input', e => {
  homeSearch = e.target.value;
  renderHome();
});
$('#packageFilters').addEventListener('click', e => {
  const btn = e.target.closest('[data-filter]');
  if (!btn) return;
  homeFilter = btn.dataset.filter;
  $('#packageFilters').querySelectorAll('.pill-btn').forEach(p => p.classList.toggle('active', p === btn));
  renderHome();
});

$('#exportBackupBtn').addEventListener('click', () => {
  const backup = {
    exportedAt: new Date().toISOString(),
    customPackages,
    drafts,
    savedQuotations,
    savedReceipts,
    passengersList,
    bankDetails
  };
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `Pavan_Tours_Backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
});
$('#importBackupBtn').addEventListener('click', () => $('#importBackupInput').click());
$('#importBackupInput').addEventListener('change', async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (Array.isArray(data.customPackages)) { customPackages = data.customPackages; localStorage.setItem(keyCustom, JSON.stringify(customPackages)); }
    if (data.drafts && typeof data.drafts === 'object') { drafts = data.drafts; localStorage.setItem(keyDraft, JSON.stringify(drafts)); }
    if (Array.isArray(data.savedQuotations)) { savedQuotations = data.savedQuotations; localStorage.setItem(keyQuotations, JSON.stringify(savedQuotations)); }
    if (Array.isArray(data.savedReceipts)) { savedReceipts = data.savedReceipts; localStorage.setItem(keyReceipts, JSON.stringify(savedReceipts)); }
    if (Array.isArray(data.passengersList)) { passengersList = data.passengersList; localStorage.setItem(keyPassengers, JSON.stringify(passengersList)); }
    if (data.bankDetails && typeof data.bankDetails === 'object') { bankDetails = data.bankDetails; localStorage.setItem(keyBank, JSON.stringify(bankDetails)); }
    await apiFetch('/api/restore', { method: 'POST', body: JSON.stringify(data) });
    renderHome();
    alert('Backup restored successfully!');
  } catch {
    alert('Invalid backup JSON file.');
  }
  e.target.value = '';
});

$('#savePackage').addEventListener('click', () => {
  if (!current) return;
  const index = customPackages.findIndex(p => p.id === selectedId);
  if (index >= 0) {
    customPackages[index] = clone(current);
  } else {
    const copy = clone(current);
    copy.id = 'custom-' + Date.now();
    selectedId = copy.id;
    current.id = copy.id;
    customPackages.push(copy);
  }
  localStorage.setItem(keyCustom, JSON.stringify(customPackages));
  const savedPkg = customPackages.find(p => p.id === selectedId);
  if (savedPkg) apiFetch('/api/packages', { method: 'POST', body: JSON.stringify(savedPkg) });
  saveDraft();
  renderHome();
  renderEditor();
  $('#savedStatus').textContent = 'Saved as custom package';
});

$('#printPdf').addEventListener('click', () => {
  saveCurrentQuotation({ silent: true });
  document.title = pdfFileName().replace(/\.pdf$/i, '');
  window.print();
});

$('#exportPdf').addEventListener('click', () => {
  saveCurrentQuotation({ silent: true });
  downloadPdf();
});

const pdfImportZone = $('#pdfImportZone');
const pdfFileInput = $('#pdfFileInput');
$('#browsePdf').addEventListener('click', () => pdfFileInput.click());
pdfFileInput.addEventListener('change', e => {
  const [file] = e.target.files || [];
  if (file) importPackagePdf(file);
  e.target.value = '';
});
['dragenter', 'dragover'].forEach(eventName => pdfImportZone.addEventListener(eventName, e => {
  e.preventDefault();
  pdfImportZone.classList.add('drag-over');
}));
['dragleave', 'dragend'].forEach(eventName => pdfImportZone.addEventListener(eventName, e => {
  if (!pdfImportZone.contains(e.relatedTarget)) pdfImportZone.classList.remove('drag-over');
}));
pdfImportZone.addEventListener('drop', e => {
  e.preventDefault();
  pdfImportZone.classList.remove('drag-over');
  const file = [...(e.dataTransfer?.files || [])].find(item => item.type.includes('pdf') || item.name.toLowerCase().endsWith('.pdf'));
  if (file) importPackagePdf(file);
  else {
    $('#pdfImportStatus').textContent = 'Drop a PDF file to import a package.';
    $('#pdfImportStatus').classList.add('error');
  }
});

const keyTheme = 'pavanToursThemeV1';
function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  const btn = $('#themeToggle');
  if (btn) {
    btn.textContent = dark ? '☀️ Light' : '🌙 Dark';
    btn.setAttribute('aria-pressed', String(dark));
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#0b1622' : '#102b40');
}
const savedTheme = localStorage.getItem(keyTheme)
  || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
applyTheme(savedTheme);
$('#themeToggle')?.addEventListener('click', () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  localStorage.setItem(keyTheme, next);
  applyTheme(next);
});

// --- AUTH / LOGIN SECURITY MODULE ---
const ENV = window.__APP_ENV__ || {};
const keyAuth = ENV.APP_AUTH_STORAGE_KEY || 'pavanToursAuthV1';
const keySession = ENV.APP_SESSION_KEY || 'pavanToursSessionV1';

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return 'pt_' + (h >>> 0).toString(16);
}

function getAuthConfig() {
  const saved = safeLoad(keyAuth, null, false);
  if (saved && saved.username && saved.passHash) return saved;
  if (ENV.APP_AUTH_USERNAME && ENV.APP_AUTH_PASSWORD) {
    return { username: String(ENV.APP_AUTH_USERNAME), passHash: hashString(String(ENV.APP_AUTH_PASSWORD)) };
  }
  return null;
}

function updateLoginHint() {
  const hint = $('#loginHint');
  if (!hint) return;
  const cfg = getAuthConfig();
  if (!cfg) {
    hint.textContent = 'First-time setup: create Username & Password (min 4 chars)';
  } else if (ENV.APP_AUTH_USERNAME && !safeLoad(keyAuth, null, false)) {
    hint.textContent = 'Protected by local .env';
  } else {
    hint.textContent = 'Protected Studio Login';
  }
}

function unlockApp() {
  document.body.classList.remove('app-locked');
  $('#loginOverlay')?.classList.add('hidden');
  $('#loginError')?.classList.add('hidden');
}

function lockApp() {
  closeMenuDrawer();
  sessionStorage.removeItem(keySession);
  localStorage.removeItem(keySession);
  document.body.classList.add('app-locked');
  $('#loginOverlay')?.classList.remove('hidden');
  if ($('#loginPass')) $('#loginPass').value = '';
  updateLoginHint();
}

function attemptLogin(username, password, remember) {
  let cfg = getAuthConfig();
  const u = String(username || '').trim();
  const p = String(password || '');
  if (!cfg) {
    if (!u || p.length < 4) {
      const err = $('#loginError');
      if (err) {
        err.textContent = 'Enter a username and password (min 4 characters) to set up access.';
        err.classList.remove('hidden');
      }
      return false;
    }
    cfg = { username: u, passHash: hashString(p) };
    localStorage.setItem(keyAuth, JSON.stringify(cfg));
  }
  const uOk = u.toLowerCase() === cfg.username.toLowerCase();
  const pOk = hashString(p) === cfg.passHash;
  if (!uOk || !pOk) {
    const err = $('#loginError');
    const card = $('#loginForm');
    if (err) {
      err.textContent = 'Invalid username or password.';
      err.classList.remove('hidden');
    }
    if (card) {
      card.classList.remove('shake');
      void card.offsetWidth;
      card.classList.add('shake');
    }
    return false;
  }
  const token = cfg.username + ':' + cfg.passHash;
  if (remember) localStorage.setItem(keySession, token);
  else sessionStorage.setItem(keySession, token);
  unlockApp();
  return true;
}

(() => {
  updateLoginHint();
  const cfg = getAuthConfig();
  const activeToken = sessionStorage.getItem(keySession) || localStorage.getItem(keySession);
  if (cfg && activeToken === cfg.username + ':' + cfg.passHash) {
    unlockApp();
  }
})();

$('#toggleLoginEye')?.addEventListener('click', () => {
  const inp = $('#loginPass');
  if (!inp) return;
  inp.type = inp.type === 'password' ? 'text' : 'password';
});

$('#loginForm')?.addEventListener('submit', e => {
  e.preventDefault();
  attemptLogin($('#loginUser').value, $('#loginPass').value, $('#loginRemember').checked);
});

$('#navLogoutDrawer')?.addEventListener('click', lockApp);
$('#navPassDrawer')?.addEventListener('click', () => {
  closeMenuDrawer();
  const cfg = getAuthConfig();
  $('#pwNewUser').value = cfg.username;
  $('#pwCurrent').value = '';
  $('#pwNew').value = '';
  $('#passwordModal').classList.remove('hidden');
});
$('#closePassModal')?.addEventListener('click', () => $('#passwordModal').classList.add('hidden'));
$('#savePassBtn')?.addEventListener('click', () => {
  const cfg = getAuthConfig();
  const newUser = $('#pwNewUser').value.trim();
  const curPass = $('#pwCurrent').value;
  const newPass = $('#pwNew').value;
  if (!newUser) { alert('Username cannot be empty.'); return; }
  if (hashString(curPass) !== cfg.passHash) { alert('Current password is incorrect.'); return; }
  if (newPass.length < 4) { alert('New password must be at least 4 characters.'); return; }
  const nextCfg = { username: newUser, passHash: hashString(newPass) };
  localStorage.setItem(keyAuth, JSON.stringify(nextCfg));
  const token = nextCfg.username + ':' + nextCfg.passHash;
  if (localStorage.getItem(keySession)) localStorage.setItem(keySession, token);
  else sessionStorage.setItem(keySession, token);
  $('#passwordModal').classList.add('hidden');
  alert('Login credentials updated successfully!');
});

renderHome();
initDatabaseSync();
