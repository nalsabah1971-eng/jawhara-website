/**
 * Jawhara: the company's sheet of available units.
 *   "Availability"  the units that may be shown on the site. Edit a row, and the site shows it on the next visit.
 * Enquiries do not come here: every enquiry on the site opens WhatsApp. Setting up is described in docs/AVAILABILITY.md. Nothing here holds a password.
 */
var AVAILABILITY = 'Availability';
var UNIT = ['tower', 'unit', 'type', 'floor', 'area_sqm', 'rent_kwd', 'status', 'available_from', 'plan', 'note_en', 'note_ar'];
var TOWERS = ['Al Jawhara Tower', 'Shaikha Tower', 'Downtown Tower', 'Pearl Tower 1', 'Pearl Tower 2', 'Silk Tower', 'Salwa Tower'];
var TYPES = ['office', 'full floor', 'headquarters', 'retail', 'showroom', 'restaurant'];

/** Run this once from the editor. It makes the tab with its lists to choose from. Existing rows are never touched. */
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

function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
