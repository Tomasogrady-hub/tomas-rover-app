/**
 * Tomas Rover App: the part that runs inside the Google Sheet.
 *
 * It lets the app read and change the Properties, Tenants, Vendors and Items tabs,
 * and keeps photos and files in a Drive folder next to the sheet.
 * Install steps are in README.md. No tenant data or passcode belongs in this file.
 */

// Filled in by the automatic update. Shown when the script's address is opened.
var BUILD = 'pasted by hand';

// Column heading -> how the cell is stored. Columns can be in any order in the sheet,
// and any extra columns you add yourself are left alone.
var TABS = {
  Properties: {
    ID: 'text', Name: 'text', Address: 'text', Items: 'text', Type: 'text', Units: 'text', Status: 'text',
    Bedrooms: 'number', Bathrooms: 'number', 'Square Feet': 'number', 'Year Built': 'number',
    'Insurance Company': 'text', 'Policy Number': 'text', 'Insurance Renewal': 'date',
    Utilities: 'text', 'Access and Shutoffs': 'text', Photo: 'text', Notes: 'text', 'Last Updated': 'stamp'
  },
  Tenants: {
    ID: 'text', Name: 'text', Email: 'text', Mobile: 'text', Property: 'text', Status: 'text', Comments: 'text',
    'Application Files': 'text', Unit: 'text', Rent: 'money', 'Rent Due Day': 'number', Deposit: 'money',
    'Lease Type': 'text', 'Lease Start': 'date', 'Lease End': 'date', 'Emergency Contact': 'text',
    'Emergency Mobile': 'text', Pets: 'text', Vehicles: 'text', 'Last Updated': 'stamp'
  },
  Vendors: {
    ID: 'text', Name: 'text', Company: 'text', Trade: 'text', Mobile: 'text', Email: 'text', Website: 'text',
    Address: 'text', 'License Number': 'text', Notes: 'text', 'Last Updated': 'stamp'
  },
  Items: {
    ID: 'text', Name: 'text', Type: 'text', Property: 'text', Unit: 'text', Room: 'text', Brand: 'text',
    Model: 'text', 'Serial Number': 'text', 'Purchase Date': 'date', Price: 'money', 'Warranty Ends': 'date',
    Vendor: 'text', 'Paint Color': 'text', 'Paint Code': 'text', 'Paint Finish': 'text', Swatch: 'text',
    Condition: 'text', Photo: 'text', Notes: 'text', 'Last Updated': 'stamp',
    'Bought From': 'text', 'Order Number': 'text', 'Invoice Number': 'text', 'Total Paid': 'money',
    'Paid With': 'text', 'Delivery Date': 'date', 'Invoice Files': 'text'
  },
  // Item ID is the link. The app keeps Item, Property and Unit in step with the item it points to.
  'Extra Warranties': {
    ID: 'text', Name: 'text', Item: 'text', Property: 'text', Unit: 'text', Provider: 'text', 'Contract Number': 'text',
    Cost: 'money', 'Purchase Date': 'date', 'Cover Starts': 'date', 'Cover Ends': 'date', 'What Is Covered': 'text',
    'Claim Phone': 'text', 'Claim Website': 'text', Files: 'text', Notes: 'text', 'Item ID': 'text', 'Last Updated': 'stamp'
  },
  // Filled in by the app: one row for each email sent from Reach.
  Messages: {
    ID: 'text', Name: 'text', Type: 'text', To: 'text', Message: 'text', Result: 'text', 'Last Updated': 'stamp'
  }
};
var FORMATS = { text: '@', number: '0.##', money: '$#,##0.00', date: 'm/d/yyyy', stamp: 'm/d/yyyy h:mm am/pm' };

// Other tabs that refer to a property or vendor by name.
var LINKS = {
  Properties: [['Tenants', 'Property'], ['Items', 'Property'], ['Extra Warranties', 'Property']],
  Vendors: [['Items', 'Vendor']]
};

var FILES_FOLDER_NAME = 'Landlord App Files';
var MAX_FILE_BYTES = 15 * 1024 * 1024;
var SIGN_IN_DAYS = 60;
var MAX_TRIES = 8;
var LOCKOUT_MINUTES = 15;

// ── Menu in the sheet ─────────────────────────────────────────────────────────

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Landlord app')
    .addItem('Set passcode', 'setPasscode')
    .addItem('Turn on email', 'turnOnEmail')
    .addToUi();
}

/** Running this once makes Google ask for permission to send email. It sends nothing. */
function turnOnEmail() {
  SpreadsheetApp.getUi().alert('Email is on. You can email ' + MailApp.getRemainingDailyQuota() + ' more people today.');
}

/** Asks for a new passcode. Changing it signs out every phone and computer. */
function setPasscode() {
  var ui = SpreadsheetApp.getUi();
  var answer = ui.prompt('Set the app passcode',
    'Use at least 8 characters. A short phrase works well. Changing it signs out every device.', ui.ButtonSet.OK_CANCEL);
  if (answer.getSelectedButton() !== ui.Button.OK) return;
  var code = answer.getResponseText().trim();
  if (code.length < 8) { ui.alert('That is too short. Please use at least 8 characters.'); return; }
  Object.keys(TABS).forEach(function (name) { openTab_(name); });
  filesFolder_();
  var salt = Utilities.getUuid();
  PropertiesService.getScriptProperties().setProperties({
    PASS_SALT: salt,
    PASS_HASH: hash_(salt + code),
    TOKEN_SECRET: Utilities.getUuid() + Utilities.getUuid(),
    FAILS: '0',
    LOCKED_UNTIL: '0'
  });
  ui.alert('Passcode saved. You can sign in to the app with it.');
}

// ── Web app ───────────────────────────────────────────────────────────────────

function doGet() {
  return ContentService.createTextOutput('The landlord app is connected. Open the app itself to sign in. Version: ' + BUILD);
}

function doPost(e) {
  var out;
  try {
    out = route_(JSON.parse(e.postData.contents));
    out.ok = true;
  } catch (err) {
    out = { ok: false, error: err.message || String(err), code: err.code || '' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function route_(p) {
  if (p.action === 'login') return { token: login_(String(p.passcode || '')) };
  requireToken_(p.token);
  switch (p.action) {
    case 'load': return { db: locked_(loadAll_) };
    case 'save': return { db: locked_(function () { save_(p.tab, p.id, p.fields || {}, p.isNew === true); return loadAll_(); }) };
    case 'remove': return { db: locked_(function () { remove_(p.tab, p.id); return loadAll_(); }) };
    case 'upload': return upload_(p);
    case 'file': return readFile_(p.id);
    case 'email': return locked_(function () { var r = sendEmails_(p); r.db = loadAll_(); return r; });
  }
  throw new Error('Unknown request.');
}

// ── Sign-in ───────────────────────────────────────────────────────────────────

function login_(code) {
  return locked_(function () {
    var store = PropertiesService.getScriptProperties();
    var p = store.getProperties();
    if (!p.PASS_HASH) throw new Error('No passcode yet. In the sheet, choose Landlord app, then Set passcode.');
    if (Date.now() < Number(p.LOCKED_UNTIL || 0)) {
      throw new Error('Too many wrong passcodes. Try again in ' + LOCKOUT_MINUTES + ' minutes.');
    }
    if (hash_(p.PASS_SALT + code.trim()) !== p.PASS_HASH) {
      var fails = Number(p.FAILS || 0) + 1;
      var lock = fails >= MAX_TRIES;
      store.setProperties({
        FAILS: lock ? '0' : String(fails),
        LOCKED_UNTIL: lock ? String(Date.now() + LOCKOUT_MINUTES * 60000) : '0'
      });
      throw new Error('That passcode is not right.');
    }
    store.setProperty('FAILS', '0');
    var expires = String(Date.now() + SIGN_IN_DAYS * 86400000);
    return expires + '.' + sign_(expires, p.TOKEN_SECRET);
  });
}

function requireToken_(token) {
  var parts = String(token || '').split('.');
  var secret = PropertiesService.getScriptProperties().getProperty('TOKEN_SECRET');
  if (secret && parts.length === 2 && Number(parts[0]) > Date.now() && sign_(parts[0], secret) === parts[1]) return;
  var err = new Error('Please sign in again.');
  err.code = 'signin';
  throw err;
}

function hash_(text) {
  return Utilities.base64EncodeWebSafe(
    Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, text, Utilities.Charset.UTF_8));
}

function sign_(text, secret) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(text, secret));
}

function locked_(fn) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var result = fn();
    SpreadsheetApp.flush();
    return result;
  } finally {
    lock.releaseLock();
  }
}

// ── Sheet ─────────────────────────────────────────────────────────────────────

/** Opens a tab, adding the tab or any missing headings, and maps heading -> column index. */
function openTab_(name) {
  if (!Object.prototype.hasOwnProperty.call(TABS, name)) throw new Error('Unknown tab.');
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Open the script from the sheet: Extensions, then Apps Script.');
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  var width = Math.max(sheet.getLastColumn(), 1);
  var heads = sheet.getRange(1, 1, 1, width).getValues()[0].map(function (h) { return String(h).trim(); });
  while (heads.length && !heads[heads.length - 1]) heads.pop();
  var missing = Object.keys(TABS[name]).filter(function (h) { return heads.indexOf(h) < 0; });
  if (missing.length) {
    var short = heads.length + missing.length - sheet.getMaxColumns();
    if (short > 0) sheet.insertColumnsAfter(sheet.getMaxColumns(), short);
    sheet.getRange(1, heads.length + 1, 1, missing.length).setValues([missing]).setFontWeight('bold');
    heads = heads.concat(missing);
  }
  var col = {};
  heads.forEach(function (h, i) { if (h && !(h in col)) col[h] = i; });
  return { name: name, sheet: sheet, col: col, width: heads.length };
}

/** All rows under the headings, as raw cell values. */
function rows_(tab) {
  var n = tab.sheet.getLastRow() - 1;
  return n > 0 ? tab.sheet.getRange(2, 1, n, tab.width).getValues() : [];
}

function loadAll_() {
  var zone = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  var db = {};
  linkWarranties_();
  Object.keys(TABS).forEach(function (name) {
    var tab = openTab_(name);
    var seen = {};
    db[name] = [];
    rows_(tab).forEach(function (row, i) {
      if (row.every(function (v) { return v === '' || v === null; })) return;
      var rec = {};
      Object.keys(TABS[name]).forEach(function (h) { rec[h] = toText_(row[tab.col[h]], TABS[name][h], zone); });
      // Rows typed straight into the sheet have no ID (and copied rows repeat one), so give them their own.
      if (!rec.ID || seen[rec.ID]) {
        rec.ID = newId_();
        writeCell_(tab, i + 2, 'ID', rec.ID);
      }
      seen[rec.ID] = true;
      db[name].push(rec);
    });
  });
  return db;
}

function toText_(v, type, zone) {
  if (v === null || v === undefined) return '';
  if (v instanceof Date) {
    return Utilities.formatDate(v, zone, type === 'stamp' ? "yyyy-MM-dd'T'HH:mm" : 'yyyy-MM-dd');
  }
  return String(v).trim();
}

function save_(name, id, fields, isNew) {
  var tab = openTab_(name);
  var types = TABS[name];
  id = String(id || '');
  if (isNew ? !/^[\w-]{4,64}$/.test(id) : !id) throw new Error('This record has no usable ID.');
  var data = rows_(tab);
  var at = findRow_(tab, data, id);
  if (at < 0 && !isNew) throw new Error('This record is no longer in the sheet. Refresh the app.');

  var keys = Object.keys(fields).filter(function (k) { return types[k] && k !== 'ID' && types[k] !== 'stamp'; });
  var oldName = at < 0 ? '' : String(data[at][tab.col.Name]).trim();
  var newName = 'Name' in fields ? String(fields.Name).trim() : oldName;
  if (!newName) throw new Error('Please enter a name.');
  if (LINKS[name] && newName !== oldName) {
    var taken = data.some(function (r, i) { return i !== at && same_(r[tab.col.Name], newName); });
    if (taken) throw new Error('"' + newName + '" is already used. Please choose a different name.');
  }

  keys.forEach(function (k) { cellValue_(name, k, fields[k]); }); // check everything before writing anything

  var row = at < 0 ? tab.sheet.getLastRow() + 1 : at + 2;
  if (row > tab.sheet.getMaxRows()) tab.sheet.insertRowsAfter(tab.sheet.getMaxRows(), 20);
  if (at < 0) writeCell_(tab, row, 'ID', id);
  keys.forEach(function (k) { writeCell_(tab, row, k, fields[k]); });
  writeCell_(tab, row, 'Last Updated',
    Utilities.formatDate(new Date(), SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone(), 'yyyy-MM-dd HH:mm:ss'));

  // Keep tenants and items attached when a property or vendor is renamed.
  if (oldName && newName !== oldName) {
    (LINKS[name] || []).forEach(function (link) {
      var other = openTab_(link[0]);
      rows_(other).forEach(function (r, i) {
        if (same_(r[other.col[link[1]]], oldName)) writeCell_(other, i + 2, link[1], newName);
      });
    });
  }
  if (name === 'Items' || name === 'Properties') listItemsOnProperties_();
}

function remove_(name, id) {
  var tab = openTab_(name);
  var data = rows_(tab);
  var at = findRow_(tab, data, String(id || ''));
  if (at < 0) return; // already gone
  var recName = data[at][tab.col.Name];
  (LINKS[name] || []).forEach(function (link) {
    var other = openTab_(link[0]);
    var n = rows_(other).filter(function (r) { return same_(r[other.col[link[1]]], recName); }).length;
    if (n) throw new Error(n + ' in ' + link[0] + ' still use "' + recName + '". Move or delete those first.');
  });
  if (name === 'Items') {
    var cover = openTab_('Extra Warranties');
    var held = rows_(cover).filter(function (r) { return String(r[cover.col['Item ID']]).trim() === String(id); }).length;
    if (held) throw new Error('This item has an extra warranty. Delete the warranty or move it to another item first.');
  }
  if (tab.sheet.getMaxRows() <= 2) tab.sheet.insertRowsAfter(tab.sheet.getMaxRows(), 1);
  tab.sheet.deleteRow(at + 2);
  if (name === 'Items') listItemsOnProperties_();
}

/** Fills the Items column on the Properties tab with the names of what is recorded there. */
function listItemsOnProperties_() {
  var props = openTab_('Properties');
  var items = openTab_('Items');
  var all = rows_(items);
  rows_(props).forEach(function (p, i) {
    var name = p[props.col.Name];
    if (!String(name).trim()) return;
    var list = all.filter(function (r) { return same_(r[items.col.Property], name); })
      .map(function (r) { return String(r[items.col.Name]).trim(); }).filter(String).join(', ');
    if (list !== String(p[props.col.Items])) writeCell_(props, i + 2, 'Items', list);
  });
}

/**
 * Copies each item's name, property and unit onto its warranties. A warranty typed into the sheet
 * with no Item ID is linked when exactly one item has that name (at that property, if one is given).
 */
function linkWarranties_() {
  var cover = openTab_('Extra Warranties');
  var list = rows_(cover);
  if (!list.length) return;
  var items = openTab_('Items');
  var all = rows_(items);
  list.forEach(function (w, i) {
    var id = String(w[cover.col['Item ID']]).trim();
    var hits = all.filter(function (r) {
      if (id) return String(r[items.col.ID]).trim() === id;
      return String(w[cover.col.Item]).trim() && same_(r[items.col.Name], w[cover.col.Item]) &&
        (!String(w[cover.col.Property]).trim() || same_(r[items.col.Property], w[cover.col.Property]));
    });
    if (hits.length !== 1 || !String(hits[0][items.col.ID]).trim()) return;
    [['Item ID', 'ID'], ['Item', 'Name'], ['Property', 'Property'], ['Unit', 'Unit']].forEach(function (pair) {
      var value = String(hits[0][items.col[pair[1]]]).trim();
      if (value !== String(w[cover.col[pair[0]]]).trim()) writeCell_(cover, i + 2, pair[0], value);
    });
  });
}

function findRow_(tab, data, id) {
  for (var i = 0; i < data.length; i++) if (id && String(data[i][tab.col.ID]).trim() === id) return i;
  return -1;
}

function writeCell_(tab, row, key, value) {
  tab.sheet.getRange(row, tab.col[key] + 1)
    .setNumberFormat(FORMATS[TABS[tab.name][key]])
    .setValue(cellValue_(tab.name, key, value));
}

function cellValue_(name, key, value) {
  var type = TABS[name][key];
  var v = value === null || value === undefined ? '' : String(value).trim();
  if ((type === 'number' || type === 'money') && v !== '') {
    var n = Number(v.replace(/[$,\s]/g, ''));
    if (isNaN(n)) throw new Error(key + ' needs to be a number.');
    v = n;
  } else if (type === 'date' && v !== '' && !/^\d{4}-\d\d-\d\d$/.test(v)) {
    throw new Error(key + ' needs to be a date.');
  } else if (type === 'text' && /^[='+]/.test(v)) {
    v = "'" + v; // keep it as words, never a formula
  }
  return v;
}

function same_(a, b) {
  return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
}

function newId_() {
  return Utilities.getUuid().replace(/-/g, '').slice(0, 10);
}

// ── Photos and files ──────────────────────────────────────────────────────────

/** The Drive folder for uploads, made next to the sheet the first time. */
function filesFolder_() {
  var store = PropertiesService.getScriptProperties();
  var id = store.getProperty('FILES_FOLDER');
  if (id) {
    try {
      var known = DriveApp.getFolderById(id);
      if (!known.isTrashed()) return known;
    } catch (err) { /* deleted: make a new one below */ }
  }
  var parents = DriveApp.getFileById(SpreadsheetApp.getActiveSpreadsheet().getId()).getParents();
  var folder = (parents.hasNext() ? parents.next() : DriveApp.getRootFolder()).createFolder(FILES_FOLDER_NAME);
  store.setProperty('FILES_FOLDER', folder.getId());
  return folder;
}

function upload_(p) {
  var bytes = Utilities.base64Decode(String(p.data || ''));
  if (!bytes.length) throw new Error('That file is empty.');
  if (bytes.length > MAX_FILE_BYTES) throw new Error('That file is over 15 MB.');
  var folder = locked_(filesFolder_);
  var file = folder.createFile(Utilities.newBlob(bytes, String(p.mime || 'application/octet-stream'), String(p.name || 'File').slice(0, 120)));
  return { url: 'https://drive.google.com/file/d/' + file.getId() + '/view' };
}

/** Opens a file, but only if it is in the app's own folder. */
function ownFile_(id) {
  var file = DriveApp.getFileById(String(id));
  var parents = file.getParents();
  var folderId = filesFolder_().getId();
  var ours = false;
  while (parents.hasNext()) if (parents.next().getId() === folderId) ours = true;
  if (!ours || file.getSize() > MAX_FILE_BYTES) throw new Error('This file can only be opened in Drive.');
  return file;
}

/** Sends a picture to the app. */
function readFile_(id) {
  var blob = ownFile_(id).getBlob();
  return { mime: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) };
}

// ── Email ─────────────────────────────────────────────────────────────────────

/**
 * Sends the emails written in Reach, from the Google account that owns this script.
 * p: { id, type, subject, message, names, cc, files: [Drive ids], messages: [{ to: [addresses], subject, body }] }
 * Pressing Send again after a dropped connection skips the emails that already went out.
 */
function sendEmails_(p) {
  var id = String(p.id || '');
  if (!/^[\w-]{8,64}$/.test(id)) throw new Error('This message has no usable ID.');
  var list = Array.isArray(p.messages) ? p.messages : [];
  if (!list.length || list.length > 200) throw new Error('Choose between 1 and 200 people.');
  var cc = String(p.cc || '').split(/[,;\s]+/).filter(String);
  var people = 0;
  list.forEach(function (m) {
    m.to = (Array.isArray(m.to) ? m.to : []).map(function (a) { return String(a).trim(); });
    if (!m.to.length || !String(m.subject || '').trim() || !String(m.body || '').trim()) throw new Error('Each email needs an address, a subject and a message.');
    m.to.concat(cc).forEach(function (a) {
      if (!/^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(a)) throw new Error('"' + a + '" is not a working email address.');
    });
    people += m.to.length + cc.length;
  });

  var left;
  try { left = MailApp.getRemainingDailyQuota(); } catch (err) {
    throw new Error('Email is not turned on yet. In the sheet, choose Landlord app, then Turn on email.');
  }
  var files = (p.files || []).map(function (f) { return ownFile_(f).getBlob(); });
  var cache = CacheService.getScriptCache();
  var waiting = list.filter(function (m) { m.key = 'sent-' + hash_(id + m.to.join()); return !cache.get(m.key); });
  if (waiting.length === list.length && people > left) {
    throw new Error('Google lets you email ' + left + ' more people today, and this needs ' + people + '. Nothing was sent.');
  }

  var failed = [];
  waiting.forEach(function (m) {
    try {
      var mail = { to: m.to.join(','), subject: String(m.subject), body: String(m.body), htmlBody: asHtml_(m.body) };
      if (cc.length) mail.cc = cc.join(',');
      if (files.length) mail.attachments = files;
      MailApp.sendEmail(mail);
      cache.put(m.key, '1', 21600);
    } catch (err) {
      failed.push({ to: m.to.join(', '), error: err.message });
    }
  });

  var sent = list.length - failed.length;
  var log = openTab_('Messages');
  var at = findRow_(log, rows_(log), id);
  var row = at < 0 ? log.sheet.getLastRow() + 1 : at + 2;
  if (row > log.sheet.getMaxRows()) log.sheet.insertRowsAfter(log.sheet.getMaxRows(), 100);
  var zone = SpreadsheetApp.getActiveSpreadsheet().getSpreadsheetTimeZone();
  var record = {
    ID: id, Name: p.subject, Type: p.type, To: String(p.names || '').slice(0, 5000), Message: String(p.message || '').slice(0, 45000),
    Result: failed.length ? 'Not sent to ' + failed.map(function (f) { return f.to; }).join(', ') : 'Sent',
    'Last Updated': Utilities.formatDate(new Date(), zone, 'yyyy-MM-dd HH:mm:ss')
  };
  Object.keys(record).forEach(function (k) { writeCell_(log, row, k, record[k]); });
  return { sent: sent, failed: failed };
}

function asHtml_(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
}
