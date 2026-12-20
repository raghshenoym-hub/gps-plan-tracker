// Kerala loop tracker: saves the trip timeline in one file inside 2026_12_KERALA_TRIP.
const KEY = '4b446d6e599fcb2b';
const FOLDER_ID = '12BHMBxriCy9HlaU2ZEAR5MOUf3eW_LG7';
const FILE = 'kerala-tracker-data.json';

function file_() {
  const folder = DriveApp.getFolderById(FOLDER_ID);
  const it = folder.getFilesByName(FILE);
  return it.hasNext() ? it.next()
    : folder.createFile(FILE, '{"checks":{},"drift":{},"pos":null}', 'application/json');
}
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e) {
  if (!e.parameter || e.parameter.k !== KEY) return out_({ error: 'key' });
  return out_(JSON.parse(file_().getBlob().getDataAsString()));
}
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const b = JSON.parse(e.postData.contents);
    if (b.k !== KEY) return out_({ error: 'key' });
    const f = file_();
    const d = JSON.parse(f.getBlob().getDataAsString());
    d.checks = d.checks || {}; d.drift = d.drift || {};
    Object.keys(b.checks || {}).forEach(function (id) {
      const r = b.checks[id], l = d.checks[id];
      if (!l || (r.u || 0) > (l.u || 0)) d.checks[id] = r;
    });
    Object.keys(b.drift || {}).forEach(function (day) {
      const m = {};
      (d.drift[day] || []).forEach(function (p) { m[p[0]] = p[1]; });
      b.drift[day].forEach(function (p) { m[p[0]] = p[1]; });
      d.drift[day] = Object.keys(m).map(Number).sort(function (a, c) { return a - c; })
        .map(function (k) { return [k, m[k]]; });
    });
    if (b.pos && (!d.pos || (b.pos.u || 0) > (d.pos.u || 0))) d.pos = b.pos;
    f.setContent(JSON.stringify(d));
    return out_(d);
  } finally { lock.releaseLock(); }
}
