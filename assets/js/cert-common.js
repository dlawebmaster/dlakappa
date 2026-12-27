/* Shared certificate logic for the member and admin pages. */
var DLACert = (function () {
  var SOON_DAYS = 60;
  var asOf = null; /* null = today; the report can set another date (e.g. the January 10 review) */
  function today() { if (asOf) return new Date(asOf.getTime()); var d = new Date(); d.setHours(0, 0, 0, 0); return d; }
  function setAsOf(s) { asOf = s ? parse(s) : null; }
  /* The chapter reviews MTA every January 10: the next review date on or after today */
  function nextReview() { var n = new Date(); n.setHours(0, 0, 0, 0); var r = new Date(n.getFullYear(), 0, 10); if (r < n) r = new Date(n.getFullYear() + 1, 0, 10); return r; }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parse(s) { if (!s) return null; var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fmt(s) { var d = parse(s); return d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''; }
  function fmtTs(s) { return s ? new Date(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : ''; }
  function daysLeft(exp) { var d = parse(exp); return d ? Math.round((d - today()) / 864e5) : null; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  /* state of one record: current | soon | expired | pending | rejected */
  function state(c) {
    if (c.status === 'rejected') return 'rejected';
    if (c.status === 'pending') return 'pending';
    var dl = daysLeft(c.expiration_date);
    if (dl === null) return 'current';
    if (dl < 0) return 'expired';
    if (dl <= SOON_DAYS) return 'soon';
    return 'current';
  }
  var LABEL = { current: ['Current', 'b-ok'], soon: ['Expiring soon', 'b-warn'], expired: ['Expired', 'b-bad'], pending: ['Pending review', 'b-info'], rejected: ['Not accepted', 'b-muted'], missing: ['Missing', 'b-bad'] };
  function badge(st) { var l = LABEL[st] || [st, 'b-muted']; return '<span class="badge ' + l[1] + '">' + l[0] + '</span>'; }
  function title(c, types) { var t = types.find(function (x) { return x.id === c.cert_type_id; }); return t ? t.name : (c.other_title || 'Certificate'); }
  /* For one member: per required type, the best record and its state; plus the overall result */
  function evaluate(certs, types) {
    var req = types.filter(function (t) { return t.required && t.active; });
    var rank = { current: 5, soon: 4, pending: 3, expired: 2, rejected: 1 };
    var per = req.map(function (t) {
      var mine = certs.filter(function (c) { return c.cert_type_id === t.id; });
      var best = null, bs = 'missing';
      mine.forEach(function (c) {
        var s = state(c);
        var better = !best || rank[s] > rank[bs] || (rank[s] === rank[bs] && (c.expiration_date || '9999') > (best.expiration_date || '9999'));
        if (better) { best = c; bs = s; }
      });
      return { type: t, cert: best, state: bs };
    });
    var missing = per.filter(function (p) { return p.state !== 'current' && p.state !== 'soon'; });
    var soon = per.filter(function (p) { return p.state === 'soon'; });
    var overall = !req.length ? 'none' : missing.length ? 'not' : soon.length ? 'soon' : 'qualified';
    return { per: per, missing: missing, soon: soon, overall: overall };
  }
  var OVERALL = { qualified: ['Qualified', 'b-ok'], soon: ['Qualified, renewal due soon', 'b-warn'], not: ['Not qualified', 'b-bad'], none: ['No requirements set', 'b-muted'] };
  function overallBadge(o) { var l = OVERALL[o]; return '<span class="badge ' + l[1] + '">' + l[0] + '</span>'; }
  function addMonths(dateStr, months) {
    var d = parse(dateStr); if (!d || !months) return '';
    d.setMonth(d.getMonth() + (+months));
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  var MAX = 10 * 1024 * 1024, OKTYPES = /^(application\/pdf|image\/(jpeg|png|webp|heic))$/;
  async function uploadFile(sb, memberId, file) {
    if (!OKTYPES.test(file.type || '') && !/\.(pdf|jpe?g|png|webp|heic)$/i.test(file.name)) throw new Error('Please choose a PDF, JPG, PNG or HEIC file.');
    if (file.size > MAX) throw new Error('The file must be under 10 MB.');
    var ext = (file.name.split('.').pop() || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'pdf';
    var rnd = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2);
    var path = memberId + '/' + rnd + '.' + ext;
    var up = await sb.storage.from('member-certificates').upload(path, file, { contentType: file.type || undefined, upsert: false });
    if (up.error) throw up.error;
    return { path: path, name: file.name.slice(0, 200) };
  }
  async function openFile(sb, path) {
    var w = window.open('', '_blank');
    var r = await sb.storage.from('member-certificates').createSignedUrl(path, 300);
    if (r.error || !r.data) { if (w) w.close(); alert('Could not open the file: ' + (r.error ? r.error.message : 'unknown error')); return; }
    if (w) w.location = r.data.signedUrl; else location.href = r.data.signedUrl;
  }
  return { setAsOf: setAsOf, nextReview: nextReview, iso: iso, state: state, badge: badge, title: title, evaluate: evaluate, overallBadge: overallBadge, fmt: fmt, fmtTs: fmtTs, daysLeft: daysLeft, esc: esc, addMonths: addMonths, uploadFile: uploadFile, openFile: openFile, SOON_DAYS: SOON_DAYS };
})();
