/**
 * BMGT 240IS surveys: saves answers from the GitHub Pages surveys into this Google Sheet.
 *
 * In your Google Sheet: Extensions › Apps Script. Make TWO files there:
 *   Code.gs           = this file
 *   survey-config.gs  = a copy of survey/survey-config.js (the questions and the answer checks)
 * Then Deploy › New deployment › Web app (see README.md).
 *
 * One tab per survey is made automatically: "Day 1", "Weekly", "Mid-Semester", "End-of-Semester".
 * No names, emails or IP addresses are saved.
 */

// Change this IN THE APPS SCRIPT EDITOR ONLY (not in the GitHub copy, which is public).
// Students type it on the survey; wrong codes are refused.
const CLASS_CODE = 'CHANGE-ME';

function doPost(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return reply_({ result: 'error', error: 'The server is busy. Please try again.' });
  try {
    const p = (e && e.parameter) || {};
    if (String(p.code || '').trim().toUpperCase() !== CLASS_CODE.toUpperCase()) {
      return reply_({ result: 'error', error: 'Wrong class code. Check with your instructor.' });
    }
    const spec = SURVEYS[p.form];
    if (!spec) return reply_({ result: 'error', error: 'Unknown survey.' });

    const r = checkAnswers(spec, p);
    if (r.error) return reply_({ result: 'error', error: r.error });

    const sh = sheet_(spec);
    if (!sh) return reply_({ result: 'error', error: 'The survey was changed. Please tell your instructor.' });
    const n = sh.getLastRow();                 // row 1 is the header, so this is the next number
    sh.appendRow([n].concat(r.values, [new Date()]));
    return reply_({ result: 'success' });
  } finally {
    lock.releaseLock();
  }
}

// Opening the web app URL in a browser shows this, so you can check that it is live.
function doGet() {
  return reply_({ result: 'ok', message: 'BMGT 240IS surveys are running.', surveys: Object.keys(SURVEYS) });
}

// Finds (or makes) the survey's tab. Returns null if the tab's header no longer matches the
// questions, so answers never land under the wrong column. Fix: rename the old tab, and a new
// one is made on the next submission.
function sheet_(spec) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const header = surveyHeader(spec);
  let sh = ss.getSheetByName(spec.sheet);
  if (!sh) sh = ss.insertSheet(spec.sheet);
  if (sh.getLastRow() === 0) {
    sh.appendRow(header);
    sh.getRange(1, 1, 1, header.length).setFontWeight('bold').setBackground('#162860').setFontColor('#ffffff');
    sh.setFrozenRows(1);
    return sh;
  }
  const have = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
  return have.join('\u0001') === header.join('\u0001') ? sh : null;
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
