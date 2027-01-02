/**
 * Pavan Tours & Travels — Google Drive & Sheets Auto-Organizer
 *
 * SETUP:
 * 1. Go to https://script.google.com -> New Project
 * 2. Paste this entire file into Code.gs
 * 3. Click Deploy -> New deployment -> Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. Copy the Web App URL and paste it in the app's "Google Drive Setup" modal
 *    (or in your local .env / env-config.js as GOOGLE_DRIVE_WEBHOOK_URL).
 *
 * Folder structure created automatically in your Google Drive:
 *   Pavan Tours & Travels/
 *     ├── Itineraries/        (Branded Itinerary PDFs)
 *     ├── Receipts/           (Official Cash Receipt PDFs)
 *     ├── Passenger Lists/    (Styled Excel .xlsx & Manifest PDFs)
 *     └── Pavan_Tours_Database_Backup.json
 */

const ROOT_FOLDER_NAME = 'Pavan Tours & Travels';

function getOrCreateFolder(parent, name) {
  const iter = parent.getFoldersByName(name);
  return iter.hasNext() ? iter.next() : parent.createFolder(name);
}

function upsertFile(folder, fileName, blob) {
  const existing = folder.getFilesByName(fileName);
  while (existing.hasNext()) {
    existing.next().setTrashed(true);
  }
  const created = folder.createFile(blob.setName(fileName));
  return {
    id: created.getId(),
    name: created.getName(),
    url: created.getUrl()
  };
}

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, service: 'Pavan Tours Google Drive Sync' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    const rootFolder = getOrCreateFolder(DriveApp.getRootFolder(), ROOT_FOLDER_NAME);

    if (payload.action === 'uploadFile') {
      const subName = payload.folder || 'General';
      const targetFolder = getOrCreateFolder(rootFolder, subName);
      const bytes = Utilities.base64Decode(payload.base64Data);
      const blob = Utilities.newBlob(bytes, payload.mimeType || 'application/pdf', payload.fileName);
      const saved = upsertFile(targetFolder, payload.fileName, blob);

      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, folder: subName, file: saved }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    if (payload.action === 'syncDatabase') {
      const jsonBlob = Utilities.newBlob(
        JSON.stringify(payload.data || {}, null, 2),
        'application/json',
        'Pavan_Tours_Database_Backup.json'
      );
      const saved = upsertFile(rootFolder, 'Pavan_Tours_Database_Backup.json', jsonBlob);
      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, file: saved }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: 'Unknown action' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
