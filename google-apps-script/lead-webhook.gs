/**
 * Lead webhook for the consultation quiz.
 *
 * Every finished quiz (and every early "not ready to invest" exit) is POSTed here
 * as JSON and appended as one row to the "Leads" sheet of the spreadsheet this
 * script is bound to. Setup steps: google-apps-script/README.md
 */

var SHEET_NAME = 'Leads';

// Optional: an email that gets a short notice for every qualified lead. Leave '' to turn off.
var NOTIFY_EMAIL = '';

var QUESTION_IDS = ['age', 'complaints', 'duration', 'tried', 'work', 'labs', 'readiness', 'timing', 'location'];

var HEADERS = [
  'received_at', 'submitted_at', 'stage', 'name', 'whatsapp', 'whatsapp_link',
  'score', 'qualified', 'hot', 'flags'
].concat(QUESTION_IDS).concat([
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'referrer',
  'page', 'raw_json'
]);

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var lead = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var sheet = getSheet_();
    sheet.appendRow(toRow_(lead).map(safeCell_));
    if (NOTIFY_EMAIL && lead.qualified) notify_(lead);
    return json_({ ok: true });
  } catch (err) {
    // Keep the raw body even when it cannot be parsed, so no lead is lost.
    try {
      var row = HEADERS.map(function () { return ''; });
      row[0] = new Date();
      row[2] = 'error: ' + err;
      row[HEADERS.length - 1] = (e && e.postData && e.postData.contents) || '';
      getSheet_().appendRow(row.map(safeCell_));
    } catch (ignored) {}
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

// Opening the /exec URL in a browser shows this; handy to confirm the deployment works.
function doGet() {
  return json_({ ok: true, service: 'lead-webhook' });
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

function toRow_(lead) {
  var summary = lead.summary || {};
  var attr = lead.attribution || {};
  var phone = String(lead.phone || '');
  var digits = phone.replace(/[^0-9]/g, '');
  var row = [
    new Date(),
    lead.submittedAt || '',
    lead.stage || 'completed',
    lead.name || '',
    phone,
    digits ? 'https://wa.me/' + digits : '',
    isFinite(Number(lead.score)) && lead.score !== '' && lead.score != null ? Number(lead.score) : '',
    lead.qualified ? 'yes' : 'no',
    lead.hot ? 'yes' : 'no',
    (lead.flags || []).join(', ')
  ];
  QUESTION_IDS.forEach(function (id) { row.push(summary[id] || ''); });
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'referrer']
    .forEach(function (k) { row.push(attr[k] || ''); });
  row.push(lead.page || '');
  row.push(JSON.stringify(lead));
  return row;
}

/**
 * Visitor text is written as plain text, never as a formula.
 * Sheets treats a cell starting with = + - @ (also after leading spaces) as a formula,
 * and tab / CR / LF starts are a known spreadsheet injection vector too.
 * A leading apostrophe forces text and is hidden in the cell, so "+971..." still reads as "+971...".
 */
function safeCell_(value) {
  if (typeof value !== 'string') return value;
  if (/^[\s]*[=+\-@]/.test(value) || /^[\t\r\n]/.test(value)) return "'" + value;
  return value;
}

function notify_(lead) {
  var digits = String(lead.phone || '').replace(/[^0-9]/g, '');
  MailApp.sendEmail(
    NOTIFY_EMAIL,
    'ليد مؤهل جديد: ' + (lead.name || '') + ' (' + lead.score + ')',
    'الاسم: ' + (lead.name || '') + '\nواتساب: https://wa.me/' + digits +
      '\nالنقاط: ' + lead.score + (lead.hot ? ' (ساخن)' : '')
  );
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
