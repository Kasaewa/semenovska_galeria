/**
 * SEMENOVSKA – skrypt sklepu (Google Apps Script)
 * Wklej CAŁY ten plik w: Arkusz → Rozszerzenia → Apps Script → Kod.gs
 *
 * Co robi:
 *  - podaje stronie listę produktów z zakładki „produkty”
 *  - przyjmuje zamówienia ze strony: rezerwuje sztuki, zapisuje w zakładce „zamowienia”,
 *    wysyła potwierdzenie klientce i powiadomienie Tobie
 *  - gdy zmienisz status zamówienia na „opłacone”/„wysłane” → produkty dostają „sprzedane”,
 *    na „anulowane” → wracają na „dostępne”
 *  - codziennie rano anuluje zamówienia nieopłacone dłużej niż termin płatności
 */

// ======================= USTAWIENIA =======================
const CONFIG = {
  nazwaSklepu: 'Semenovska',
  emailPowiadomien: 'kontakt@semenovska.pl', // tu przychodzą powiadomienia o zamówieniach
  wyslijJako: 'kontakt@semenovska.pl',       // adres „Wyślij jako” z Gmaila; jeśli nie jest ustawiony, wyśle z Twojego Gmaila
  odbiorca: 'Yuliia Semenovska',
  konto: '',                                 // numer konta do przelewu
  blikTelefon: '537 786 400',
  terminPlatnosciDni: 5,
  autoZwalnianie: true,                      // false = nie anuluj automatycznie nieopłaconych
  strona: 'https://semenovska.pl',
  dostawa: {
    paczkomat: { nazwa: 'InPost Paczkomat', cena: 15 },
    kurier:    { nazwa: 'InPost Kurier',    cena: 20 }
  },
  platnosci: {
    przelew: 'Przelew tradycyjny',
    blik: 'BLIK na telefon'
  }
};
// ==========================================================

const ARK_PRODUKTY = 'produkty';
const ARK_ZAMOWIENIA = 'zamowienia';
const ZAM_KOLUMNY = ['data', 'numer', 'status', 'imie', 'email', 'telefon', 'dostawa', 'adres', 'produkty', 'id_produktow', 'suma', 'platnosc', 'uwagi'];
const TZ = 'Europe/Warsaw';

// ---------- pomocnicze ----------
function arkusz_(nazwa) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nazwa);
  if (!sh) throw new Error('Brak zakładki „' + nazwa + '”');
  return sh;
}
function slug_(s) {
  return String(s).toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}
function liczba_(v) {
  if (v === '' || v == null) return NaN;
  const n = Number(String(v).replace(/\s/g, '').replace(',', '.').replace(/[^\d.]/g, ''));
  return n > 0 ? n : NaN;
}
function zl_(n) { return (Math.round(n * 100) / 100).toString().replace('.', ',') + ' zł'; }
function esc_(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function json_(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }
function wyczyscCache_() { try { CacheService.getScriptCache().remove('produkty'); } catch (e) {} }

/** Czyta zakładkę produkty. Zwraca {sheet, kol (mapa nazwa→nr kolumny od 0), lista[]} */
function produkty_() {
  const sh = arkusz_(ARK_PRODUKTY);
  const dane = sh.getDataRange().getValues();
  const nagl = dane[0].map(h => String(h).trim().toLowerCase());
  const kol = {};
  nagl.forEach((h, i) => kol[h] = i);
  ['nazwa', 'status', 'cena'].forEach(k => { if (!(k in kol)) throw new Error('Brak kolumny „' + k + '” w zakładce produkty'); });
  const widziane = {};
  const lista = [];
  for (let r = 1; r < dane.length; r++) {
    const w = dane[r];
    const nazwa = String(w[kol.nazwa] || '').trim();
    if (!nazwa) continue;
    let id = slug_(nazwa) || 'produkt';
    if (widziane[id]) id += '-' + (++widziane[id]); else widziane[id] = 1;
    const zdj = ['zdjecie1', 'zdjecie2', 'zdjecie3', 'zdjecie4'].filter(k => k in kol).map(k => String(w[kol[k]] || '').trim()).filter(Boolean);
    lista.push({
      id: id, wiersz: r + 1, nazwa: nazwa,
      kategoria: 'kategoria' in kol ? String(w[kol.kategoria] || '').trim() : '',
      opis: 'opis' in kol ? String(w[kol.opis] || '') : '',
      cena: liczba_(w[kol.cena]),
      status: String(w[kol.status] || '').trim().toLowerCase(),
      zdjecia: zdj
    });
  }
  return { sheet: sh, kol: kol, lista: lista };
}
function ustawStatus_(P, ids, nowy, tylkoJesli) {
  ids.forEach(id => {
    const p = P.lista.find(x => x.id === id);
    if (!p) return;
    if (tylkoJesli && !tylkoJesli(p)) return;
    P.sheet.getRange(p.wiersz, P.kol.status + 1).setValue(nowy);
    p.status = nowy;
  });
}

// ---------- strona pobiera produkty ----------
function doGet(e) {
  try {
    const cache = CacheService.getScriptCache();
    const c = cache.get('produkty');
    if (c) return ContentService.createTextOutput(c).setMimeType(ContentService.MimeType.JSON);
    const out = produkty_().lista.filter(p => p.status !== 'ukryte').map(p => ({
      id: p.id, nazwa: p.nazwa, kategoria: p.kategoria, opis: p.opis,
      cena: isNaN(p.cena) ? null : p.cena, status: p.status || 'dostępne', zdjecia: p.zdjecia
    }));
    const txt = JSON.stringify({ ok: true, produkty: out });
    try { cache.put('produkty', txt, 60); } catch (x) {}
    return ContentService.createTextOutput(txt).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return json_({ ok: false, blad: String(err.message || err) });
  }
}

// ---------- strona wysyła zamówienie ----------
function doPost(e) {
  let z;
  try { z = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, blad: 'Nieprawidłowe dane.' }); }
  if (z.www) return json_({ ok: true, numer: '-' });            // pułapka na boty
  const t = k => String(z[k] == null ? '' : z[k]).trim().slice(0, 300);

  // walidacja
  const ids = Array.isArray(z.produkty) ? [...new Set(z.produkty.map(String))].slice(0, 20) : [];
  const dost = CONFIG.dostawa[t('dostawa')];
  const plat = CONFIG.platnosci[t('platnosc')];
  const bledy = [];
  if (!ids.length) bledy.push('pusty koszyk');
  if (!dost) bledy.push('sposób dostawy');
  if (!plat) bledy.push('sposób płatności');
  if (t('imie').length < 3) bledy.push('imię i nazwisko');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t('email'))) bledy.push('e-mail');
  if (t('tel').replace(/\D/g, '').length < 9) bledy.push('telefon');
  if (t('dostawa') === 'paczkomat' && t('paczkomat').length < 4) bledy.push('kod paczkomatu');
  if (t('dostawa') === 'kurier' && (!t('ulica') || !/^\d{2}-\d{3}$/.test(t('kod')) || !t('miasto'))) bledy.push('adres');
  if (z.zgoda !== true) bledy.push('akceptacja regulaminu');
  if (bledy.length) return json_({ ok: false, blad: 'Sprawdź: ' + bledy.join(', ') + '.' });

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return json_({ ok: false, blad: 'Sklep jest chwilowo zajęty. Spróbuj za chwilę.' });
  let wynik;
  try {
    const P = produkty_();
    const wybrane = ids.map(id => P.lista.find(p => p.id === id));
    const niedostepne = ids.filter((id, i) => { const p = wybrane[i]; return !p || p.status !== 'dostępne' || !(p.cena > 0); });
    if (niedostepne.length) {
      return json_({ ok: false, niedostepne: niedostepne,
        nazwy: niedostepne.map(id => (P.lista.find(p => p.id === id) || {}).nazwa).filter(Boolean),
        blad: 'Część sztuk jest już niedostępna.' });
    }
    const shZ = arkusz_(ARK_ZAMOWIENIA);
    const teraz = new Date();
    const numer = 'S' + Utilities.formatDate(teraz, TZ, 'yyMMdd') + '-' + String(shZ.getLastRow()).padStart(3, '0');
    const produktySuma = wybrane.reduce((s, p) => s + p.cena, 0);
    const suma = produktySuma + dost.cena;
    const adres = t('dostawa') === 'paczkomat' ? 'Paczkomat ' + t('paczkomat').toUpperCase() : t('ulica') + ', ' + t('kod') + ' ' + t('miasto');

    ustawStatus_(P, ids, 'zarezerwowane');
    shZ.appendRow([teraz, numer, 'nowe', t('imie'), t('email'), t('tel'), dost.nazwa, adres,
      wybrane.map(p => p.nazwa + ' (' + zl_(p.cena) + ')').join(', '), ids.join(','), suma, plat, t('uwagi')]);
    SpreadsheetApp.flush();
    wyczyscCache_();

    wynik = {
      ok: true, numer: numer,
      produkty: wybrane.map(p => ({ nazwa: p.nazwa, cena: p.cena })),
      dostawa: { nazwa: dost.nazwa, cena: dost.cena }, adres: adres,
      suma: suma, platnosc: t('platnosc'), platnoscNazwa: plat,
      odbiorca: CONFIG.odbiorca, konto: CONFIG.konto, blikTelefon: CONFIG.blikTelefon, terminDni: CONFIG.terminPlatnosciDni
    };
  } finally {
    lock.releaseLock();
  }

  // maile – błąd wysyłki nie psuje zamówienia
  try { mailDoKlientki_(wynik, t('imie'), t('email')); wynik.mailWyslany = true; } catch (x) { wynik.mailWyslany = false; console.error(x); }
  try { mailDoMnie_(wynik, z, t); } catch (x) { console.error(x); }
  return json_(wynik);
}

// ---------- maile ----------
function wyslij_(do_, temat, html, opcje) {
  const o = Object.assign({ htmlBody: html, name: CONFIG.nazwaSklepu }, opcje || {});
  try {
    if (CONFIG.wyslijJako && GmailApp.getAliases().indexOf(CONFIG.wyslijJako) >= 0) o.from = CONFIG.wyslijJako;
  } catch (x) {}
  if (!o.replyTo && CONFIG.wyslijJako) o.replyTo = CONFIG.wyslijJako;
  GmailApp.sendEmail(do_, temat, html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), o);
}
function tabela_(w) {
  return '<table style="border-collapse:collapse;margin:12px 0">' +
    w.produkty.map(p => '<tr><td style="padding:4px 16px 4px 0">' + esc_(p.nazwa) + '</td><td align="right">' + zl_(p.cena) + '</td></tr>').join('') +
    '<tr><td style="padding:4px 16px 4px 0">Dostawa: ' + esc_(w.dostawa.nazwa) + '</td><td align="right">' + zl_(w.dostawa.cena) + '</td></tr>' +
    '<tr><td style="padding:8px 16px 4px 0;border-top:1px solid #ccc"><b>Do zapłaty</b></td><td align="right" style="border-top:1px solid #ccc"><b>' + zl_(w.suma) + '</b></td></tr></table>';
}
function platnoscHtml_(w) {
  if (w.platnosc === 'blik') {
    return '<p><b>Przelew BLIK na telefon</b><br>Numer: <b>' + esc_(w.blikTelefon) + '</b><br>Odbiorca: ' + esc_(w.odbiorca) +
      '<br>Kwota: <b>' + zl_(w.suma) + '</b><br>Tytuł: <b>' + esc_(w.numer) + '</b></p>';
  }
  return '<p><b>Przelew tradycyjny</b><br>Odbiorca: ' + esc_(w.odbiorca) + '<br>Numer konta: <b>' + esc_(w.konto || '(podam w osobnej wiadomości)') +
    '</b><br>Kwota: <b>' + zl_(w.suma) + '</b><br>Tytuł: <b>' + esc_(w.numer) + '</b></p>';
}
function mailDoKlientki_(w, imie, email) {
  const html = '<div style="font-family:Arial,sans-serif;color:#3A362E;max-width:560px">' +
    '<p>Dzień dobry ' + esc_(imie.split(' ')[0]) + ',</p>' +
    '<p>dziękuję za zamówienie <b>' + esc_(w.numer) + '</b> – przyjęłam je do realizacji. Zamówione sztuki są zarezerwowane dla Ciebie.</p>' +
    tabela_(w) +
    '<p>Dostawa: ' + esc_(w.dostawa.nazwa) + ' – ' + esc_(w.adres) + '</p>' +
    '<p>Prosimy o płatność w ciągu ' + w.terminDni + ' dni:</p>' + platnoscHtml_(w) +
    '<p>Wysyłam w ciągu 5 dni roboczych od zaksięgowania wpłaty. Po nadaniu paczki InPost przyśle Ci numer do śledzenia.</p>' +
    '<p style="font-size:13px;color:#6B6454">Regulamin (z informacją o prawie odstąpienia od umowy w ciągu 14 dni i wzorem formularza): ' +
    '<a href="' + CONFIG.strona + '/zasady-zakupu.html">' + CONFIG.strona.replace('https://', '') + '/zasady-zakupu.html</a><br>' +
    'Polityka prywatności: <a href="' + CONFIG.strona + '/polityka-prywatnosci.html">' + CONFIG.strona.replace('https://', '') + '/polityka-prywatnosci.html</a></p>' +
    '<p>Pozdrawiam ciepło ✦<br>Julia · ' + esc_(CONFIG.nazwaSklepu) + '</p></div>';
  wyslij_(email, 'Potwierdzenie zamówienia ' + w.numer + ' – ' + CONFIG.nazwaSklepu, html);
}
function mailDoMnie_(w, z, t) {
  const html = '<div style="font-family:Arial,sans-serif">' +
    '<h2>Nowe zamówienie ' + esc_(w.numer) + ' – ' + zl_(w.suma) + '</h2>' + tabela_(w) +
    '<p><b>' + esc_(t('imie')) + '</b><br>' + esc_(t('email')) + '<br>' + esc_(t('tel')) + '</p>' +
    '<p>' + esc_(w.dostawa.nazwa) + ': ' + esc_(w.adres) + '<br>Płatność: ' + esc_(w.platnoscNazwa) + '</p>' +
    (t('uwagi') ? '<p>Uwagi: ' + esc_(t('uwagi')) + '</p>' : '') +
    '<p>Sztuki są już oznaczone jako „zarezerwowane”. Gdy wpłata dojdzie, zmień status zamówienia na „opłacone” w arkuszu:<br>' +
    '<a href="' + SpreadsheetApp.getActiveSpreadsheet().getUrl() + '">otwórz arkusz</a></p>' +
    (w.mailWyslany === false ? '<p style="color:#9b2c2c"><b>Uwaga: nie udało się wysłać potwierdzenia do klientki – napisz do niej ręcznie.</b></p>' : '') +
    '</div>';
  wyslij_(CONFIG.emailPowiadomien, 'Zamówienie ' + w.numer + ' – ' + zl_(w.suma), html, { replyTo: t('email') });
}

// ---------- zmiana statusu zamówienia w arkuszu ----------
function onEdit(e) {
  try {
    const sh = e.range.getSheet();
    if (sh.getName() === ARK_PRODUKTY) { wyczyscCache_(); return; }
    if (sh.getName() !== ARK_ZAMOWIENIA || e.range.getRow() < 2) return;
    const kStatus = ZAM_KOLUMNY.indexOf('status') + 1;
    if (e.range.getColumn() !== kStatus || e.range.getNumColumns() !== 1) return;
    for (let r = e.range.getRow(); r <= e.range.getLastRow(); r++) przeliczZamowienie_(sh, r);
    wyczyscCache_();
  } catch (x) { console.error(x); }
}
function przeliczZamowienie_(sh, r) {
  const w = sh.getRange(r, 1, 1, ZAM_KOLUMNY.length).getValues()[0];
  const status = String(w[ZAM_KOLUMNY.indexOf('status')]).trim().toLowerCase();
  const numer = String(w[ZAM_KOLUMNY.indexOf('numer')]);
  const ids = String(w[ZAM_KOLUMNY.indexOf('id_produktow')]).split(',').map(s => s.trim()).filter(Boolean);
  if (!ids.length) return;
  const P = produkty_();
  if (status === 'opłacone' || status === 'oplacone' || status === 'wysłane' || status === 'wyslane') {
    ustawStatus_(P, ids, 'sprzedane', p => p.status !== 'ukryte');
  } else if (status === 'anulowane') {
    ustawStatus_(P, ids, 'dostępne', p => p.status === 'zarezerwowane');
  } else if (status === 'nowe') {
    ustawStatus_(P, ids, 'zarezerwowane', p => p.status === 'dostępne');
  }
}

// ---------- codziennie: anuluj nieopłacone po terminie ----------
function zwolnijRezerwacje() {
  if (!CONFIG.autoZwalnianie) return;
  const sh = arkusz_(ARK_ZAMOWIENIA);
  const dane = sh.getDataRange().getValues();
  const kData = ZAM_KOLUMNY.indexOf('data'), kStatus = ZAM_KOLUMNY.indexOf('status'), kNumer = ZAM_KOLUMNY.indexOf('numer');
  const granica = Date.now() - CONFIG.terminPlatnosciDni * 24 * 3600 * 1000;
  const anulowane = [];
  for (let r = 1; r < dane.length; r++) {
    const d = dane[r][kData];
    if (String(dane[r][kStatus]).trim().toLowerCase() === 'nowe' && d instanceof Date && d.getTime() < granica) {
      sh.getRange(r + 1, kStatus + 1).setValue('anulowane');
      przeliczZamowienie_(sh, r + 1);
      anulowane.push(dane[r][kNumer]);
    }
  }
  if (anulowane.length) {
    wyczyscCache_();
    wyslij_(CONFIG.emailPowiadomien, 'Anulowane nieopłacone zamówienia: ' + anulowane.join(', '),
      '<p>Minęło ' + CONFIG.terminPlatnosciDni + ' dni bez wpłaty, więc anulowałam zamówienia: <b>' + anulowane.map(esc_).join(', ') +
      '</b>.<br>Ich sztuki wróciły na „dostępne”. Jeśli wpłata jednak przyszła – zmień status z powrotem na „opłacone”.</p>');
  }
}

// ---------- uruchom RAZ po wklejeniu skryptu ----------
function setup() {
  produkty_();
  arkusz_(ARK_ZAMOWIENIA);
  ScriptApp.getProjectTriggers().filter(tr => tr.getHandlerFunction() === 'zwolnijRezerwacje').forEach(tr => ScriptApp.deleteTrigger(tr));
  ScriptApp.newTrigger('zwolnijRezerwacje').timeBased().everyDays(1).atHour(8).inTimezone(TZ).create();
  const aliasy = GmailApp.getAliases();
  console.log('Gotowe. Produktów: ' + produkty_().lista.length + '. Aliasy Gmaila: ' + (aliasy.join(', ') || 'brak') +
    (aliasy.indexOf(CONFIG.wyslijJako) < 0 ? ' – maile pójdą z Twojego Gmaila, odpowiedzi trafią na ' + CONFIG.wyslijJako : ''));
}
