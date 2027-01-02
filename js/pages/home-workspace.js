function renderHome() {
  const grid = $('#packageGrid');
  const all = allPackages();
  const q = homeSearch.trim().toLowerCase();
  const list = all.filter(p => {
    const isCust = isCustomPackage(p.id);
    if (homeFilter === 'curated' && isCust) return false;
    if (homeFilter === 'custom' && !isCust) return false;
    if (homeFilter === 'short' && (nightsCount(p.duration) < 1 || nightsCount(p.duration) > 4)) return false;
    if (homeFilter === 'long' && nightsCount(p.duration) < 5) return false;
    if (!q) return true;
    return [p.title, p.route, p.pickupDrop, p.duration, p.highlights].join(' ').toLowerCase().includes(q);
  });

  $('#packageCount').textContent = `${list.length} of ${all.length} tour packages · click any poster to build a guest itinerary`;
  grid.innerHTML = list.map(p => `
    <article class="package-card" role="button" tabindex="0" data-package="${safe(p.id)}" style="--card-image:url('${safe(p.image || '')}')">
      <div class="card-top">
        <span class="card-logo">
          <img src="${LOGO_URL}" alt="Pavan Tours" onerror="this.hidden=true">
          <span>Pavan Tours & Travels</span>
        </span>
        <div class="card-badges">
          ${isCustomPackage(p.id) ? '<span class="card-custom-badge">Custom</span>' : ''}
          <span class="card-duration">${safe(p.duration || 'Custom Tour')}</span>
        </div>
      </div>
      <div class="card-info">
        <h3>${safe(p.title || 'Untitled Journey')}</h3>
        <p>${safe(p.route || p.pickupDrop || 'Custom route')}</p>
        <div class="card-meta">
          ${p.departureDate ? `<span>📅 ${safe(p.departureDate)}</span>` : ''}
          ${p.transport ? `<span>🚌 ${safe(p.transport)}</span>` : ''}
        </div>
        <div class="card-bottom">
          <span class="card-price">Starting <strong>${money(p.basePrice)}</strong> <span>/ person</span></span>
          <div class="card-actions-row">
            <button type="button" class="card-dup-btn" data-dup="${safe(p.id)}" title="Create editable copy">Duplicate</button>
            <span class="card-open">Build Itinerary →</span>
          </div>
        </div>
      </div>
    </article>
  `).join('') || '<div class="home-empty">No matching packages found. Try clearing the search/filter or click "+ New Package".</div>';

  grid.querySelectorAll('[data-dup]').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      duplicatePackage(btn.dataset.dup);
    });
  });

  grid.querySelectorAll('[data-package]').forEach(card => {
    card.addEventListener('click', () => openPackage(card.dataset.package));
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openPackage(card.dataset.package);
      }
    });
  });
}

function duplicatePackage(id) {
  const source = drafts[id] || allPackages().find(p => p.id === id);
  if (!source) return;
  const copy = clone(source);
  copy.id = 'custom-' + Date.now();
  copy.title = `${copy.title || 'Journey'} (Copy)`;
  customPackages.push(copy);
  localStorage.setItem(keyCustom, JSON.stringify(customPackages));
  apiFetch('/api/packages', { method: 'POST', body: JSON.stringify(copy) });
  renderHome();
  openPackage(copy.id);
}

function openPackage(id) {
  selectedId = id;
  const source = drafts[id] || allPackages().find(p => p.id === id);
  if (!source) return;
  current = clone(source);
  showView('workspace');
  renderEditor();
  renderDocument();
}

function customTemplate() {
  const id = 'custom-' + Date.now();
  return {
    id,
    title: 'New Custom Journey',
    duration: '3N / 4D',
    basePrice: 10000,
    departureDate: '',
    persons: 2,
    pickupDrop: 'Ahmedabad / Ahmedabad',
    transport: 'AC Vehicle',
    mealPlan: 'Breakfast & Dinner',
    rooms: '1 Room',
    hotels: 'Deluxe Hotel',
    route: '',
    image: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1100&q=82',
    days: [{ day: 'Day 01', title: 'Arrival & Sightseeing', description: '' }],
    inclusions: ['Hotel accommodation as per itinerary.', 'Breakfast & Dinner.', 'All sightseeing & transfers by AC vehicle.'],
    exclusions: ['Train / Flight tickets.', 'Monument entry fees & personal expenses.'],
    remarks: ['Rates are subject to availability at the time of booking.'],
    rules: ['Valid Government Photo ID is mandatory for all guests.'],
    cancellation: ['Cancellation charges apply as per company policy.'],
    highlights: ''
  };
}

function openNew() {
  const p = customTemplate();
  customPackages.push(p);
  localStorage.setItem(keyCustom, JSON.stringify(customPackages));
  apiFetch('/api/packages', { method: 'POST', body: JSON.stringify(p) });
  renderHome();
  openPackage(p.id);
}


function renderEditor() {
  const editor = $('#editorPanel');
  const custom = isCustomPackage(selectedId);
  editor.innerHTML = `
    <div class="editor-head">
      <h2>Itinerary Editor</h2>
      <button type="button" class="back-link" id="resetOriginal" title="Restore this package's original details">↺ Reset to Original</button>
    </div>

    <div class="guest-spotlight">
      <label for="guestName">Guest Name (Instant Quotation)</label>
      <input id="guestName" data-field="guestName" value="${safe(current.guestName || '')}" placeholder="e.g. Jagatbhai Makwana" autocomplete="name">
      <div style="margin-top:8px;">
        <label for="guestPhone">Guest Mobile / WhatsApp (Optional)</label>
        <input id="guestPhone" data-field="guestPhone" type="tel" value="${safe(current.guestPhone || '')}" placeholder="e.g. 919876543210">
      </div>
      <small>Type the guest name to immediately personalize the itinerary & PDF.</small>
    </div>

    <div class="editor-toolbar">
      <button type="button" class="button button-dark button-small" id="saveDraftBtn">Save Draft</button>
      <button type="button" class="button button-quiet button-small" id="removePackage">${custom ? 'Delete Custom' : 'Clear Draft'}</button>
    </div>

    <fieldset class="fieldset">
      <legend>Package Overview</legend>
      <div class="form-grid">
        ${field('title', 'Package Title', current.title, { span: true })}
        ${field('duration', 'Duration', current.duration)}
        ${field('departureDate', 'Travel Date', current.departureDate, { type: 'date' })}
        ${field('basePrice', 'Base Price / Person (₹)', current.basePrice, { type: 'number', min: 0 })}
        ${field('persons', 'No. of Persons', current.persons, { type: 'number', min: 1 })}
        ${field('rooms', 'Rooms', current.rooms)}
        ${field('pickupDrop', 'Pickup / Drop', current.pickupDrop)}
        ${field('transport', 'Transport Type', current.transport)}
        ${field('mealPlan', 'Meal Plan', current.mealPlan)}
        ${field('hotels', 'Hotels', current.hotels, { textarea: true, span: true })}
        ${field('route', 'Route / Destinations', current.route, { textarea: true, span: true })}
        ${field('highlights', 'Tour Highlights', current.highlights, { textarea: true, span: true })}
        ${field('specialNote', 'Special Note / ખાસ નોંધ (Optional)', current.specialNote || '', { textarea: true, span: true })}
        ${current.sharingOptions !== undefined ? field('sharingOptions', 'Sharing Options', current.sharingOptions, { textarea: true, span: true }) : ''}
      </div>
    </fieldset>

    <fieldset class="fieldset">
      <legend>Bill / Cost Breakdown (Optional)</legend>
      <div class="switch-row" style="border-top:0;padding-top:4px;">
        <span>
          <strong>Add Bill to Itinerary & PDF</strong>
          <small>Includes package, train and flight costs with per-person and group totals</small>
        </span>
        <input class="switch" type="checkbox" id="costToggle" ${current.includeCost ? 'checked' : ''} aria-label="Include cost calculation">
      </div>
      <div id="costInputs" class="${current.includeCost ? '' : 'hidden'}">
        <div class="cost-fields">
          ${field('trainCost', 'Train Ticket / Person (₹)', current.trainCost || 0, { type: 'number', min: 0 })}
          ${field('flightCost', 'Flight Ticket / Person (₹)', current.flightCost || 0, { type: 'number', min: 0 })}
          ${field('extraCost', 'Extra Add-ons / Person (₹)', current.extraCost || 0, { type: 'number', min: 0 })}
          ${field('discount', 'Discount / Person (₹)', current.discount || 0, { type: 'number', min: 0 })}
          ${field('gstPercent', 'GST (%)', current.gstPercent || 0, { type: 'number', min: 0, step: '0.5' })}
          ${field('advancePaid', 'Advance Paid (₹)', current.advancePaid || 0, { type: 'number', min: 0 })}
        </div>
      </div>
      <div class="switch-row">
        <span>
          <strong>Include Bank & UPI QR in PDF</strong>
          <small>Shows agency bank details & scannable UPI QR</small>
        </span>
        <input class="switch" type="checkbox" id="bankQrToggle" ${current.includeBankQr ? 'checked' : ''} aria-label="Include bank and UPI QR">
      </div>
      <button type="button" class="button button-quiet button-small" id="editBankInline" style="width:100%;margin-bottom:4px;">🏦 Edit Bank / UPI Details</button>
    </fieldset>

    <fieldset class="fieldset">
      <legend>Day-Wise Itinerary</legend>
      <div id="dayEditors">${(current.days || []).map((d, i) => dayEditor(d, i)).join('')}</div>
      <button type="button" class="add-day" id="addDay">＋ Add Day</button>
    </fieldset>

    ${['inclusions', 'exclusions', 'remarks', 'rules', 'cancellation'].map(k => `
      <fieldset class="fieldset">
        <legend>${({ inclusions: 'Inclusions', exclusions: 'Exclusions', remarks: 'Remarks', rules: 'Rules & Regulations', cancellation: 'Cancellation Policy' })[k]}</legend>
        <div class="field">
          <textarea data-list="${k}" aria-label="${k}" placeholder="One item per line">${safe((current[k] || []).join('\n'))}</textarea>
        </div>
        <div class="switch-row">
          <span><strong>Show in Itinerary & PDF</strong><small>Toggle visibility of this section</small></span>
          <input class="switch" type="checkbox" data-show="${k}" ${current.show?.[k] !== false ? 'checked' : ''} aria-label="Show ${k}">
        </div>
      </fieldset>
    `).join('')}

    <div class="field" style="margin-top:15px">
      ${field('image', 'Poster Image URL', current.image, { span: true })}
      <div style="display:flex;gap:8px;align-items:center;">
        <input type="file" id="posterPhotoUpload" accept="image/*" hidden>
        <button type="button" class="button button-quiet button-small" id="uploadPosterBtn" style="width:100%;">📷 Upload Poster Photo from Device</button>
      </div>
    </div>
  `;

  editor.querySelectorAll('[data-field]').forEach(el => el.addEventListener('input', () => {
    let value = el.type === 'number' ? Number(el.value) : el.value;
    if (el.dataset.field === 'persons') value = Math.max(1, Number(value) || 1);
    current[el.dataset.field] = value;
    saveDraft();
    renderDocument();
  }));

  editor.querySelectorAll('[data-list]').forEach(el => el.addEventListener('input', () => {
    current[el.dataset.list] = lines(el.value);
    saveDraft();
    renderDocument();
  }));

  editor.querySelectorAll('[data-show]').forEach(el => el.addEventListener('change', () => {
    current.show = current.show || {};
    current.show[el.dataset.show] = el.checked;
    saveDraft();
    renderDocument();
  }));

  $('#costToggle').addEventListener('change', e => {
    current.includeCost = e.target.checked;
    $('#costInputs').classList.toggle('hidden', !e.target.checked);
    saveDraft();
    renderDocument();
  });

  $('#bankQrToggle')?.addEventListener('change', e => {
    current.includeBankQr = e.target.checked;
    saveDraft();
    renderDocument();
  });

  $('#editBankInline')?.addEventListener('click', openBankModal);

  $('#uploadPosterBtn')?.addEventListener('click', () => $('#posterPhotoUpload').click());
  $('#posterPhotoUpload')?.addEventListener('change', e => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 900;
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        current.image = canvas.toDataURL('image/jpeg', 0.82);
        saveDraft();
        renderEditor();
        renderHome();
        $('#savedStatus').textContent = 'Poster photo updated';
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  $('#addDay').addEventListener('click', () => {
    current.days.push({ day: `Day ${String(current.days.length + 1).padStart(2, '0')}`, title: '', description: '' });
    saveDraft();
    renderEditor();
    renderDocument();
  });

  $('#dayEditors').addEventListener('input', e => {
    const box = e.target.closest('[data-day-index]');
    if (!box) return;
    const d = current.days[Number(box.dataset.dayIndex)];
    if (e.target.dataset.dayKey) d[e.target.dataset.dayKey] = e.target.value;
    saveDraft();
    renderDocument();
  });

  let pointerDrag = null;

  $('#dayEditors').addEventListener('pointerdown', e => {
    const handle = e.target.closest('.drag-handle');
    const box = handle?.closest('.day-editor');
    if (!box || e.pointerType === 'mouse') return;
    pointerDrag = { pointerId: e.pointerId, from: Number(box.dataset.dayIndex) };
    box.classList.add('dragging');
    e.preventDefault();
  });

  $('#dayEditors').addEventListener('pointermove', e => {
    if (!pointerDrag || pointerDrag.pointerId !== e.pointerId) return;
    e.preventDefault();
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('.day-editor');
    $('#dayEditors').querySelectorAll('.drop-before, .drop-after').forEach(el => el.classList.remove('drop-before', 'drop-after'));
    if (!target || Number(target.dataset.dayIndex) === pointerDrag.from) return;
    const rect = target.getBoundingClientRect();
    const after = e.clientY >= rect.top + rect.height / 2;
    target.classList.add(after ? 'drop-after' : 'drop-before');
  });

  const finishPointerDrag = e => {
    if (!pointerDrag || pointerDrag.pointerId !== e.pointerId) return;
    const from = pointerDrag.from;
    const target = document.elementFromPoint(e.clientX, e.clientY)?.closest('.day-editor');
    const rect = target?.getBoundingClientRect();
    const after = rect ? e.clientY >= rect.top + rect.height / 2 : false;
    pointerDrag = null;
    $('#dayEditors').querySelectorAll('.dragging, .drop-before, .drop-after').forEach(el => {
      el.classList.remove('dragging', 'drop-before', 'drop-after');
    });
    if (target) reorderDay(from, Number(target.dataset.dayIndex), after);
  };

  $('#dayEditors').addEventListener('pointerup', finishPointerDrag);
  $('#dayEditors').addEventListener('pointercancel', finishPointerDrag);

  $('#dayEditors').addEventListener('dragstart', e => {
    const handle = e.target.closest('.drag-handle');
    const box = handle?.closest('.day-editor');
    if (!box) return;
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', box.dataset.dayIndex);
    box.classList.add('dragging');
  });

  $('#dayEditors').addEventListener('dragover', e => {
    const target = e.target.closest('.day-editor');
    if (!target || !e.dataTransfer.types.includes('text/plain')) return;
    e.preventDefault();
    const rect = target.getBoundingClientRect();
    const after = e.clientY >= rect.top + rect.height / 2;
    target.classList.toggle('drop-before', !after);
    target.classList.toggle('drop-after', after);
  });

  $('#dayEditors').addEventListener('drop', e => {
    const target = e.target.closest('.day-editor');
    if (!target) return;
    e.preventDefault();
    const from = Number(e.dataTransfer.getData('text/plain'));
    const targetIndex = Number(target.dataset.dayIndex);
    const rect = target.getBoundingClientRect();
    const after = e.clientY >= rect.top + rect.height / 2;
    reorderDay(from, targetIndex, after);
  });

  $('#dayEditors').addEventListener('dragend', () => {
    $('#dayEditors').querySelectorAll('.dragging, .drop-before, .drop-after').forEach(el => {
      el.classList.remove('dragging', 'drop-before', 'drop-after');
    });
  });

  $('#dayEditors').addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const i = Number(btn.dataset.index);
    const action = btn.dataset.action;
    if (action === 'delete') current.days.splice(i, 1);
    if (action === 'up' && i > 0) [current.days[i - 1], current.days[i]] = [current.days[i], current.days[i - 1]];
    if (action === 'down' && i < current.days.length - 1) [current.days[i + 1], current.days[i]] = [current.days[i], current.days[i + 1]];
    saveDraft();
    renderEditor();
    renderDocument();
  });

  $('#saveDraftBtn').addEventListener('click', () => {
    saveDraft();
    $('#savedStatus').textContent = 'Draft saved just now';
  });

  $('#resetOriginal').addEventListener('click', () => {
    if (!confirm('Reset all edits for this package back to its original details?')) return;
    const original = packages.find(p => p.id === selectedId) || customPackages.find(p => p.id === selectedId);
    current = clone(original);
    delete drafts[selectedId];
    localStorage.setItem(keyDraft, JSON.stringify(drafts));
    apiFetch(`/api/drafts/${encodeURIComponent(selectedId)}`, { method: 'DELETE' });
    renderEditor();
    renderDocument();
    $('#savedStatus').textContent = 'Reset to original package';
  });

  $('#removePackage').addEventListener('click', () => {
    if (custom) {
      if (!confirm('Delete this custom package and its saved draft?')) return;
      customPackages = customPackages.filter(p => p.id !== selectedId);
      localStorage.setItem(keyCustom, JSON.stringify(customPackages));
      delete drafts[selectedId];
      localStorage.setItem(keyDraft, JSON.stringify(drafts));
      apiFetch(`/api/packages/${encodeURIComponent(selectedId)}`, { method: 'DELETE' });
      apiFetch(`/api/drafts/${encodeURIComponent(selectedId)}`, { method: 'DELETE' });
      backHome();
    } else {
      if (!confirm('Clear your saved draft edits for this package?')) return;
      delete drafts[selectedId];
      localStorage.setItem(keyDraft, JSON.stringify(drafts));
      apiFetch(`/api/drafts/${encodeURIComponent(selectedId)}`, { method: 'DELETE' });
      current = clone(packages.find(p => p.id === selectedId));
      renderEditor();
      renderDocument();
      $('#savedStatus').textContent = 'Draft cleared';
    }
  });
}

function listSection(title, key) {
  const items = current[key] || [];
  if (current.show?.[key] === false || !items.length) return '';
  return `
    <section class="doc-section">
      <h3>${safe(title)}</h3>
      <ul class="detail-list">${items.map(x => `<li>${safe(x)}</li>`).join('')}</ul>
    </section>`;
}

function renderDocument() {
  if (!current) return;
  const guest = (current.guestName || '').trim();
  const rows = [
    ['Guest Name', guest || 'Valued Guest'],
    ['Package Name', current.title],
    ['Duration', current.duration],
    ['Travel Date', formatTravelDate(current.departureDate)],
    ['No. of Persons', current.persons],
    ['Pickup / Drop', current.pickupDrop],
    ['Transport Type', current.transport],
    ['Meal Plan', current.mealPlan],
    ['No. of Rooms', current.rooms],
    ['Hotels', current.hotels],
    ['Route', current.route]
  ];
  const base = Number(current.basePrice) || 0;
  const train = Number(current.trainCost) || 0;
  const flight = Number(current.flightCost) || 0;
  const extra = Number(current.extraCost) || 0;
  const discount = Number(current.discount) || 0;
  const gstPercent = Math.max(0, Number(current.gstPercent) || 0);
  const advancePaid = Math.max(0, Number(current.advancePaid) || 0);
  const persons = Math.max(1, Number(current.persons) || 1);
  const totalPerPerson = base + train + flight + extra - discount;
  const subtotalGroup = totalPerPerson * persons;
  const gstAmount = Math.round((subtotalGroup * gstPercent) / 100);
  const grandTotal = subtotalGroup + gstAmount;
  const balanceDue = Math.max(0, grandTotal - advancePaid);

  const costSection = current.includeCost ? `
    <section class="doc-section">
      <h3>Cost Calculation & Billing Breakdown</h3>
      <table class="cost-table">
        <thead>
          <tr><th>Cost Component (Per Person)</th><th>Amount</th></tr>
        </thead>
        <tbody>
          <tr><td>Base Package Price</td><td>${money(base)}</td></tr>
          <tr><td>Train Ticket Cost</td><td>${money(train)}</td></tr>
          <tr><td>Flight Ticket Cost</td><td>${money(flight)}</td></tr>
          ${extra > 0 ? `<tr><td>Extra Add-ons</td><td>${money(extra)}</td></tr>` : ''}
          ${discount > 0 ? `<tr><td>Discount</td><td>− ${money(discount)}</td></tr>` : ''}
          <tr class="cost-total"><td>Total Bill Per Person</td><td>${money(totalPerPerson)}</td></tr>
          <tr class="cost-total"><td>Subtotal (${persons} ${persons === 1 ? 'Person' : 'Persons'})</td><td>${money(subtotalGroup)}</td></tr>
          ${gstPercent > 0 ? `<tr><td>GST (${gstPercent}%)</td><td>${money(gstAmount)}</td></tr>` : ''}
          ${gstPercent > 0 ? `<tr class="cost-total"><td>Grand Total (Incl. GST)</td><td>${money(grandTotal)}</td></tr>` : ''}
          ${advancePaid > 0 ? `<tr><td>Advance Paid</td><td>− ${money(advancePaid)}</td></tr><tr class="cost-total"><td>Balance Due</td><td>${money(balanceDue)}</td></tr>` : ''}
        </tbody>
      </table>
      <p class="cost-note">Per-person and group totals are calculated automatically based on the selected package and add-ons.</p>
    </section>` : '';

  const bankSection = current.includeBankQr ? bankQrMarkup(current.includeCost ? balanceDue : 0, 'docUpiQr') : '';

  const sharingRow = current.sharingOptions
    ? `<tr><th>Sharing Options</th><td>${safe(current.sharingOptions).replace(/\n/g, '<br>')}</td></tr>`
    : '';

  const specialNoteSection = (current.specialNote || '').trim()
    ? `<section class="doc-section"><h3>Special Note / ખાસ નોંધ</h3><div class="special-note-box">${safe(current.specialNote)}</div></section>`
    : '';

  $('#printDocument').innerHTML = `
    <header class="print-head">
      <div class="print-head-left">
        <img src="${LOGO_URL}" alt="Pavan Tours & Travels logo" onerror="this.hidden=true;this.nextElementSibling.hidden=false">
        <div class="print-mark" hidden>P</div>
        <div class="print-brand">
          <h2>PAVAN TOURS & TRAVELS</h2>
          <p>Ahmedabad · Gujarat · India</p>
          <p class="tagline">Dream It, Plan It, Live It</p>
        </div>
      </div>
      <div class="print-head-right">
        <strong>Tour Quotation & Itinerary</strong>
        <span>+91 9909900089 / 9913190089</span><br>
        <span>+91 99257 01525</span>
      </div>
    </header>

    <h1 class="print-title">${safe(current.title || 'Travel Itinerary')}</h1>
    <p class="print-subtitle">${safe(current.duration || '')}${current.departureDate ? ` · ${safe(formatTravelDate(current.departureDate))}` : ''}</p>

    <div class="greeting">
      Dear Sir/ma'am,${guest ? `<br><strong>${safe(guest)}</strong>` : ''}<br>
      Greetings from <strong>Pavan Tours & Travels</strong> ("Dream It, Plan It, Live It"). Please find below your customized tour itinerary and package details.
    </div>

    <section class="doc-section">
      <h3>Package Overview</h3>
      <table class="overview-table">
        <tbody>
          ${rows.map(([k, v]) => v !== undefined && v !== '' ? `<tr><th>${k}</th><td>${safe(v).replace(/\n/g, '<br>')}</td></tr>` : '').join('')}
          ${sharingRow}
          <tr><th>Package Rate</th><td><strong>${money(base)}/- per person</strong></td></tr>
        </tbody>
      </table>
    </section>

    ${current.highlights ? `<section class="doc-section"><h3>Tour Highlights</h3><p style="font-size:12.5px;margin:0">${safe(current.highlights)}</p></section>` : ''}

    <section class="doc-section">
      <h3>Short Day-Wise Itinerary</h3>
      <table class="overview-table">
        <tbody>
          ${(current.days || []).map((d, index) => `<tr><th>${safe(d.day)}${itineraryDateMarkup(current.departureDate, index)}</th><td>${safe(d.title || 'Itinerary')}</td></tr>`).join('')}
        </tbody>
      </table>
    </section>

    <section class="doc-section">
      <h3>Detailed Day-Wise Itinerary</h3>
      ${(current.days || []).map((d, index) => `
        <div class="day-row">
          <div class="day-number">${safe(d.day)}${itineraryDateMarkup(current.departureDate, index)}</div>
          <div class="day-copy">
            <h4>${safe(d.title || 'Itinerary')}</h4>
            <p>${safe(d.description || 'Details to be confirmed.')}</p>
          </div>
        </div>
      `).join('')}
    </section>

    ${costSection}
    ${specialNoteSection}
    ${listSection('Inclusions', 'inclusions')}
    ${listSection('Exclusions', 'exclusions')}
    ${listSection('Remarks', 'remarks')}
    ${listSection('Rules & Regulations', 'rules')}
    ${listSection('Cancellation Policy', 'cancellation')}
    ${bankSection}

    <footer class="doc-footer">
      <strong>PAVAN TOURS & TRAVELS</strong> · <em>Dream It, Plan It, Live It</em><br>
      205, Sunrise Mall, Nr. Swaminarayan Mandir, Mansi Circle, Judges Bunglow Road, Ahmedabad 380015<br>
      Contact: 9909900089 / 9913190089 / 99257 01525
    </footer>
  `;
  if (current.includeBankQr) {
    renderUpiQr('docUpiQr', current.includeCost ? balanceDue : 0);
  }
}

function bankQrMarkup(amount, qrId) {
  const hasAny = bankDetails.bankName || bankDetails.accountNo || bankDetails.upiId;
  return `
    <section class="bank-upi-box">
      <div class="bank-upi-info">
        <strong>Payment & Bank Details — ${safe(bankDetails.accountName || 'PAVAN TOURS & TRAVELS')}</strong><br>
        ${bankDetails.bankName ? `Bank: ${safe(bankDetails.bankName)}<br>` : ''}
        ${bankDetails.accountNo ? `A/C No: ${safe(bankDetails.accountNo)}${bankDetails.ifsc ? ` · IFSC: ${safe(bankDetails.ifsc)}` : ''}<br>` : ''}
        ${bankDetails.upiId ? `UPI ID: <strong>${safe(bankDetails.upiId)}</strong>` : (!hasAny ? 'Click "Edit Bank / UPI Details" to add your bank account & UPI ID.' : '')}
      </div>
      ${bankDetails.upiId ? `<div class="qr-box"><div id="${qrId}"></div><small>Scan to Pay via UPI</small></div>` : ''}
    </section>`;
}

function renderUpiQr(containerId, amount) {
  const box = document.getElementById(containerId);
  if (!box || !bankDetails.upiId || !window.QRCode) return;
  box.innerHTML = '';
  const amtParam = amount > 0 ? `&am=${amount}` : '';
  const upiUrl = `upi://pay?pa=${encodeURIComponent(bankDetails.upiId)}&pn=${encodeURIComponent(bankDetails.accountName || 'Pavan Tours & Travels')}${amtParam}&cu=INR`;
  new window.QRCode(box, { text: upiUrl, width: 78, height: 78, correctLevel: window.QRCode.CorrectLevel.M });
}

function pdfFileName() {
  const clean = s => (s || '').trim().replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '');
  const pkg = clean(current?.title || 'Itinerary');
  const guest = clean(current?.guestName || 'Guest');
  return `Pavan_Tours_${pkg}_${guest}.pdf`;
}


function backHome() {
  if (selectedId) {
    delete drafts[selectedId];
    localStorage.setItem(keyDraft, JSON.stringify(drafts));
  }
  current = null;
  selectedId = null;
  showView('home');
  renderHome();
}

let waPdfTarget = null;

function currentFinancials() {
  if (!current) return { totalPerPerson: 0, grandTotal: 0, advancePaid: 0, balanceDue: 0 };
  const base = Number(current.basePrice) || 0;
  const train = Number(current.trainCost) || 0;
  const flight = Number(current.flightCost) || 0;
  const extra = Number(current.extraCost) || 0;
  const discount = Number(current.discount) || 0;
  const gstPercent = Math.max(0, Number(current.gstPercent) || 0);
  const advancePaid = Math.max(0, Number(current.advancePaid) || 0);
  const persons = Math.max(1, Number(current.persons) || 1);
  const totalPerPerson = base + train + flight + extra - discount;
  const subtotal = totalPerPerson * persons;
  const gstAmount = Math.round((subtotal * gstPercent) / 100);
  const grandTotal = subtotal + gstAmount;
  return { totalPerPerson, grandTotal, advancePaid, balanceDue: Math.max(0, grandTotal - advancePaid) };
}

function saveCurrentQuotation(opts = {}) {
  if (!current) return;
  const fin = currentFinancials();
  const guestName = (current.guestName || '').trim() || 'Valued Guest';
  const entry = {
    id: current._quotationId || ('q-' + Date.now()),
    packageId: selectedId,
    packageTitle: current.title || 'Untitled Tour',
    guestName,
    guestPhone: (current.guestPhone || '').trim(),
    departureDate: current.departureDate || '',
    persons: Math.max(1, Number(current.persons) || 1),
    totalAmount: current.includeCost ? fin.grandTotal : (Number(current.basePrice) || 0) * Math.max(1, Number(current.persons) || 1),
    status: current._quotationStatus || 'Inquiry',
    savedAt: new Date().toLocaleDateString('en-IN'),
    snapshot: clone(current)
  };
  current._quotationId = entry.id;
  const idx = savedQuotations.findIndex(q => q.id === entry.id);
  if (idx >= 0) savedQuotations[idx] = entry;
  else savedQuotations.unshift(entry);
  localStorage.setItem(keyQuotations, JSON.stringify(savedQuotations));
  apiFetch('/api/quotations', { method: 'POST', body: JSON.stringify(entry) });
  if (!opts.silent && $('#savedStatus')) {
    $('#savedStatus').textContent = `Saved itinerary for ${entry.guestName}`;
  }
}

