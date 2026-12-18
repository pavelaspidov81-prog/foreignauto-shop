/**
 * Foreign Auto 5280: invoice backend (Google Apps Script).
 *
 * Paste this whole file into Extensions -> Apps Script of the shop's
 * "Foreign Auto Invoices" Google Sheet, then run setup() once and deploy
 * it as a web app (Execute as: Me, Who has access: Anyone).
 *
 * What it does for every invoice sent from foreignauto.shop/invoice/:
 *   - checks the shop PIN,
 *   - gives the next number (starts at 1001: 1001, 1002, ...),
 *   - adds a row to the "Invoices" sheet (all invoices),
 *   - adds a row to the "Cash", "Card", "Zelle" or "Check" sheet by how it was paid
 *     (cash + card: a row in each, with that part of the amount),
 *   - saves the PDF to the "Foreign Auto Invoices" folder on Google Drive,
 *   - emails the PDF to the shop (and to the customer when asked).
 */

// ====== Settings: change these lines, then run setup() ======
var PIN = '1234';                 // PIN the staff type on the invoice page
var START_NUMBER = 1001;           // first invoice number from this system (owner chose to start at 1001)
var SHOP_EMAIL = '';              // where invoices go; empty = this Google account's email
var SHEET_ID = '';                // only for a standalone script: the Sheet's ID from its address (/d/<ID>/edit); empty = the Sheet this script is attached to
// =================================================================

var SHEET = 'Invoices';
var FOLDER = 'Foreign Auto Invoices';
var PREFIX = '';
var PAY_SHEETS = { cash: 'Cash', card: 'Card', zelle: 'Zelle', check: 'Check' };
var PAY_COLORS = { cash: '#E5F4E4', card: '#E7F1FB', zelle: '#EFE7FB', check: '#FBF3E2' };
var PAY_NAMES = { cash: 'Cash', card: 'Card', cash_card: 'Cash + card', zelle: 'Zelle', check: 'Check' };
var PAY_HEAD = ['Number', 'Date', 'Customer', 'Phone', 'Vehicle', 'Amount', 'Invoice total', 'Paid how', 'Technician', 'PDF'];
var HEAD = ['Number', 'Date', 'Warranty until', 'Customer', 'Phone', 'Email', 'Address',
  'Vehicle', 'VIN', 'Mileage', 'Plate', 'Date in', 'Payment due', 'Work and parts', 'Parts', 'Labor', 'Shop supply', 'Discount',
  'Subtotal', 'Tax', 'Card fee', 'Total', 'Cash', 'Card', 'Zelle', 'Check', 'Payment', 'Repairs by', 'Notes', 'PDF', 'Saved at', 'ID'];

/** Run once from the editor: saves the settings, creates the sheet and the Drive folder. */
function setup() {
  var p = PropertiesService.getScriptProperties();
  p.setProperty('PIN', String(PIN));
  p.setProperty('SHOP_EMAIL', SHOP_EMAIL || Session.getEffectiveUser().getEmail());
  if (!p.getProperty('NEXT')) p.setProperty('NEXT', String(START_NUMBER));
  sheet_();
  Object.keys(PAY_SHEETS).forEach(paySheet_);
  folder_();
  Logger.log('Ready. Invoices go to ' + p.getProperty('SHOP_EMAIL') + '. Next number: ' + PREFIX + pad_(p.getProperty('NEXT')));
}

/** The invoice Sheet: the one this script is attached to, or SHEET_ID for a standalone script. */
function book_() {
  return SHEET_ID ? SpreadsheetApp.openById(SHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function doGet() {
  return ContentService.createTextOutput('Foreign Auto 5280 invoice service is running.');
}

function doPost(e) {
  try {
    var req = JSON.parse(e.postData.contents);
    var p = PropertiesService.getScriptProperties();
    if (!p.getProperty('PIN')) return out_({ ok: false, error: 'setup() was not run' });
    if (String(req.pin) !== p.getProperty('PIN')) return out_({ ok: false, error: 'pin' });
    if (req.action === 'ping') return out_({ ok: true });
    if (req.action === 'save') return out_(save_(req, p));
    return out_({ ok: false, error: 'unknown action' });
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  }
}

function save_(req, p) {
  var d = req.data || {};
  var sh = sheet_();
  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  var no;
  try {
    // A resend of the same invoice (the network dropped after it was saved) gets the same number.
    if (req.uid) {
      var hit = sh.getRange(1, HEAD.length, Math.max(sh.getLastRow(), 1), 1)
        .createTextFinder(String(req.uid)).matchEntireCell(true).findNext();
      if (hit) return { ok: true, no: sh.getRange(hit.getRow(), 1).getValue(), repeat: true };
    }
    var n = Number(p.getProperty('NEXT') || '1');
    no = PREFIX + pad_(n);
    p.setProperty('NEXT', String(n + 1));
    sh.appendRow(row_(no, d, '', req.uid));
    SpreadsheetApp.flush();
  } finally {
    lock.releaseLock();
  }

  var r = findRow_(sh, no);
  var html = String(req.html || '').replace(/\{\{NO\}\}/g, no);
  var pdf = Utilities.newBlob(html, 'text/html', no + '.html').getAs('application/pdf').setName(no + '.pdf');
  var file = folder_().createFile(pdf);
  if (r) sh.getRange(r, HEAD.indexOf('PDF') + 1).setValue(file.getUrl());
  payRows_(no, d, file.getUrl());

  var total = money_(d.sum && d.sum.total);
  var shopEmail = p.getProperty('SHOP_EMAIL');
  MailApp.sendEmail({
    to: shopEmail,
    subject: 'Invoice ' + no + ' · ' + (d.c_name || '') + ' · ' + (d.v_car || '') + ' · ' + total,
    htmlBody: mailHtml_(no, d, 'shop', file.getUrl()),
    attachments: [pdf],
    name: 'Foreign Auto 5280'
  });

  var sentClient = false;
  if (d.emailClient && d.c_email && req.clientHtml) {
    var chtml = String(req.clientHtml).replace(/\{\{NO\}\}/g, no);
    var cpdf = Utilities.newBlob(chtml, 'text/html', no + '.html').getAs('application/pdf').setName('Foreign-Auto-5280-' + no + '.pdf');
    var ru = d.lang === 'ru';
    MailApp.sendEmail({
      to: d.c_email,
      replyTo: shopEmail,
      name: 'Foreign Auto 5280',
      subject: ru ? 'Ваш инвойс ' + no + ' и гарантия · Foreign Auto 5280' : 'Your invoice ' + no + ' and warranty · Foreign Auto 5280',
      htmlBody: mailHtml_(no, d, ru ? 'ru' : 'en'),
      attachments: [cpdf]
    });
    sentClient = true;
  }
  return { ok: true, no: no, pdf: file.getUrl(), sentClient: sentClient };
}

function row_(no, d, pdfUrl, uid) {
  var s = d.sum || {};
  var items = (d.items || []).map(function (i) {
    return (i.pn ? i.pn + ' ' : '') + i.desc + (i.cond === 'cust' ? ' (customer provided own parts)' : '') + (Number(i.price) > 0 ? (i.cond === 'used' ? ' (USED, ' + (Number(i.uw) ? i.uw + ' mo warranty' : 'as is') + ')' : i.oem ? ' (new OEM)' : '') : '') +
      (Number(i.price) > 0 ? ' · ' + (i.qty || 1) + ' × ' + money_(i.price) : '') +
      (i.laborAmt ? ' · labor ' + (i.hours ? i.hours + ' h ' : '') + money_(i.laborAmt) : '') + ' = ' + money_(i.amount);
  }).join('\n');
  var date = d.date ? new Date(d.date + 'T12:00:00') : new Date();
  var until = new Date(date); until.setFullYear(until.getFullYear() + 1);
  var pd = paid_(d);
  var day = function (v) { return v ? new Date(v + 'T12:00:00') : ''; };
  return [no, date, until, d.c_name, "'" + (d.c_phone || ''), d.c_email, d.c_addr,
    d.v_car, d.v_vin, d.v_miles, d.v_plate, day(d.dateIn), day(d.due), items, s.parts, s.labor, s.supply || 0, s.discount || 0,
    s.subtotal, s.tax, s.fee || 0, s.total, pd.cash, pd.card, pd.zelle, pd.check, PAY_NAMES[d.pay] || d.pay, d.tech, d.notes, pdfUrl, new Date(), uid || ''];
}

function sheet_() {
  var ss = book_();
  var sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET, 0);
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#E4ECF5');
    sh.getRange('B:C').setNumberFormat('mm/dd/yyyy');
    sh.getRange('L:M').setNumberFormat('mm/dd/yyyy');
    sh.getRange('O:Z').setNumberFormat('$#,##0.00');
    sh.getRange('AE:AE').setNumberFormat('mm/dd/yyyy hh:mm');
    sh.setColumnWidth(12, 320);
    sh.hideColumns(HEAD.length);
  }
  return sh;
}

/** Cash and card amounts of an invoice. */
function paid_(d) {
  var total = Number(d.sum && d.sum.total || 0);
  var o = { cash: 0, card: 0, zelle: 0, check: 0 };
  if (d.paid) { Object.keys(o).forEach(function (k) { o[k] = Number(d.paid[k] || 0); }); return o; }
  o[PAY_SHEETS[d.pay] ? d.pay : 'cash'] = total;
  return o;
}

/** One row on the Cash sheet and/or the Card sheet, with the part paid that way. */
function payRows_(no, d, pdfUrl) {
  var p = paid_(d);
  var how = PAY_NAMES[d.pay] || d.pay;
  var date = d.date ? new Date(d.date + 'T12:00:00') : new Date();
  Object.keys(PAY_SHEETS).forEach(function (k) {
    if (p[k] > 0) {
      paySheet_(k).appendRow([no, date, d.c_name, "'" + (d.c_phone || ''), d.v_car, p[k],
        d.sum && d.sum.total, how, d.tech, pdfUrl]);
    }
  });
}

function paySheet_(k) {
  var ss = book_();
  var sh = ss.getSheetByName(PAY_SHEETS[k]);
  if (!sh) {
    sh = ss.insertSheet(PAY_SHEETS[k], Object.keys(PAY_SHEETS).indexOf(k) + 1);
    sh.appendRow(PAY_HEAD);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, PAY_HEAD.length).setFontWeight('bold').setBackground(PAY_COLORS[k]);
    sh.getRange('B:B').setNumberFormat('mm/dd/yyyy');
    sh.getRange('F:G').setNumberFormat('$#,##0.00');
  }
  return sh;
}

function folder_() {
  var p = PropertiesService.getScriptProperties();
  var id = p.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  var it = DriveApp.getFoldersByName(FOLDER);
  var f = it.hasNext() ? it.next() : DriveApp.createFolder(FOLDER);
  p.setProperty('FOLDER_ID', f.getId());
  return f;
}

function findRow_(sh, no) {
  var hit = sh.getRange(1, 1, sh.getLastRow(), 1).createTextFinder(no).matchEntireCell(true).findNext();
  return hit ? hit.getRow() : 0;
}

function pad_(n) { return ('0000' + n).slice(-Math.max(4, String(n).length)); }
function money_(n) { return '$' + Number(n || 0).toFixed(2); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- email body ----------
   The invoice itself travels as the attached PDF. The email is a short, quiet cover note
   with inline styles only (Gmail and Apple Mail drop <style> blocks and squeeze wide tables). */
var SHOP_INFO = {
  name: 'Foreign Auto 5280 LLC', owner: 'Pavel Aspidov',
  addr: '3720 S Ouray Way, Aurora, CO 80013', phone: '(720) 937-3445', tel: '+17209373445',
  email: 'foreignauto5280@gmail.com', web: 'foreignauto.shop',
  logo: 'https://foreignauto.shop/invoice/logo.png'
};
function esc_(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function longDate_(iso, lang) {
  var d = iso instanceof Date ? iso : new Date(String(iso || '') + 'T12:00:00');
  if (isNaN(d)) d = new Date();
  if (lang === 'ru') {
    var m = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    return d.getDate() + ' ' + m[d.getMonth()] + ' ' + d.getFullYear() + ' г.';
  }
  return Utilities.formatDate(d, 'America/Denver', 'MMMM d, yyyy');
}
function mailHtml_(no, d, kind, pdfUrl) {
  var ru = kind === 'ru';
  var s = d.sum || {};
  var date = d.date ? new Date(d.date + 'T12:00:00') : new Date();
  var until = new Date(date); until.setFullYear(until.getFullYear() + 1);
  var first = String(d.c_name || '').trim().split(/\s+/)[0] || '';
  var pays = ru ? { cash: 'наличные', card: 'карта', cash_card: 'наличные и карта', zelle: 'Zelle', check: 'чек' }
                : { cash: 'Cash', card: 'Card', cash_card: 'Cash and card', zelle: 'Zelle', check: 'Check' };
  var T = ru ? {
    hi: first ? 'Здравствуйте, ' + esc_(first) + '!' : 'Здравствуйте!',
    lead: 'Спасибо, что доверили нам свою машину. Инвойс и гарантийные условия во вложении (PDF).',
    no: 'Инвойс', date: 'Дата', car: 'Автомобиль', total: 'Итого', paid: 'Оплата',
    war: 'Гарантия', warText: 'запчасти и работа, до ' + longDate_(until, 'ru') + ' или 12 000 миль, что наступит раньше',
    q: 'Если появятся вопросы по ремонту или гарантии, просто ответьте на это письмо или позвоните нам.',
    bye: 'С уважением,'
  } : {
    hi: first ? 'Hi ' + esc_(first) + ',' : 'Hello,',
    lead: 'Thank you for trusting us with your car. Your invoice and warranty terms are attached as a PDF.',
    no: 'Invoice', date: 'Date', car: 'Vehicle', total: 'Total', paid: 'Payment',
    war: 'Warranty', warText: 'parts and labor, through ' + longDate_(until, 'en') + ' or 12,000 miles, whichever comes first',
    q: 'If you have any questions about the repair or the warranty, just reply to this email or give us a call.',
    bye: 'Best regards,'
  };
  var used = (d.items || []).some(function (i) { return i.cond === 'used' && Number(i.price) > 0; });
  if (used) T.warText += ru ? '; для б/у запчастей свой срок, указан в инвойсе' : '; used parts have their own shorter term, shown on the invoice';
  if (kind === 'shop') {
    T.hi = 'New invoice ' + esc_(no);
    T.lead = esc_(d.c_name) + (d.c_phone ? ' · ' + esc_(d.c_phone) : '') + (d.c_email ? ' · ' + esc_(d.c_email) : '');
  }
  var font = "font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;";
  var row = function (k, v, strong) {
    return '<tr><td style="' + font + 'padding:9px 0;border-top:1px solid #E6EAF0;color:#6B7684;font-size:14px;width:40%;vertical-align:top">' + k + '</td>' +
      '<td style="' + font + 'padding:9px 0;border-top:1px solid #E6EAF0;color:#1E2833;font-size:14px;text-align:right;' + (strong ? 'font-weight:600;' : '') + '">' + v + '</td></tr>';
  };
  var rows = row(T.no, esc_(no)) + row(T.date, longDate_(date, ru ? 'ru' : 'en')) +
    (d.v_car ? row(T.car, esc_(d.v_car)) : '') +
    row(T.total, money_(s.total).replace(/\B(?=(\d{3})+(?!\d))/g, ','), true) +
    (d.pay ? row(T.paid, pays[d.pay] || esc_(d.pay)) : '') +
    row(T.war, T.warText);
  return '<!doctype html><html><body style="margin:0;padding:0;background:#F4F6F9">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F4F6F9"><tr><td align="center" style="padding:28px 12px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border:1px solid #E6EAF0;border-radius:10px">' +
    '<tr><td style="padding:28px 32px 8px"><img src="' + SHOP_INFO.logo + '" alt="Foreign Auto 5280" width="180" style="display:block;width:180px;max-width:60%;height:auto;border:0"></td></tr>' +
    '<tr><td style="' + font + 'padding:16px 32px 0;color:#1E2833;font-size:15px;line-height:1.6">' +
      '<p style="margin:0 0 12px">' + T.hi + '</p>' +
      '<p style="margin:0 0 20px;color:#3D4855">' + T.lead + '</p>' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-bottom:1px solid #E6EAF0;margin:0 0 22px">' + rows + '</table>' +
      (kind === 'shop'
        ? (pdfUrl ? '<p style="margin:0 0 24px"><a href="' + pdfUrl + '" style="color:#3F6FA8">PDF in Google Drive</a></p>' : '')
        : '<p style="margin:0 0 20px;color:#3D4855">' + T.q + '</p>' +
          '<p style="margin:0 0 4px;color:#3D4855">' + T.bye + '</p>' +
          '<p style="margin:0 0 26px;color:#1E2833">' + SHOP_INFO.owner + '<br><span style="color:#6B7684">Foreign Auto 5280</span></p>') +
    '</td></tr>' +
    '<tr><td style="' + font + 'padding:16px 32px 22px;border-top:1px solid #E6EAF0;color:#8A94A1;font-size:12px;line-height:1.6">' +
      SHOP_INFO.name + ' · ' + SHOP_INFO.addr + '<br>' +
      '<a href="tel:' + SHOP_INFO.tel + '" style="color:#8A94A1;text-decoration:none">' + SHOP_INFO.phone + '</a> · ' +
      '<a href="https://' + SHOP_INFO.web + '" style="color:#8A94A1;text-decoration:none">' + SHOP_INFO.web + '</a>' +
    '</td></tr></table></td></tr></table></body></html>';
}
