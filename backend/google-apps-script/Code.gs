/**
 * Jawhara: the leasing office's sheet. One Google Sheet does two jobs for the website:
 *   "Availability"  the units that may be shown on the site. Edit a row, and the site shows it on the next visit.
 *   "Enquiries"     every enquiry and viewing request sent from the site, one row each, also sent to NOTIFY by e-mail.
 * Setting it up takes about five minutes and is described in docs/AVAILABILITY.md. Nothing here holds a password.
 */
var NOTIFY = '';          // e-mail address(es) that receive each enquiry, separated by commas. Empty: the owner of the sheet.
var AVAILABILITY = 'Availability', ENQUIRIES = 'Enquiries';
var UNIT = ['tower', 'unit', 'type', 'floor', 'area_sqm', 'rent_kwd', 'status', 'available_from', 'plan', 'note_en', 'note_ar'];
var TOWERS = ['Al Jawhara Tower', 'Shaikha Tower', 'Downtown Tower', 'Pearl Tower 1', 'Pearl Tower 2', 'Silk Tower', 'Salwa Tower'];
var TYPES = ['office', 'full floor', 'headquarters', 'retail', 'showroom', 'restaurant'];
var LEAD = ['received', 'status', 'kind', 'towers', 'space', 'area', 'name', 'phone', 'company', 'email', 'date', 'timing', 'budget', 'message', 'unit', 'lang', 'page', 'source', 'district'];
var LIMIT_PER_HOUR = 60; // more than this in one hour is a machine, not a busy day

/** Run this once from the editor. It makes the two tabs with their lists to choose from. Existing rows are never touched. */
function setup() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  book.setSpreadsheetTimeZone('Asia/Kuwait');
  var a = book.getSheetByName(AVAILABILITY) || book.insertSheet(AVAILABILITY);
  if (!a.getLastRow()) a.appendRow(UNIT);
  a.setFrozenRows(1);
  a.getRange('A2:A').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(TOWERS, true).build());
  a.getRange('C2:C').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(TYPES, true).build());
  a.getRange('G2:G').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['available', 'let', 'hidden'], true).build());
  a.getRange('H2:H').setNumberFormat('yyyy-mm-dd');
  var e = book.getSheetByName(ENQUIRIES) || book.insertSheet(ENQUIRIES);
  if (!e.getLastRow()) e.appendRow(LEAD);
  e.setFrozenRows(1);
}

/** The site asks what is free. Only the Availability tab is ever read here, and only rows marked "available". */
function doGet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(AVAILABILITY), rows = sheet ? sheet.getDataRange().getValues() : [];
  var names = (rows.shift() || []).map(function (n) { return String(n).trim().toLowerCase(); });
  var units = rows.map(function (r) {
    var u = {};
    names.forEach(function (n, i) { if (UNIT.indexOf(n) < 0) return; u[n] = r[i] instanceof Date ? Utilities.formatDate(r[i], 'Asia/Kuwait', 'yyyy-MM-dd') : r[i]; });
    return u;
  }).filter(function (u) { return u.tower && u.unit && String(u.status).trim().toLowerCase() === 'available'; });
  return json({ units: units });
}

/** The site sends an enquiry. "ok" is answered only when the row is in the sheet; the site shows "received" only on "ok". */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = e && e.postData && e.postData.contents || '';
    if (body.length > 20000) return json({ ok: false, error: 'too long' });
    var d = JSON.parse(body), phone = text(d.phone, 40), name = text(d.name, 120);
    if (d.website) return json({ ok: false, error: 'refused' });
    if (!name || !/^(enquiry|plans|viewing)$/.test(d.kind) || !/^[+0-9٠-٩ ()-]{8,20}$/.test(phone) || phone.replace(/[^0-9٠-٩]/g, '').length < 8) return json({ ok: false, error: 'incomplete' });
    lock.waitLock(20000);
    var key = 'hour:'+Math.floor(Date.now()/3600000), cache = CacheService.getScriptCache(), n = Number(cache.get(key) || 0);
    if (n >= LIMIT_PER_HOUR) return json({ ok: false, error: 'busy' });
    cache.put(key, String(n + 1), 3600);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(ENQUIRIES);
    var towers = Array.isArray(d.towers) ? d.towers.join(', ') : d.towers, source = d.source ? JSON.stringify(d.source) : '';
    sheet.appendRow([new Date(), 'new', text(d.kind, 20), text(towers, 200), text(d.space, 40), text(d.area, 10), name, phone, text(d.company, 160), text(d.email, 160), text(d.date, 20), text(d.timing, 80), text(d.budget, 40), text(d.message, 4000), text(d.unit, 80), text(d.lang, 4), text(d.page, 160), text(source, 600), text(d.district, 40)].map(safe));
    SpreadsheetApp.flush();
    lock.releaseLock();
    try { // a full mailbox must not lose the enquiry: it is already in the sheet
      var reply = /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(d.email || '') ? { replyTo: d.email } : {};
      MailApp.sendEmail(NOTIFY || Session.getEffectiveUser().getEmail(), text(d.subject, 200) || 'Website enquiry', text(d.summary || d.message, 6000), reply);
    } catch (err) { console.error(err); }
    return json({ ok: true });
  } catch (err) {
    console.error(err);
    return json({ ok: false, error: 'failed' });
  } finally { try { lock.releaseLock(); } catch (err) { /* already released */ } }
}

function text(v, max) { return String(v === undefined || v === null ? '' : v).trim().slice(0, max); }
/** A cell that begins like a formula is stored as words. */
function safe(v) { return typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
