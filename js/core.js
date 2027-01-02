const $ = s => document.querySelector(s);
const clone = o => JSON.parse(JSON.stringify(o));
const keyDraft = 'pavanToursDraftsV2';
const keyCustom = 'pavanToursCustomV2';
const keyQuotations = 'pavanToursQuotationsV1';
const keyReceipts = 'pavanToursReceiptsV1';
const keyPassengers = 'pavanToursPassengersV1';
const keyBank = 'pavanToursBankV1';
const keyDriveUrl = 'pavanToursDriveUrlV1';
const keyDriveFiles = 'pavanToursDriveFilesV1';
const keySeatMaps = 'pavanToursSeatMapsByTourV1';
function safeLoad(key, fallback, expectArray) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (expectArray) return Array.isArray(parsed) ? parsed : fallback;
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

let customPackages = safeLoad(keyCustom, [], true).filter(p => p && typeof p === 'object' && p.id);
let drafts = safeLoad(keyDraft, {}, false);
// Migrate any V1 custom packages or drafts if present
try {
  const oldCustom = safeLoad('pavanToursCustomV1', [], true);
  if (oldCustom.length) {
    const ids = new Set(customPackages.map(p => p.id));
    oldCustom.forEach(p => { if (p && p.id && !ids.has(p.id)) customPackages.push(p); });
    localStorage.setItem(keyCustom, JSON.stringify(customPackages));
    localStorage.removeItem('pavanToursCustomV1');
  }
  const oldDrafts = safeLoad('pavanToursDraftsV1', {}, false);
  if (Object.keys(oldDrafts).length) {
    drafts = { ...oldDrafts, ...drafts };
    localStorage.setItem(keyDraft, JSON.stringify(drafts));
    localStorage.removeItem('pavanToursDraftsV1');
  }
} catch { }
let savedQuotations = safeLoad(keyQuotations, [], true);
let savedReceipts = safeLoad(keyReceipts, [], true);
let passengersList = safeLoad(keyPassengers, [], true);
let bankDetails = safeLoad(keyBank, {
  accountName: 'PAVAN TOURS & TRAVELS',
  bankName: '',
  accountNo: '',
  ifsc: '',
  upiId: ''
}, false);
let current = null;
let selectedId = null;
let homeSearch = '';
let homeFilter = 'all';
let editingPassengerId = null;
let currentReceipt = null;
let dbAvailable = false;
let driveWebhookUrl = localStorage.getItem(keyDriveUrl) || (window.__APP_ENV__?.GOOGLE_DRIVE_WEBHOOK_URL || '');
let driveFiles = safeLoad(keyDriveFiles, [], true);
let seatMapsByTour = safeLoad(keySeatMaps, {}, false);

async function apiFetch(url, opts = {}) {
  if (location.protocol === 'file:') return null;
  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(opts.headers || {}) },
      ...opts
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function initDatabaseSync() {
  const badge = $('#dbBadge');
  const state = await apiFetch('/api/state');
  if (!state) {
    if (badge) badge.textContent = '🟡 Local Storage';
    return;
  }
  dbAvailable = true;
  if (badge) badge.textContent = `🟢 ${state.dbLabel || 'DB Connected'}`;

  if (state.driveWebhookUrl && !driveWebhookUrl) {
    driveWebhookUrl = state.driveWebhookUrl;
    localStorage.setItem(keyDriveUrl, driveWebhookUrl);
  }

  const dbEmpty =
    (!state.customPackages || !state.customPackages.length) &&
    (!state.drafts || !Object.keys(state.drafts).length) &&
    (!state.savedQuotations || !state.savedQuotations.length) &&
    (!state.savedReceipts || !state.savedReceipts.length) &&
    (!state.passengersList || !state.passengersList.length);

  const hasLocal =
    customPackages.length ||
    Object.keys(drafts).length ||
    savedQuotations.length ||
    savedReceipts.length ||
    passengersList.length;

  if (dbEmpty && hasLocal) {
    await apiFetch('/api/restore', {
      method: 'POST',
      body: JSON.stringify({ customPackages, drafts, savedQuotations, savedReceipts, passengersList, bankDetails })
    });
  } else {
    if (Array.isArray(state.customPackages)) { customPackages = state.customPackages; localStorage.setItem(keyCustom, JSON.stringify(customPackages)); }
    if (state.drafts && typeof state.drafts === 'object') { drafts = state.drafts; localStorage.setItem(keyDraft, JSON.stringify(drafts)); }
    if (Array.isArray(state.savedQuotations)) { savedQuotations = state.savedQuotations; localStorage.setItem(keyQuotations, JSON.stringify(savedQuotations)); }
    if (Array.isArray(state.savedReceipts)) { savedReceipts = state.savedReceipts; localStorage.setItem(keyReceipts, JSON.stringify(savedReceipts)); }
    if (Array.isArray(state.passengersList)) { passengersList = state.passengersList; localStorage.setItem(keyPassengers, JSON.stringify(passengersList)); }
    if (state.bankDetails && typeof state.bankDetails === 'object') { bankDetails = state.bankDetails; localStorage.setItem(keyBank, JSON.stringify(bankDetails)); }
    if (Array.isArray(state.driveFiles)) { driveFiles = state.driveFiles; localStorage.setItem(keyDriveFiles, JSON.stringify(driveFiles)); }
    if (state.seatMaps && typeof state.seatMaps === 'object') { seatMapsByTour = state.seatMaps; localStorage.setItem(keySeatMaps, JSON.stringify(seatMapsByTour)); }
    if (typeof renderHome === 'function') renderHome();
  }
}

function getDriveWebhookUrl() {
  return (driveWebhookUrl || localStorage.getItem(keyDriveUrl) || window.__APP_ENV__?.GOOGLE_DRIVE_WEBHOOK_URL || '').trim();
}

function openDriveModal() {
  const inp = $('#driveWebhookInput');
  if (inp) inp.value = getDriveWebhookUrl();
  const st = $('#driveModalStatus');
  if (st) st.textContent = getDriveWebhookUrl() ? 'Google Drive Web App URL configured.' : 'Paste your deployed Apps Script Web App URL to enable 1-click Drive uploads.';
  $('#driveModal')?.classList.remove('hidden');
}

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      resolve(res.includes(',') ? res.split(',')[1] : res);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function uploadToGoogleDrive(folder, fileName, blob, mimeType, triggerBtn, meta = {}) {
  const url = getDriveWebhookUrl();
  if (!url) {
    openDriveModal();
    return null;
  }
  const orig = triggerBtn ? triggerBtn.textContent : '';
  if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = 'Uploading to Drive...'; }
  try {
    const base64Data = await blobToBase64(blob);
    if (dbAvailable) {
      const res = await apiFetch('/api/drive/upload', {
        method: 'POST',
        body: JSON.stringify({
          webhookUrl: url,
          folder,
          fileName,
          mimeType: mimeType || 'application/pdf',
          base64Data,
          meta
        })
      });
      if (res && res.ok && res.record) {
        driveFiles.unshift(res.record);
        localStorage.setItem(keyDriveFiles, JSON.stringify(driveFiles));
        return res.record;
      }
      alert(res?.error || 'Google Drive upload failed. Check your Apps Script Web App URL & permissions.');
      return null;
    }

    await fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'uploadFile',
        folder,
        fileName,
        mimeType: mimeType || 'application/pdf',
        base64Data
      })
    });
    return { file_name: fileName, folder, drive_url: '' };
  } catch (err) {
    console.error('Drive upload error:', err);
    return null;
  } finally {
    if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.textContent = orig; }
  }
}

async function syncDatabaseToDrive(triggerBtn) {
  const url = getDriveWebhookUrl();
  if (!url) { openDriveModal(); return false; }
  const orig = triggerBtn ? triggerBtn.textContent : '';
  if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = 'Syncing DB...'; }
  try {
    await fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'syncDatabase',
        data: {
          syncedAt: new Date().toISOString(),
          customPackages,
          drafts,
          savedQuotations,
          savedReceipts,
          passengersList,
          bankDetails
        }
      })
    });
    return true;
  } catch {
    return false;
  } finally {
    if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.textContent = orig; }
  }
}

const allPackages = () => [...packages, ...customPackages];
const isCustomPackage = id => customPackages.some(p => p.id === id);
const money = n => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(n) || 0);
const safe = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const lines = v => (v || '').split('\n').map(x => x.trim()).filter(Boolean);

let draftSyncTimer = null;
function saveDraft() {
  if (!current) return;
  drafts[selectedId] = clone(current);
  localStorage.setItem(keyDraft, JSON.stringify(drafts));
  const el = $('#savedStatus');
  if (el) el.textContent = dbAvailable ? 'Saved to SQLite DB' : 'Draft saved on this device';
  if (dbAvailable) {
    clearTimeout(draftSyncTimer);
    const snapId = selectedId;
    const snapData = clone(current);
    draftSyncTimer = setTimeout(() => {
      apiFetch(`/api/drafts/${encodeURIComponent(snapId)}`, { method: 'PUT', body: JSON.stringify(snapData) });
    }, 350);
  }
}

function showView(view) {
  const views = {
    home: '#homePage',
    workspace: '#workspacePage',
    receipt: '#receiptPage',
    passengerDetail: '#passengerDetailPage',
    passengerList: '#passengerListPage',
    quotations: '#quotationsPage',
    seatMap: '#seatMapPage',
    driveRecords: '#driveRecordsPage'
  };
  Object.entries(views).forEach(([k, sel]) => {
    const el = $(sel);
    if (el) el.classList.toggle('hidden', k !== view);
  });
  const navMap = {
    home: '#navPackages',
    workspace: '#navPackages',
    receipt: '#navReceipt',
    passengerDetail: '#navPassengerDetail',
    passengerList: '#navPassengerList',
    quotations: '#navQuotations',
    seatMap: '#navSeatMap',
    driveRecords: '#navDriveRecords'
  };
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  const activeBtn = $(navMap[view]);
  if (activeBtn) activeBtn.classList.add('active');
  window.scrollTo(0, 0);
}

function nightsCount(duration) {
  const m = String(duration || '').match(/(\d+)\s*N/i);
  return m ? Number(m[1]) : 0;
}


async function readPdfLines(file) {
  if (!window.pdfjsLib) throw new Error('PDF reader is still loading. Please try again in a moment.');
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  const pdf = await window.pdfjsLib.getDocument({ data: await file.arrayBuffer() }).promise;
  const lines = [];
  try {
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const rows = [];
      for (const item of content.items) {
        if (!item.str?.trim() || !item.transform) continue;
        const x = item.transform[4];
        const y = item.transform[5];
        let row = rows.find(candidate => Math.abs(candidate.y - y) < 3);
        if (!row) {
          row = { y, items: [] };
          rows.push(row);
        }
        row.items.push({ x, text: item.str.replace(/\u0000/g, '').trim() });
      }
      lines.push(...rows
        .sort((a, b) => b.y - a.y)
        .map(row => row.items.sort((a, b) => a.x - b.x).map(item => item.text).join(' ').replace(/\s+/g, ' ').trim())
        .filter(Boolean));
    }
  } finally {
    await pdf.destroy();
  }
  return lines;
}

function importedField(lines, label) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const matcher = new RegExp(`^${escaped}\\s*:?\\s*(.*)$`, 'i');
  const index = lines.findIndex(line => matcher.test(line));
  if (index < 0) return '';
  return lines[index].replace(matcher, '$1').trim() || lines[index + 1] || '';
}

function importedList(lines, heading, stopHeadings) {
  const headingMatcher = new RegExp(`^(?:Tour )?${heading}\\s*:?[ ]*(.*)$`, 'i');
  const start = lines.findIndex(line => headingMatcher.test(line));
  if (start < 0) return null;
  const items = [];
  const first = lines[start].replace(headingMatcher, '$1').trim();
  if (first) items.push(first);
  const stopMatcher = stopHeadings.length ? new RegExp(`^(?:${stopHeadings.join('|')})\\b`, 'i') : null;
  for (const line of lines.slice(start + 1)) {
    if (stopMatcher?.test(line)) break;
    const item = line.replace(/^[✓✔✕×•▪\s]+/, '').trim();
    if (item) items.push(item);
  }
  return items;
}

function importedDays(lines) {
  const detailStart = lines.findIndex(line => /detailed day[- ]wise itinerary/i.test(line));
  const source = detailStart >= 0 ? lines.slice(detailStart + 1) : lines;
  const stop = /^(cost calculation|inclusions|exclusions|remarks|rules(?: & regulations)?|cancellation policy|package overview|tour highlights)\b/i;
  const days = [];
  let active = null;
  for (const line of source) {
    if (stop.test(line)) break;
    const match = line.match(/^(Day\s*\d{1,2}|દિવસ\s*\d{1,2})\s*(.*)$/i);
    if (match) {
      active = { day: match[1].replace(/\s+/g, ' '), title: '', description: '' };
      const remainder = match[2].trim();
      if (remainder && !/^\d{1,2}\s+[a-z]{3,9}\.?[,]?\s+\d{4}$/i.test(remainder)) active.title = remainder;
      days.push(active);
    } else if (active && line.trim()) {
      if (!active.title) active.title = line.trim();
      else active.description = [active.description, line.trim()].filter(Boolean).join('\n');
    }
  }
  return days;
}

function packageFromPdf(lines, file) {
  const p = customTemplate();
  const title = importedField(lines, 'Package Name') || importedField(lines, 'Package Title');
  p.title = title || file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');
  p.duration = importedField(lines, 'Duration') || p.duration;
  const travelDate = importedField(lines, 'Travel Date');
  p.departureDate = dateToIso(travelDate) || travelDate || '';
  const persons = importedField(lines, 'No. of Persons');
  if (persons) p.persons = Number(persons.match(/\d+/)?.[0]) || p.persons;
  const packageRate = importedField(lines, 'Package Rate');
  const amount = packageRate.match(/[₹]?\s*([\d,]+)/);
  if (amount) p.basePrice = Number(amount[1].replace(/,/g, '')) || p.basePrice;
  p.pickupDrop = importedField(lines, 'Pickup / Drop') || p.pickupDrop;
  p.transport = importedField(lines, 'Transport Type') || p.transport;
  p.mealPlan = importedField(lines, 'Meal Plan') || p.mealPlan;
  p.rooms = importedField(lines, 'No. of Rooms') || p.rooms;
  p.hotels = importedField(lines, 'Hotels') || p.hotels;
  p.route = importedField(lines, 'Route') || p.route;
  p.days = importedDays(lines);
  if (!p.days.length) {
    p.days = [{ day: 'Day 01', title: 'Imported Itinerary', description: lines.join('\n').slice(0, 5000) }];
  }
  p.inclusions = importedList(lines, 'Inclusions', ['Exclusions', 'Remarks', 'Rules', 'Cancellation Policy']) || [];
  p.exclusions = importedList(lines, 'Exclusions', ['Remarks', 'Rules', 'Cancellation Policy']) || [];
  p.remarks = importedList(lines, 'Remarks', ['Rules', 'Cancellation Policy']) || [];
  p.rules = importedList(lines, 'Rules(?: & Regulations)?', ['Cancellation Policy']) || [];
  p.cancellation = importedList(lines, 'Cancellation Policy', []) || [];
  p.remarks.push(`Imported from ${file.name}. Review extracted details before sharing.`);
  return p;
}

async function importPackagePdf(file) {
  const status = $('#pdfImportStatus');
  if (!file || (!file.type.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf'))) {
    status.textContent = 'Please choose a PDF file.';
    status.classList.add('error');
    return;
  }
  status.textContent = `Reading ${file.name}…`;
  status.classList.remove('error');
  try {
    const lines = await readPdfLines(file);
    if (!lines.length) throw new Error('This PDF has no selectable text. Scanned PDFs need OCR before import.');
    const p = packageFromPdf(lines, file);
    customPackages.push(p);
    localStorage.setItem(keyCustom, JSON.stringify(customPackages));
    renderHome();
    status.textContent = `Imported “${p.title}” as a new custom package. Review the fields before sharing.`;
    openPackage(p.id);
  } catch (error) {
    status.textContent = error.message || 'Could not read this PDF. Please try another file.';
    status.classList.add('error');
  }
}


function field(name, label, value, opts = {}) {
  const type = opts.type || 'text';
  const cls = opts.span ? 'span-2' : '';
  const fieldValue = name === 'departureDate' ? dateToIso(value) : value;
  return `
    <div class="field ${cls}">
      <label for="f-${name}">${label}</label>
      ${opts.textarea
      ? `<textarea id="f-${name}" data-field="${name}" placeholder="${safe(opts.placeholder || '')}">${safe(value || '')}</textarea>`
      : `<input id="f-${name}" data-field="${name}" type="${type}" value="${safe(fieldValue ?? '')}" ${opts.min !== undefined ? `min="${opts.min}"` : ''} ${opts.step ? `step="${opts.step}"` : ''} placeholder="${safe(opts.placeholder || '')}">`
    }
    </div>`;
}

function dateToIso(value) {
  const text = String(value || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const match = text.match(/\b(\d{1,2})\s+([a-z]+)\.?[,]?\s+(\d{4})\b/i);
  if (!match) return '';
  const month = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].findIndex(name => name === match[2].slice(0, 3).toLowerCase()) + 1;
  if (!month) return '';
  return `${match[3]}-${String(month).padStart(2, '0')}-${String(match[1]).padStart(2, '0')}`;
}

function formatTravelDate(value, offset = 0) {
  const iso = dateToIso(value);
  if (!iso) return value || '';
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + offset));
  return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
}

function itineraryDateMarkup(value, offset) {
  const date = formatTravelDate(value, offset);
  return date ? `<span class="itinerary-day-date">${safe(date)}</span>` : '';
}
function dayEditor(d, i) {
  return `
    <div class="day-editor" data-day-index="${i}">
      <div class="day-editor-head">
        <input aria-label="Day label" data-day-key="day" value="${safe(d.day)}">
        <input aria-label="Day title" data-day-key="title" value="${safe(d.title)}" placeholder="Day title">
        <div class="day-actions">
          <button type="button" class="tiny-button drag-handle" draggable="true" aria-label="Drag to reorder day" title="Drag to reorder">⠿</button>
          <button type="button" class="tiny-button" data-action="up" data-index="${i}" title="Move up">↑</button>
          <button type="button" class="tiny-button" data-action="down" data-index="${i}" title="Move down">↓</button>
          <button type="button" class="tiny-button" data-action="delete" data-index="${i}" title="Delete day">×</button>
        </div>
      </div>
      <textarea data-day-key="description" aria-label="Day description" placeholder="Describe the day's plan">${safe(d.description)}</textarea>
    </div>`;
}

function reorderDay(from, targetIndex, after) {
  if (!Number.isInteger(from) || from < 0 || from >= current.days.length || from === targetIndex) return;
  const [movedDay] = current.days.splice(from, 1);
  let destination = targetIndex;
  if (from < destination) destination--;
  if (after) destination++;
  current.days.splice(destination, 0, movedDay);
  saveDraft();
  renderEditor();
  renderDocument();
}


async function buildPdfFile(customEl, customFilename) {
  const docEl = customEl instanceof HTMLElement ? customEl : $('#printDocument');
  const outName = customFilename || pdfFileName();
  if (!docEl || !window.html2canvas || !window.jspdf?.jsPDF) return null;

  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4', compress: true });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const marginX = 12;
  const marginTop = 12;
  const marginBottom = 14;
  const contentW = pageW - marginX * 2;
  const maxY = pageH - marginBottom;

  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;left:-99999px;top:0;width:794px;background:#fff;padding:28px 32px;z-index:-1;';
  const cloneDoc = docEl.cloneNode(true);
  cloneDoc.style.boxShadow = 'none';
  cloneDoc.style.border = 'none';
  cloneDoc.style.padding = '0';
  cloneDoc.style.margin = '0';
  cloneDoc.style.maxWidth = 'none';
  host.appendChild(cloneDoc);
  document.body.appendChild(host);

  let cursorY = marginTop;

  const appendElementToPdf = async (el) => {
    const canvas = await window.html2canvas(el, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false
    });
    const imgData = canvas.toDataURL('image/jpeg', 0.94);
    const imgW = contentW;
    const imgH = (canvas.height * imgW) / canvas.width;

    if (cursorY + imgH > maxY && cursorY > marginTop + 5) {
      pdf.addPage();
      cursorY = marginTop;
    }

    pdf.addImage(imgData, 'JPEG', marginX, cursorY, imgW, imgH, undefined, 'FAST');
    cursorY += imgH + 2.5;
  };

  const children = Array.from(cloneDoc.children);
  for (const child of children) {
    if (child.classList.contains('doc-section')) {
      const h3 = child.querySelector('h3');
      const dayRows = Array.from(child.querySelectorAll('.day-row'));
      const listItems = Array.from(child.querySelectorAll('.detail-list li'));
      const tableRows = Array.from(child.querySelectorAll('tbody tr'));

      if (dayRows.length > 0) {
        const headWrap = document.createElement('div');
        headWrap.style.cssText = 'background:#fff;';
        if (h3) headWrap.appendChild(h3.cloneNode(true));
        headWrap.appendChild(dayRows[0].cloneNode(true));
        cloneDoc.appendChild(headWrap);
        await appendElementToPdf(headWrap);
        headWrap.remove();

        for (let i = 1; i < dayRows.length; i++) {
          await appendElementToPdf(dayRows[i]);
        }
        continue;
      }

      if (tableRows.length > 8) {
        if (h3) await appendElementToPdf(h3);
        const table = child.querySelector('table');
        for (let i = 0; i < tableRows.length; i += 6) {
          const miniTable = document.createElement('table');
          miniTable.className = table.className;
          const tbody = document.createElement('tbody');
          tableRows.slice(i, i + 6).forEach(r => tbody.appendChild(r.cloneNode(true)));
          miniTable.appendChild(tbody);
          cloneDoc.appendChild(miniTable);
          await appendElementToPdf(miniTable);
          miniTable.remove();
        }
        continue;
      }

      if (listItems.length > 8) {
        if (h3) await appendElementToPdf(h3);
        for (let i = 0; i < listItems.length; i += 6) {
          const ul = document.createElement('ul');
          ul.className = 'detail-list';
          listItems.slice(i, i + 6).forEach(li => ul.appendChild(li.cloneNode(true)));
          cloneDoc.appendChild(ul);
          await appendElementToPdf(ul);
          ul.remove();
        }
        continue;
      }
    }

    await appendElementToPdf(child);
  }

  host.remove();
  const blob = pdf.output('blob');
  const file = new File([blob], outName, { type: 'application/pdf' });
  return { pdf, file, filename: outName };
}

async function downloadPdf(customEl, customFilename, triggerBtn) {
  const btn = triggerBtn || $('#exportPdf');
  const outName = customFilename || pdfFileName();
  const originalText = btn ? btn.textContent : '';
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Generating PDF...';
  }

  try {
    const result = await buildPdfFile(customEl, outName);
    if (!result) {
      document.title = outName.replace(/\.pdf$/i, '');
      window.print();
      return;
    }
    result.pdf.save(result.filename);
    if ($('#savedStatus')) $('#savedStatus').textContent = `Downloaded ${result.filename}`;
  } catch (err) {
    console.warn('Direct PDF generation fallback to print:', err);
    document.title = outName.replace(/\.pdf$/i, '');
    window.print();
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = originalText;
    }
  }
}


function openWhatsAppModal(customMessage, phone, pdfTarget) {
  let text = customMessage;
  waPdfTarget = pdfTarget || (current ? { el: $('#printDocument'), filename: pdfFileName() } : null);
  if (!text && current) {
    const guest = (current.guestName || '').trim() || 'Sir/Ma\'am';
    const base = Number(current.basePrice) || 0;
    const totalPer = base + (Number(current.trainCost) || 0) + (Number(current.flightCost) || 0) + (Number(current.extraCost) || 0) - (Number(current.discount) || 0);
    const persons = Math.max(1, Number(current.persons) || 1);
    const daysList = (current.days || []).map(d => `* ${d.day}: ${d.title || 'Itinerary'}`).join('\n');
    text = [
      `*PAVAN TOURS & TRAVELS* - _Dream It, Plan It, Live It_`,
      `Dear *${guest}*,`,
      `Greetings! Here is your tour quotation:`,
      ``,
      `*Package:* *${current.title}* (${current.duration || ''})`,
      current.departureDate ? `*Date:* ${formatTravelDate(current.departureDate)}` : '',
      current.pickupDrop ? `*Pickup/Drop:* ${current.pickupDrop}` : '',
      current.transport ? `*Transport:* ${current.transport}` : '',
      current.mealPlan ? `*Meals:* ${current.mealPlan}` : '',
      `*Rate:* ${money(current.includeCost ? totalPer : base)} / person${current.includeCost ? ` (Group Total for ${persons}: ${money(totalPer * persons)})` : ''}`,
      ``,
      `*Short Itinerary:*`,
      daysList,
      ``,
      `*Contact:* 9909900089 / 9913190089 / 99257 01525`,
      `*Address:* 205, Sunrise Mall, Mansi Circle, Ahmedabad 380015`
    ].filter(Boolean).join('\n');
  }
  $('#waPhone').value = phone || current?.guestPhone || '';
  $('#waText').value = text || '';
  if ($('#waPdfStatus')) $('#waPdfStatus').textContent = waPdfTarget ? `Ready to attach PDF: ${waPdfTarget.filename}` : '';
  $('#whatsappModal').classList.remove('hidden');
}

function openBankModal() {
  $('#bkAccountName').value = bankDetails.accountName || 'PAVAN TOURS & TRAVELS';
  $('#bkBankName').value = bankDetails.bankName || '';
  $('#bkAccountNo').value = bankDetails.accountNo || '';
  $('#bkIfsc').value = bankDetails.ifsc || '';
  $('#bkUpiId').value = bankDetails.upiId || '';
  $('#bankModal').classList.remove('hidden');
}

