const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');

const PORT = Number(process.env.PORT || 4173);
const HOST = '127.0.0.1';
const ROOT_DIR = __dirname;

// Load .env if present
try {
  const envPath = path.join(ROOT_DIR, '.env');
  if (fs.existsSync(envPath)) {
    fs.readFileSync(envPath, 'utf8').split(/\r?\n/).forEach(line => {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) {
        process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
      }
    });
  }
} catch { }

let tidbPool = null;
let activeDbLabel = 'TiDB Cloud';

async function initDatabase() {
  const host = (process.env.TIDB_HOST || '').trim();
  const port = Number(process.env.TIDB_PORT || 4000);
  const user = (process.env.TIDB_USER || '').trim();
  const password = (process.env.TIDB_PASSWORD || '').trim();
  const database = (process.env.TIDB_DATABASE || 'pavan_tours').trim();

  if (!host || !user || !password) {
    throw new Error('Missing TIDB_HOST, TIDB_USER, or TIDB_PASSWORD in .env');
  }

  const bootstrap = await mysql.createConnection({
    host,
    port,
    user,
    password,
    ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true }
  });
  await bootstrap.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
  await bootstrap.end();

  tidbPool = mysql.createPool({
    host,
    port,
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 5,
    ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true }
  });

  const ddl = [
    `CREATE TABLE IF NOT EXISTS custom_packages (
      id VARCHAR(120) PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      data LONGTEXT NOT NULL,
      updated_at VARCHAR(40) NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS drafts (
      package_id VARCHAR(120) PRIMARY KEY,
      data LONGTEXT NOT NULL,
      updated_at VARCHAR(40) NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS quotations (
      id VARCHAR(120) PRIMARY KEY,
      guest_name VARCHAR(255),
      package_title VARCHAR(255),
      status VARCHAR(60),
      total_amount DOUBLE DEFAULT 0,
      data LONGTEXT NOT NULL,
      created_at VARCHAR(40) NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS receipts (
      id VARCHAR(120) PRIMARY KEY,
      receipt_no VARCHAR(80),
      guest_name VARCHAR(255),
      package_title VARCHAR(255),
      total_amount DOUBLE DEFAULT 0,
      advance_paid DOUBLE DEFAULT 0,
      pending_amount DOUBLE DEFAULT 0,
      booking_date VARCHAR(40),
      data LONGTEXT NOT NULL,
      created_at VARCHAR(40) NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS passengers (
      id VARCHAR(120) PRIMARY KEY,
      full_name VARCHAR(255) NOT NULL,
      mobile VARCHAR(40),
      city VARCHAR(120),
      group_name VARCHAR(255),
      package_title VARCHAR(255),
      travel_date VARCHAR(80),
      booking_date VARCHAR(40),
      data LONGTEXT NOT NULL,
      updated_at VARCHAR(40) NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS settings (
      \`key\` VARCHAR(120) PRIMARY KEY,
      value LONGTEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS drive_files (
      id VARCHAR(120) PRIMARY KEY,
      drive_file_id VARCHAR(255),
      file_name VARCHAR(255) NOT NULL,
      folder VARCHAR(120) NOT NULL,
      mime_type VARCHAR(120),
      drive_url TEXT NOT NULL,
      record_type VARCHAR(80),
      guest_name VARCHAR(255),
      package_title VARCHAR(255),
      travel_date VARCHAR(80),
      amount DOUBLE DEFAULT 0,
      created_at VARCHAR(40) NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS seat_maps (
      map_key VARCHAR(255) PRIMARY KEY,
      tour_name VARCHAR(255),
      travel_date VARCHAR(80),
      data LONGTEXT NOT NULL,
      updated_at VARCHAR(40) NOT NULL
    )`
  ];
  for (const stmt of ddl) await tidbPool.query(stmt);
  activeDbLabel = `TiDB Cloud (${database})`;
  console.log(`Connected to TiDB Cloud database: ${database} @ ${host}:${port}`);
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8'
};

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(payload));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > 25 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try { resolve(JSON.parse(raw)); } catch { reject(new Error('Invalid JSON')); }
    });
    req.on('error', reject);
  });
}

async function getSetting(key) {
  const [rows] = await tidbPool.query('SELECT value FROM settings WHERE `key` = ?', [key]);
  return rows[0]?.value || '';
}

async function setSetting(key, value) {
  await tidbPool.query(
    'INSERT INTO settings (`key`, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)',
    [key, String(value)]
  );
}

async function getAllState() {
  const [pkgRows] = await tidbPool.query('SELECT data FROM custom_packages ORDER BY updated_at ASC');
  const [draftRows] = await tidbPool.query('SELECT package_id, data FROM drafts');
  const [quoteRows] = await tidbPool.query('SELECT data FROM quotations ORDER BY created_at DESC');
  const [rcptRows] = await tidbPool.query('SELECT data FROM receipts ORDER BY created_at DESC');
  const [paxRows] = await tidbPool.query('SELECT data FROM passengers ORDER BY updated_at ASC');
  const [drvRows] = await tidbPool.query('SELECT * FROM drive_files ORDER BY created_at DESC');
  const [smapRows] = await tidbPool.query('SELECT map_key, data FROM seat_maps');
  const bankRaw = await getSetting('bankDetails');
  const driveRaw = await getSetting('driveWebhookUrl');
  const drafts = {};
  for (const r of draftRows) drafts[r.package_id] = JSON.parse(r.data);
  const seatMaps = {};
  for (const r of smapRows) seatMaps[r.map_key] = JSON.parse(r.data);
  return {
    dbLabel: activeDbLabel,
    customPackages: pkgRows.map(r => JSON.parse(r.data)),
    drafts,
    savedQuotations: quoteRows.map(r => JSON.parse(r.data)),
    savedReceipts: rcptRows.map(r => JSON.parse(r.data)),
    passengersList: paxRows.map(r => JSON.parse(r.data)),
    bankDetails: bankRaw ? JSON.parse(bankRaw) : null,
    driveWebhookUrl: driveRaw || (process.env.GOOGLE_DRIVE_WEBHOOK_URL || ''),
    driveFiles: drvRows,
    seatMaps
  };
}

async function upsertPackage(pkg) {
  const now = new Date().toISOString();
  await tidbPool.query(
    'INSERT INTO custom_packages (id, title, data, updated_at) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE title = VALUES(title), data = VALUES(data), updated_at = VALUES(updated_at)',
    [String(pkg.id), String(pkg.title || 'Untitled'), JSON.stringify(pkg), now]
  );
}

async function upsertDraft(packageId, draft) {
  const now = new Date().toISOString();
  await tidbPool.query(
    'INSERT INTO drafts (package_id, data, updated_at) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE data = VALUES(data), updated_at = VALUES(updated_at)',
    [String(packageId), JSON.stringify(draft), now]
  );
}

async function upsertQuotation(q) {
  const now = new Date().toISOString();
  await tidbPool.query(
    'INSERT INTO quotations (id, guest_name, package_title, status, total_amount, data, created_at) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE guest_name = VALUES(guest_name), package_title = VALUES(package_title), status = VALUES(status), total_amount = VALUES(total_amount), data = VALUES(data)',
    [String(q.id), String(q.guestName || ''), String(q.packageTitle || ''), String(q.status || 'Inquiry'), Number(q.totalAmount) || 0, JSON.stringify(q), now]
  );
}

async function upsertReceipt(r) {
  const now = new Date().toISOString();
  const total = Number(r.totalAmount) || 0;
  const adv = Number(r.advancePaid) || 0;
  const pending = (r.pendingAmount !== undefined && r.pendingAmount !== '') ? Math.max(0, Number(r.pendingAmount) || 0) : Math.max(0, total - adv);
  await tidbPool.query(
    'INSERT INTO receipts (id, receipt_no, guest_name, package_title, total_amount, advance_paid, pending_amount, booking_date, data, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE receipt_no = VALUES(receipt_no), guest_name = VALUES(guest_name), package_title = VALUES(package_title), total_amount = VALUES(total_amount), advance_paid = VALUES(advance_paid), pending_amount = VALUES(pending_amount), booking_date = VALUES(booking_date), data = VALUES(data)',
    [String(r.id), String(r.receiptNo || ''), String(r.guestName || ''), String(r.packageTitle || ''), total, adv, pending, String(r.bookingDate || ''), JSON.stringify(r), now]
  );
}

async function upsertPassenger(p) {
  const now = new Date().toISOString();
  await tidbPool.query(
    'INSERT INTO passengers (id, full_name, mobile, city, group_name, package_title, travel_date, booking_date, data, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE full_name = VALUES(full_name), mobile = VALUES(mobile), city = VALUES(city), group_name = VALUES(group_name), package_title = VALUES(package_title), travel_date = VALUES(travel_date), booking_date = VALUES(booking_date), data = VALUES(data), updated_at = VALUES(updated_at)',
    [String(p.id), String(p.fullName || ''), String(p.mobile || ''), String(p.city || ''), String(p.groupName || ''), String(p.packageTitle || ''), String(p.travelDate || ''), String(p.bookingDate || ''), JSON.stringify(p), now]
  );
}

async function insertDriveFile(record) {
  await tidbPool.query(
    'INSERT INTO drive_files (id, drive_file_id, file_name, folder, mime_type, drive_url, record_type, guest_name, package_title, travel_date, amount, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      record.id, record.drive_file_id, record.file_name, record.folder, record.mime_type,
      record.drive_url, record.record_type, record.guest_name, record.package_title,
      record.travel_date, record.amount, record.created_at
    ]
  );
}

async function deleteById(table, col, id) {
  await tidbPool.query(`DELETE FROM ${table} WHERE ${col} = ?`, [id]);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || '127.0.0.1'}`);
  const pathname = url.pathname;

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    return res.end();
  }

  try {
    if (pathname === '/api/health' && req.method === 'GET') {
      return sendJson(res, 200, { ok: true, db: activeDbLabel });
    }

    if (pathname === '/api/state' && req.method === 'GET') {
      return sendJson(res, 200, await getAllState());
    }

    if (pathname === '/api/packages' && req.method === 'POST') {
      const pkg = await readBody(req);
      if (!pkg?.id) return sendJson(res, 400, { error: 'Missing package id' });
      await upsertPackage(pkg);
      return sendJson(res, 200, { ok: true, id: pkg.id });
    }

    if (pathname.startsWith('/api/packages/') && req.method === 'DELETE') {
      await deleteById('custom_packages', 'id', decodeURIComponent(pathname.slice('/api/packages/'.length)));
      return sendJson(res, 200, { ok: true });
    }

    if (pathname.startsWith('/api/drafts/') && req.method === 'PUT') {
      const id = decodeURIComponent(pathname.slice('/api/drafts/'.length));
      await upsertDraft(id, await readBody(req));
      return sendJson(res, 200, { ok: true });
    }

    if (pathname.startsWith('/api/drafts/') && req.method === 'DELETE') {
      await deleteById('drafts', 'package_id', decodeURIComponent(pathname.slice('/api/drafts/'.length)));
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/quotations' && req.method === 'POST') {
      const q = await readBody(req);
      if (!q?.id) return sendJson(res, 400, { error: 'Missing quotation id' });
      await upsertQuotation(q);
      return sendJson(res, 200, { ok: true, id: q.id });
    }

    if (pathname.startsWith('/api/quotations/') && req.method === 'DELETE') {
      await deleteById('quotations', 'id', decodeURIComponent(pathname.slice('/api/quotations/'.length)));
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/receipts' && req.method === 'POST') {
      const r = await readBody(req);
      if (!r?.id) return sendJson(res, 400, { error: 'Missing receipt id' });
      await upsertReceipt(r);
      return sendJson(res, 200, { ok: true, id: r.id });
    }

    if (pathname.startsWith('/api/receipts/') && req.method === 'DELETE') {
      await deleteById('receipts', 'id', decodeURIComponent(pathname.slice('/api/receipts/'.length)));
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/passengers' && req.method === 'POST') {
      const p = await readBody(req);
      if (!p?.id) return sendJson(res, 400, { error: 'Missing passenger id' });
      await upsertPassenger(p);
      return sendJson(res, 200, { ok: true, id: p.id });
    }

    if (pathname.startsWith('/api/passengers/') && req.method === 'DELETE') {
      await deleteById('passengers', 'id', decodeURIComponent(pathname.slice('/api/passengers/'.length)));
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/settings/bank' && req.method === 'PUT') {
      await setSetting('bankDetails', JSON.stringify(await readBody(req)));
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/settings/drive' && req.method === 'PUT') {
      const body = await readBody(req);
      await setSetting('driveWebhookUrl', String(body.url || ''));
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/seatmaps' && req.method === 'PUT') {
      const body = await readBody(req);
      if (!body?.mapKey) return sendJson(res, 400, { error: 'Missing mapKey' });
      const now = new Date().toISOString();
      await tidbPool.query(
        'INSERT INTO seat_maps (map_key, tour_name, travel_date, data, updated_at) VALUES (?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE tour_name = VALUES(tour_name), travel_date = VALUES(travel_date), data = VALUES(data), updated_at = VALUES(updated_at)',
        [String(body.mapKey), String(body.tourName || ''), String(body.travelDate || ''), JSON.stringify(body.seats || {}), now]
      );
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/drive/files' && req.method === 'GET') {
      const q = (url.searchParams.get('q') || '').trim().toLowerCase();
      const folder = (url.searchParams.get('folder') || 'all').trim();
      let [rows] = await tidbPool.query('SELECT * FROM drive_files ORDER BY created_at DESC');
      if (folder && folder !== 'all') rows = rows.filter(r => r.folder === folder);
      if (q) {
        rows = rows.filter(r =>
          [r.file_name, r.guest_name, r.package_title, r.travel_date, r.record_type, r.folder]
            .join(' ')
            .toLowerCase()
            .includes(q)
        );
      }
      return sendJson(res, 200, { ok: true, files: rows });
    }

    if (pathname === '/api/drive/upload' && req.method === 'POST') {
      const body = await readBody(req);
      const savedUrl = await getSetting('driveWebhookUrl');
      const webhookUrl = (body.webhookUrl || savedUrl || process.env.GOOGLE_DRIVE_WEBHOOK_URL || '').trim();
      if (!webhookUrl) {
        return sendJson(res, 400, { ok: false, error: 'Google Drive Web App URL is not configured.' });
      }
      const gasRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'uploadFile',
          folder: body.folder || 'General',
          fileName: body.fileName,
          mimeType: body.mimeType || 'application/pdf',
          base64Data: body.base64Data
        }),
        redirect: 'follow'
      });
      const gasText = await gasRes.text();
      let gasData;
      try { gasData = JSON.parse(gasText); } catch {
        return sendJson(res, 502, { ok: false, error: 'Unexpected response from Google Apps Script. Check deployment permissions (Anyone).' });
      }
      if (!gasData.ok || !gasData.file?.url) {
        return sendJson(res, 502, { ok: false, error: gasData.error || 'Google Drive upload failed.' });
      }
      const meta = body.meta || {};
      const record = {
        id: 'drv-' + Date.now(),
        drive_file_id: String(gasData.file.id || ''),
        file_name: String(gasData.file.name || body.fileName),
        folder: String(body.folder || 'General'),
        mime_type: String(body.mimeType || 'application/pdf'),
        drive_url: String(gasData.file.url),
        record_type: String(meta.recordType || body.folder || 'Document'),
        guest_name: String(meta.guestName || ''),
        package_title: String(meta.packageTitle || ''),
        travel_date: String(meta.travelDate || ''),
        amount: Number(meta.amount) || 0,
        created_at: new Date().toISOString()
      };
      await insertDriveFile(record);
      return sendJson(res, 200, { ok: true, record });
    }

    if (pathname.startsWith('/api/drive/files/') && req.method === 'DELETE') {
      await deleteById('drive_files', 'id', decodeURIComponent(pathname.slice('/api/drive/files/'.length)));
      return sendJson(res, 200, { ok: true });
    }

    if (pathname === '/api/restore' && req.method === 'POST') {
      const data = await readBody(req);
      if (Array.isArray(data.customPackages)) for (const p of data.customPackages) await upsertPackage(p);
      if (data.drafts && typeof data.drafts === 'object') {
        for (const [k, v] of Object.entries(data.drafts)) await upsertDraft(k, v);
      }
      if (Array.isArray(data.savedQuotations)) for (const q of data.savedQuotations) await upsertQuotation(q);
      if (Array.isArray(data.savedReceipts)) for (const r of data.savedReceipts) await upsertReceipt(r);
      if (Array.isArray(data.passengersList)) for (const p of data.passengersList) await upsertPassenger(p);
      if (data.bankDetails && typeof data.bankDetails === 'object') {
        await setSetting('bankDetails', JSON.stringify(data.bankDetails));
      }
      return sendJson(res, 200, { ok: true });
    }

    const relPath = decodeURIComponent(pathname) === '/' ? '/index.html' : decodeURIComponent(pathname);
    const safePath = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
    const filePath = path.join(ROOT_DIR, safePath);
    if (!filePath.startsWith(ROOT_DIR)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }

    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(404);
        return res.end('Not Found');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(content);
    });
  } catch (err) {
    console.error(err);
    sendJson(res, 500, { error: err.message || 'Internal Server Error' });
  }
});

initDatabase()
  .then(() => {
    server.listen(PORT, HOST, () => {
      console.log(`Pavan Tours & Travels Server running at http://${HOST}:${PORT}`);
      console.log(`Active Database: ${activeDbLabel}`);
    });
  })
  .catch(err => {
    console.error('Failed to connect to TiDB Cloud:', err.message);
    process.exit(1);
  });
