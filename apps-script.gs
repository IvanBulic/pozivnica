/**
 * Sprema RSVP odgovore s pozivnice u Google tablicu.
 *
 * Postavljanje:
 * 1. Napravite novu Google tablicu (sheets.new).
 * 2. Proširenja → Apps Script, obrišite sav kod i zalijepite ovaj.
 * 3. Implementiraj → Nova implementacija → vrsta "Web-aplikacija"
 *      Izvrši kao: Ja
 *      Tko ima pristup: Bilo tko
 * 4. Odobrite pristup i kopirajte URL web-aplikacije u config.js (endpoint).
 */

const COLUMNS = [
  ["vrijeme", "Vrijeme"],
  ["ime", "Ime"],
  ["prezime", "Prezime"],
  ["dolazak", "Dolazak"],
  ["smjestaj", "Smještaj"],
  ["broj_pratnje", "Broj pratnje"],
  ["ukupno_osoba", "Ukupno osoba"],
  ["pratnja", "Pratnja (ime i prezime)"],
  ["poruka", "Poruka"],
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(COLUMNS.map((c) => c[1]));
      sheet.getRange(1, 1, 1, COLUMNS.length).setFontWeight("bold");
      sheet.setFrozenRows(1);
    }
    const p = e.parameter || {};
    sheet.appendRow(COLUMNS.map((c) => String(p[c[0]] || "").slice(0, 2000)));
    return ContentService.createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput("RSVP endpoint radi.");
}
