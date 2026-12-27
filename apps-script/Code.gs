/**
 * PAPISMA Student Chapter: automasi (Google Apps Script)
 *
 *  - prosesGiliran  setiap 5 minit  hantar notifikasi peranti dan emel
 *  - prosesSijil    setiap jam      keluarkan e-sijil dan emelkan pautannya
 *  - tugasHarian    setiap pagi     peringatan program esok, ucapan hari lahir, salinan ke Sheets
 *
 * Project Settings > Script Properties yang diperlukan:
 *   SERVICE_ACCOUNT   kandungan penuh fail JSON kunci akaun perkhidmatan Firebase
 *   FIREBASE_API_KEY  apiKey yang sama seperti dalam src/config.js
 *   APP_URL           alamat aplikasi, contoh https://nama.github.io/repo/
 *   ADMIN_EMAIL       emel admin pertama (untuk jadikanAdmin)
 */

var NAMA = 'PAPISMA Student Chapter';
var JAM = 3600 * 1000;
var HAD_MASA = 5 * 60 * 1000; // Apps Script menghentikan skrip pada minit keenam

function onOpen() {
  SpreadsheetApp.getUi().createMenu('PAPISMA')
    .addItem('1. Persediaan', 'persediaan')
    .addItem('2. Jadikan ADMIN_EMAIL admin', 'jadikanAdmin')
    .addSeparator()
    .addItem('Hantar giliran sekarang', 'prosesGiliran')
    .addItem('Proses sijil sekarang', 'prosesSijil')
    .addItem('Segarkan helaian data', 'salinKeSheets')
    .addToUi();
}

/** Jalankan sekali. Menyemak sambungan dan memasang pencetus; selamat diulang. */
function persediaan() {
  ['SERVICE_ACCOUNT', 'FIREBASE_API_KEY', 'APP_URL'].forEach(function (k) { prop_(k); });
  senarai_('settings'); // gagal di sini bermaksud kunci atau projek tidak betul
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('prosesGiliran').timeBased().everyMinutes(5).create();
  ScriptApp.newTrigger('prosesSijil').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('tugasHarian').timeBased().atHour(8).everyDays(1).create();
  salinKeSheets();
  maklum_('Persediaan selesai. Pencetus telah dipasang.');
}

/** Beri peranan admin kepada ADMIN_EMAIL. Orang itu mesti mendaftar dalam aplikasi dahulu. */
function jadikanAdmin() {
  var emel = prop_('ADMIN_EMAIL').trim().toLowerCase();
  var ahli = tanya_('adminRequests', [['email', 'EQUAL', emel]])[0] || tanya_('members', [['email', 'EQUAL', emel]])[0];
  if (!ahli) throw new Error('Tiada pendaftaran dengan emel ' + emel + '. Daftar dalam aplikasi dahulu.');
  tulis_('admins/' + ahli.id, { role: 'admin', name: ahli.name, email: emel });
  maklum_(ahli.name + ' kini admin.');
}

/** Dipanggil oleh aplikasi supaya giliran dihantar segera. Hanya AJK boleh mencetuskannya. */
function doPost(e) {
  try {
    var uid = sahkanToken_(JSON.parse(e.postData.contents).idToken);
    if (!uid || !baca_('admins/' + uid)) return jawab_({ ok: false });
    prosesGiliran();
    return jawab_({ ok: true });
  } catch (err) {
    console.error(err);
    return jawab_({ ok: false });
  }
}
function doGet() { return jawab_({ ok: true }); }

// ------------------------------------------------------------------ Giliran

function prosesGiliran() {
  denganKunci_(function () {
    var tolak = tanya_('pushQueue', [], 50);
    if (tolak.length) hantarTolak_(tolak);
    hantarEmelGiliran_();
  });
}

function hantarTolak_(giliran) {
  var akses = tokenAkses_(); // dapatkan akses sebelum memadam giliran
  var semua = null;
  giliran.forEach(function (g) {
    var peranti;
    if (g.target === 'all') peranti = semua = semua || senarai_('devices');
    else peranti = tanya_('devices', [['uid', 'EQUAL', g.target]]);
    // Padam dahulu: lebih baik terlepas satu daripada menghantar berulang kali.
    padam_('pushQueue/' + g.id);
    kumpul_(peranti, 100).forEach(function (sekumpulan) {
      var jawapan = UrlFetchApp.fetchAll(sekumpulan.map(function (t) {
        return {
          url: 'https://fcm.googleapis.com/v1/projects/' + akaun_().project_id + '/messages:send',
          method: 'post', contentType: 'application/json', muteHttpExceptions: true,
          headers: { Authorization: 'Bearer ' + akses },
          payload: JSON.stringify({ message: {
            fid: t.id,
            data: { title: String(g.title || NAMA), body: String(g.body || ''), url: String(g.url || '#/notifikasi') },
            webpush: { headers: { Urgency: 'high', TTL: '86400' } },
          } }),
        };
      }));
      jawapan.forEach(function (r, i) {
        var kod = r.getResponseCode();
        if (kod === 404) padam_('devices/' + sekumpulan[i].id); // peranti tidak lagi berdaftar
        else if (kod >= 400) console.error('FCM ' + kod + ': ' + r.getContentText().slice(0, 300));
      });
    });
  });
}

function hantarEmelGiliran_() {
  tanya_('mailQueue', [], 50).forEach(function (m) {
    if (MailApp.getRemainingDailyQuota() < 1) return; // kekal dalam giliran sehingga esok
    padam_('mailQueue/' + m.id);
    emel_(m.to, m.subject, m.body);
  });
}

// ------------------------------------------------------------------ Sijil

function prosesSijil() {
  denganKunci_(function () {
    var mula = Date.now();
    tanya_('events', [['certStatus', 'EQUAL', 'pending']]).forEach(function (ev) {
      if (!ev.certEnabled || ev.status !== 'published' || ev.endAt.getTime() > Date.now()) return;
      if (Date.now() - mula > HAD_MASA) return;
      tanya_('registrations', [['eventId', 'EQUAL', ev.id]]).forEach(function (r) {
        if (r.status !== 'attended') return;
        var baharu = cipta_('certificates', r.id, {
          uid: r.uid, eventId: ev.id, name: r.name, eventTitle: ev.title, eventDate: ev.startAt, venue: ev.venue,
          certText: ev.certText || '', emailed: false, issuedAt: new Date(),
        });
        if (baharu) maklumAhli_(r.uid, 'sijil_' + ev.id, 'E-sijil anda sudah sedia', ev.title, '#/sijil/' + r.id);
      });
      // Ahli masih boleh merekod kehadiran sehingga 3 jam selepas tamat.
      if (Date.now() > ev.endAt.getTime() + 3 * JAM) tulis_('events/' + ev.id, { certStatus: 'done' });
    });

    var baki = MailApp.getRemainingDailyQuota();
    if (baki < 1) return;
    tanya_('certificates', [['emailed', 'EQUAL', false]], Math.min(baki, 100)).forEach(function (c) {
      if (Date.now() - mula > HAD_MASA) return;
      var ahli = baca_('members/' + c.uid);
      tulis_('certificates/' + c.id, { emailed: true });
      if (!ahli) return;
      emel_(ahli.email, 'E-sijil: ' + c.eventTitle,
        'Assalamualaikum ' + c.name + ',\n\nTerima kasih kerana menyertai ' + c.eventTitle +
        '. E-sijil anda boleh dilihat dan dimuat turun di sini:\n\n' + pautan_('#/sijil/' + c.id));
    });
  });
}

// ------------------------------------------------------------------ Harian

function tugasHarian() {
  denganKunci_(function () {
    peringatanEsok_(new Date());
    hariLahir_(new Date());
  });
  salinKeSheets();
}

function peringatanEsok_(kini) {
  var esok = hari_(new Date(kini.getTime() + 24 * JAM));
  var mula = new Date(esok + 'T00:00:00+08:00');
  tanya_('events', [['startAt', 'GREATER_THAN_OR_EQUAL', mula], ['startAt', 'LESS_THAN', new Date(mula.getTime() + 24 * JAM)]])
    .forEach(function (ev) {
      if (ev.status !== 'published') return;
      var masa = Utilities.formatDate(ev.startAt, 'Asia/Kuala_Lumpur', 'HH:mm');
      tanya_('registrations', [['eventId', 'EQUAL', ev.id]]).forEach(function (r) {
        maklumAhli_(r.uid, 'ingat_' + ev.id, 'Esok: ' + ev.title, 'Jam ' + masa + ' di ' + ev.venue + '. Jumpa di sana!', '#/program/' + ev.id);
      });
    });
}

function hariLahir_(kini) {
  var h = hari_(kini);
  tanya_('members', [['status', 'EQUAL', 'active']]).forEach(function (m) {
    if (String(m.dob).slice(5) !== h.slice(5)) return;
    maklumAhli_(m.id, 'lahir_' + h.slice(0, 4), 'Selamat hari lahir, ' + m.name.split(/\s+(?:bin|binti|bt|b\.?|a\/l|a\/p)\s+/i)[0].split(/\s+/).slice(0, 2).join(' ') + '!',
      'Semoga sentiasa dirahmati. Salam ingatan daripada keluarga ' + NAMA + '.', '#/akaun');
  });
}

function salinKeSheets() {
  helaian_('Ahli', ['No. ahli', 'Nama', 'Emel', 'Telefon', 'Tarikh lahir', 'Negeri asal', 'Alamat', 'Kampus', 'Jurusan', 'Semester', 'Status', 'Mata', 'Tarikh mohon'],
    senarai_('members').map(function (m) {
      return [m.memberNo, m.name, m.email, m.phone, m.dob, m.stateOrigin, m.address, m.campus, m.course, m.semester, m.status, m.points, m.createdAt];
    }));
  var tajuk = {};
  helaian_('Program', ['Program', 'Mula', 'Tamat', 'Tempat', 'Kategori', 'Status', 'Berdaftar', 'Mata'],
    senarai_('events').map(function (e) {
      tajuk[e.id] = e.title;
      return [e.title, e.startAt, e.endAt, e.venue, e.category, e.status, e.registeredCount, e.points];
    }));
  helaian_('Penyertaan', ['Program', 'No. ahli', 'Nama', 'Kampus', 'Status', 'Masa daftar', 'Masa hadir'],
    senarai_('registrations').map(function (r) {
      return [tajuk[r.eventId] || r.eventId, r.memberNo, r.name, r.campus, r.status, r.createdAt, r.attendedAt];
    }));
  helaian_('Penebusan', ['Ganjaran', 'No. ahli', 'Nama', 'Mata', 'Status', 'Masa'],
    senarai_('redemptions').map(function (r) { return [r.rewardTitle, r.memberNo, r.name, r.cost, r.status, r.createdAt]; }));
}

function helaian_(nama, kepala, baris) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(nama) || ss.insertSheet(nama);
  var data = [kepala].concat(baris.map(function (b) { return b.map(sel_); }));
  sh.clearContents();
  sh.getRange(1, 1, data.length, kepala.length).setValues(data);
  sh.setFrozenRows(1);
  sh.getRange(1, 1, 1, kepala.length).setFontWeight('bold');
}
/** Teks yang ditaip ahli tidak boleh menjadi formula; tanda ' juga mengekalkan sifar di depan nombor telefon. */
function sel_(v) {
  if (v === undefined || v === null) return '';
  return typeof v === 'string' && /^[=+\-@0]/.test(v) ? "'" + v : v;
}

// ------------------------------------------------------------------ Bantuan

/** Peti masuk + tolak untuk seorang ahli. ID tetap menghalang makluman berulang. */
function maklumAhli_(uid, id, tajuk, isi, url) {
  var d = { title: tajuk, body: isi, url: url, createdAt: new Date() };
  if (!cipta_('members/' + uid + '/inbox', id, d)) return;
  d.target = uid;
  cipta_('pushQueue', id + '_' + uid, d);
}

function emel_(kepada, subjek, teks) {
  try {
    MailApp.sendEmail({ to: kepada, subject: subjek, body: teks + '\n\n' + NAMA, name: NAMA });
  } catch (err) {
    console.error('Emel gagal: ' + err);
  }
}

function denganKunci_(kerja) {
  var kunci = LockService.getScriptLock();
  if (!kunci.tryLock(20000)) return; // larian lain sedang memproses giliran yang sama
  try { kerja(); } finally { kunci.releaseLock(); }
}
function prop_(k) {
  var v = PropertiesService.getScriptProperties().getProperty(k);
  if (!v) throw new Error('Script Property ' + k + ' belum diisi.');
  return v;
}
function akaun_() { return JSON.parse(prop_('SERVICE_ACCOUNT')); }
function pautan_(hash) { return prop_('APP_URL').replace(/[#?].*$/, '').replace(/\/?$/, '/') + hash; }
function hari_(d) { return Utilities.formatDate(d, 'Asia/Kuala_Lumpur', 'yyyy-MM-dd'); }
function kumpul_(a, n) { var k = []; for (var i = 0; i < a.length; i += n) k.push(a.slice(i, i + n)); return k; }
function jawab_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function maklum_(t) {
  console.log(t);
  try { SpreadsheetApp.getUi().alert(t); } catch (e) { /* dijalankan dari editor atau pencetus */ }
}

function sahkanToken_(idToken) {
  if (!idToken) return null;
  var r = UrlFetchApp.fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(prop_('FIREBASE_API_KEY')),
    { method: 'post', contentType: 'application/json', payload: JSON.stringify({ idToken: idToken }), muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) return null;
  var u = JSON.parse(r.getContentText()).users;
  return u && u[0] && !u[0].disabled ? u[0].localId : null;
}

/** Token OAuth akaun perkhidmatan (JWT bertandatangan), disimpan 50 minit. */
function tokenAkses_() {
  var cache = CacheService.getScriptCache();
  var ada = cache.get('akses');
  if (ada) return ada;
  var a = akaun_();
  var kini = Math.floor(Date.now() / 1000);
  var b64 = function (s) { return Utilities.base64EncodeWebSafe(s).replace(/=+$/, ''); };
  var isi = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' })) + '.' + b64(JSON.stringify({
    iss: a.client_email, aud: 'https://oauth2.googleapis.com/token', iat: kini, exp: kini + 3600,
    scope: 'https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging',
  }));
  var jwt = isi + '.' + b64(Utilities.computeRsaSha256Signature(isi, a.private_key));
  var r = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', {
    method: 'post', payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: jwt },
  });
  var t = JSON.parse(r.getContentText()).access_token;
  cache.put('akses', t, 3000);
  return t;
}

// ------------------------------------------------------------------ Firestore (REST)

function fs_(kaedah, laluan, badan, terima) {
  var asas = PropertiesService.getScriptProperties().getProperty('FIRESTORE_BASE') || 'https://firestore.googleapis.com/v1/';
  var r = UrlFetchApp.fetch(asas + 'projects/' + akaun_().project_id + '/databases/(default)/documents' + laluan, {
    method: kaedah, contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + tokenAkses_() },
    payload: badan ? JSON.stringify(badan) : undefined,
  });
  var kod = r.getResponseCode();
  if (kod === terima) return null;
  if (kod >= 300) throw new Error('Firestore ' + kod + ' ' + laluan.split('?')[0] + ': ' + r.getContentText().slice(0, 300));
  return JSON.parse(r.getContentText() || '{}');
}
function seg_(p) { return '/' + p.split('/').map(encodeURIComponent).join('/'); }
function baca_(p) { var d = fs_('get', seg_(p), null, 404); return d && dariDok_(d); }
function padam_(p) { fs_('delete', seg_(p), null, 404); }
/** Kemas kini medan yang diberi sahaja; medan lain kekal. */
function tulis_(p, o) {
  var topeng = Object.keys(o).map(function (k) { return 'updateMask.fieldPaths=' + k; }).join('&');
  fs_('patch', seg_(p) + '?' + topeng, { fields: keMedan_(o) });
}
/** true jika dicipta, false jika sudah wujud. */
function cipta_(kol, id, o) { return !!fs_('post', seg_(kol) + '?documentId=' + encodeURIComponent(id), { fields: keMedan_(o) }, 409); }
function senarai_(kol) {
  var hasil = [], token = '';
  do {
    var r = fs_('get', seg_(kol) + '?pageSize=300' + (token ? '&pageToken=' + encodeURIComponent(token) : ''));
    hasil = hasil.concat((r.documents || []).map(dariDok_));
    token = r.nextPageToken;
  } while (token);
  return hasil;
}
function tanya_(kol, syarat, had) {
  var q = { from: [{ collectionId: kol }] };
  if (syarat.length) {
    q.where = { compositeFilter: { op: 'AND', filters: syarat.map(function (s) {
      return { fieldFilter: { field: { fieldPath: s[0] }, op: s[1], value: keNilai_(s[2]) } };
    }) } };
  }
  if (had) q.limit = had;
  return fs_('post', ':runQuery', { structuredQuery: q })
    .filter(function (r) { return r.document; }).map(function (r) { return dariDok_(r.document); });
}
function keMedan_(o) { var m = {}; Object.keys(o).forEach(function (k) { m[k] = keNilai_(o[k]); }); return m; }
function keNilai_(v) {
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (v === null || v === undefined) return { nullValue: null };
  return { stringValue: String(v) };
}
function dariDok_(d) {
  var o = { id: d.name.split('/').pop() };
  Object.keys(d.fields || {}).forEach(function (k) {
    var v = d.fields[k], jenis = Object.keys(v)[0];
    o[k] = jenis === 'integerValue' ? Number(v[jenis]) : jenis === 'timestampValue' ? new Date(v[jenis]) : jenis === 'nullValue' ? null : v[jenis];
  });
  return o;
}
