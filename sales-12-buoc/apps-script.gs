/**
 * Nhận dữ liệu từ trang "Sales 12 bước" (GitHub Pages) và ghi vào Google Sheet này.
 * Cách cài: Tiện ích mở rộng → Apps Script → dán toàn bộ file này → Triển khai → Tùy chọn triển khai mới
 *   → Loại: Ứng dụng web · Thực thi với tư cách: Tôi · Người có quyền truy cập: Bất kỳ ai → Triển khai
 *   → sao chép URL ứng dụng web (kết thúc bằng /exec).
 */
var PLAN_KEYS = ['m10','t10','m11','t11','m12','t12','A','rB','B','rC','C','rD','D','npk','names','rE','E','rF1','rF2','F','aA','aB','aC','aD','aF'];

function doPost(e) {
  var p = (e && e.parameter) || {};
  var gad = clean_(p.gad), ga = clean_(p.ga);
  if (!gad || !ga) return out_('missing');
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var now = new Date();
    ss.getSheetByName('Log').appendRow([now, clean_(p.event), gad, ga, clean_(p.page), clean_(p.note), clean_(p.ua)]);
    if (p.event === 'plan') {
      var d = {};
      try { d = JSON.parse(p.data || '{}'); } catch (err) {}
      var row = [now, gad, ga].concat(PLAN_KEYS.map(function (k) {
        var v = d[k];
        return (typeof v === 'number' && isFinite(v)) ? v : '';
      }));
      ss.getSheetByName('KeHoach').appendRow(row);
    }
    return out_('ok');
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return out_('ok'); }

function clean_(v) {
  v = String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, 150);
  if (/^[=+\-@]/.test(v)) v = "'" + v;   // chặn công thức chèn vào Sheet
  return v;
}

function out_(s) { return ContentService.createTextOutput(s); }
