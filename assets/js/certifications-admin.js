/* Certification Center (admin). Access: is_membership_admin() = chapter admins + membership@dlakappa.org */
(async function () {
  var sb = dlaSupabase, C = DLACert, $ = function (id) { return document.getElementById(id); };
  var members = [], types = [], certs = [], byMember = {}, me = null;

  var s = await sb.auth.getSession();
  if (!s.data || !s.data.session) { location.replace('/portal/login.html?next=' + encodeURIComponent(location.pathname)); return; }
  me = s.data.session.user;
  var ok = await sb.rpc('is_membership_admin');
  $('loading').hidden = true;
  if (ok.error || ok.data !== true) { $('denied').hidden = false; return; }
  $('app').hidden = false;

  function name(m) { return ((m.first_name || '') + ' ' + (m.last_name || '')).trim() || m.email || 'Member'; }
  function memberById(id) { return members.find(function (m) { return m.id === id; }); }
  function sel(id, opts, cur) { $(id).innerHTML = opts; if (cur) $(id).value = cur; }

  async function load() {
    var r = await Promise.all([
      sb.rpc('cert_member_roster'),
      sb.from('certification_types').select('*').order('sort_order').order('name'),
      sb.from('member_certificates').select('*').order('created_at', { ascending: false })
    ]);
    var err = r.find(function (x) { return x.error; });
    if (err) { alert('Could not load: ' + err.error.message); return; }
    members = r[0].data || []; types = r[1].data || []; certs = r[2].data || [];
    byMember = {}; certs.forEach(function (c) { (byMember[c.member_id] = byMember[c.member_id] || []).push(c); });
    fillSelects(); renderReport(); renderReview(); renderAll(); renderTypes();
    if (!$('asOfNote').innerHTML) setAsOf($('fAsOf').value);
  }
  function typeOptions(withOther, withAll) {
    return (withAll ? '<option value="all">All</option>' : '<option value="">Choose one...</option>') +
      types.filter(function (t) { return t.active || withAll; }).map(function (t) { return '<option value="' + t.id + '">' + C.esc(t.name) + (t.active ? '' : ' (inactive)') + '</option>'; }).join('') +
      (withOther ? '<option value="other">Other certificate...</option>' : '');
  }
  function fillSelects() {
    sel('dType', typeOptions(true), $('dType').value);
    sel('aType', typeOptions(false, true), $('aType').value);
    sel('dMember', '<option value="">Choose a brother...</option>' + members.map(function (m) { return '<option value="' + m.id + '">' + C.esc(name(m)) + '</option>'; }).join(''), $('dMember').value);
  }

  /* ---------- tabs ---------- */
  function showTab(t) {
    document.querySelectorAll('.tab').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === t ? 'true' : 'false'); });
    document.querySelectorAll('.pane').forEach(function (p) { p.hidden = p.id !== 'pane-' + t; });
  }
  document.querySelectorAll('.tab').forEach(function (b) { b.addEventListener('click', function () { showTab(b.getAttribute('data-tab')); }); });

  /* ---------- report ---------- */
  function rows() {
    var req = types.filter(function (t) { return t.required && t.active; });
    return members.map(function (m) { var ev = C.evaluate(byMember[m.id] || [], types); return { m: m, ev: ev, req: req }; });
  }
  function cellFor(p) {
    var c = p.cert, e = c && c.expiration_date ? C.fmt(c.expiration_date) : (c ? 'No exp.' : '');
    if (p.state === 'current') return '<span class="cell-ok" title="Verified">&#10003;</span> <span class="sub">' + e + '</span>';
    if (p.state === 'soon') return '<span class="cell-warn" title="Expires soon">&#9888;</span> <span class="sub">' + e + '</span>';
    if (p.state === 'pending') return '<span class="cell-info" title="Waiting for review">&#8987;</span> <span class="sub">Review</span>';
    if (p.state === 'expired') return '<span class="cell-bad" title="Expired">&#10007;</span> <span class="sub">Exp. ' + e + '</span>';
    return '<span class="cell-bad" title="Missing">&#10007;</span>';
  }
  function filteredRows() {
    var st = $('fStatus').value, dues = $('fDues').value, q = $('fSearch').value.trim().toLowerCase();
    return rows().filter(function (r) {
      if (st !== 'all' && r.ev.overall !== st) return false;
      if (dues === 'paid' && !r.m.dues_paid) return false;
      if (dues === 'unpaid' && r.m.dues_paid) return false;
      if (q && (name(r.m) + ' ' + (r.m.email || '')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }
  function renderReport() {
    var all = rows(), req = all.length ? all[0].req : types.filter(function (t) { return t.required && t.active; });
    var q = all.filter(function (r) { return r.ev.overall === 'qualified' || r.ev.overall === 'soon'; }).length;
    var soon = all.filter(function (r) { return r.ev.overall === 'soon'; }).length;
    var pend = certs.filter(function (c) { return c.status === 'pending'; }).length;
    $('pendCount').textContent = pend;
    $('kpis').innerHTML = [['Brothers', members.length, ''], ['Qualified', q, 'ok'], ['Not qualified', members.length - q, 'bad'], ['Renewal due (60 days)', soon, 'warn'], ['Uploads to review', pend, ''],
      ['Qualified rate', members.length ? Math.round(q / members.length * 100) + '%' : '0%', '']]
      .map(function (k) { return '<div class="kpi ' + k[2] + '"><div class="v">' + k[1] + '</div><div class="l">' + k[0] + '</div></div>'; }).join('');
    var list = filteredRows();
    if (!req.length) { $('reportTable').innerHTML = '<p class="empty">No required certification types yet. Add them on the Certification Types tab.</p>'; return; }
    $('reportTable').innerHTML = '<table class="t"><thead><tr><th>Brother</th><th>Dues</th>' + req.map(function (t) { return '<th>' + C.esc(t.name) + '</th>'; }).join('') + '<th>Overall</th></tr></thead><tbody>' +
      (list.length ? list.map(function (r) {
        return '<tr><td><button type="button" class="linkish" data-member="' + r.m.id + '">' + C.esc(name(r.m)) + '</button><div class="sub">' + C.esc(r.m.membership_tier || '') + '</div></td>' +
          '<td>' + (r.m.dues_paid ? '<span class="cell-ok">Paid</span>' : '<span class="sub">Not paid</span>') + '</td>' +
          r.ev.per.map(function (p) { return '<td>' + cellFor(p) + '</td>'; }).join('') + '<td>' + C.overallBadge(r.ev.overall) + '</td></tr>';
      }).join('') : '<tr><td colspan="' + (req.length + 3) + '" class="empty">No brothers match these filters.</td></tr>') + '</tbody></table>';
  }
  ['fStatus', 'fDues'].forEach(function (id) { $(id).addEventListener('change', renderReport); });
  /* Status as of a date. The chapter reviews MTA every January 10; certificates are good for
     one year from the completion date on the certificate. */
  function setAsOf(v) {
    $('fAsOf').value = v || '';
    C.setAsOf(v || null);
    $('asOfNote').innerHTML = v ? 'Showing status as of <strong>' + C.fmt(v) + '</strong>. A certificate counts if it is verified and has not expired by that date.' : 'Showing status as of today. The chapter reviews MTA every January 10 (next review: ' + C.fmt(C.iso(C.nextReview())) + ').';
    renderReport(); renderAll();
  }
  $('fAsOf').addEventListener('change', function () { setAsOf(this.value); });
  $('asOfReview').addEventListener('click', function () { setAsOf(C.iso(C.nextReview())); });
  $('asOfToday').addEventListener('click', function () { setAsOf(''); });
  $('fSearch').addEventListener('input', renderReport);
  $('printBtn').addEventListener('click', function () {
    $('printDate').textContent = 'Status as of ' + ($('fAsOf').value ? C.fmt($('fAsOf').value) : new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })) + ' \u00b7 Printed ' + new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) + ' \u00b7 Filter: ' + $('fStatus').options[$('fStatus').selectedIndex].text;
    showTab('report'); setTimeout(function () { window.print(); }, 50);
  });
  function csv(name, head, data) {
    var esc = function (x) { x = x == null ? '' : String(x); return /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; };
    var text = [head.map(esc).join(',')].concat(data.map(function (r) { return r.map(esc).join(','); })).join('\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv' })); a.download = name; a.click();
  }
  var STATE_TXT = { current: 'Current', soon: 'Expiring soon', expired: 'Expired', pending: 'Pending review', rejected: 'Not accepted', missing: 'Missing' };
  var OVER_TXT = { qualified: 'Qualified', soon: 'Qualified (renewal due)', not: 'Not qualified', none: '' };
  $('csvBtn').addEventListener('click', function () {
    var list = filteredRows(), req = types.filter(function (t) { return t.required && t.active; });
    var head = ['Brother', 'Email', 'Membership tier', 'Dues paid'];
    req.forEach(function (t) { head.push(t.name + ' status', t.name + ' expires'); });
    head.push('Overall');
    csv('dla-qualification-report-as-of-' + ($('fAsOf').value || new Date().toISOString().slice(0, 10)) + '.csv', head, list.map(function (r) {
      var row = [name(r.m), r.m.email || '', r.m.membership_tier || '', r.m.dues_paid ? 'Yes' : 'No'];
      r.ev.per.forEach(function (p) { row.push(STATE_TXT[p.state], p.cert ? (p.cert.expiration_date || 'No expiration') : ''); });
      row.push(OVER_TXT[r.ev.overall]); return row;
    }));
  });

  /* ---------- review ---------- */
  function renderReview() {
    var p = certs.filter(function (c) { return c.status === 'pending'; }).sort(function (a, b) { return a.created_at < b.created_at ? -1 : 1; });
    if (!p.length) { $('reviewTable').innerHTML = '<p class="empty" style="padding:14px 18px">Nothing to review. You\'re all caught up.</p>'; return; }
    $('reviewTable').innerHTML = '<table class="t"><thead><tr><th>Brother</th><th>Certification</th><th>Completed</th><th>Expires</th><th>Uploaded</th><th>File</th><th>Action</th></tr></thead><tbody>' +
      p.map(function (c) {
        var m = memberById(c.member_id) || {};
        return '<tr><td><button type="button" class="linkish" data-member="' + c.member_id + '">' + C.esc(name(m)) + '</button></td><td><strong>' + C.esc(C.title(c, types)) + '</strong>' + (c.notes ? '<div class="sub">' + C.esc(c.notes) + '</div>' : '') + '</td>' +
          '<td>' + C.fmt(c.completed_date) + '</td><td>' + (c.expiration_date ? C.fmt(c.expiration_date) : '<span class="sub">No expiration</span>') + '</td><td>' + C.fmtTs(c.created_at) + '</td>' +
          '<td>' + (c.file_path ? '<button type="button" class="linkish" data-open="' + C.esc(c.file_path) + '">View</button>' : '<span class="sub">None</span>') + '</td>' +
          '<td style="white-space:nowrap"><button type="button" class="btn sm ok" data-verify="' + c.id + '">Verify</button> <button type="button" class="btn sm bad" data-reject="' + c.id + '">Not accepted</button> <button type="button" class="btn sm ghost" data-edit="' + c.id + '">Edit</button></td></tr>';
      }).join('') + '</tbody></table>';
  }
  async function setStatus(id, status, note) {
    var r = await sb.from('member_certificates').update({ status: status, review_note: note || null }).eq('id', id);
    if (r.error) { alert('Could not save: ' + r.error.message); return false; }
    await load(); return true;
  }

  /* ---------- all ---------- */
  function renderAll() {
    var t = $('aType').value || 'all', st = $('aState').value, q = $('aSearch').value.trim().toLowerCase();
    var list = certs.filter(function (c) {
      if (t !== 'all' && c.cert_type_id !== t) return false;
      if (st !== 'all' && C.state(c) !== st) return false;
      var m = memberById(c.member_id) || {};
      if (q && name(m).toLowerCase().indexOf(q) < 0) return false;
      return true;
    }).sort(function (a, b) { return (a.expiration_date || '9999') < (b.expiration_date || '9999') ? -1 : 1; });
    $('allTable').innerHTML = list.length ? '<table class="t"><thead><tr><th>Brother</th><th>Certification</th><th>Completed</th><th>Expires</th><th>Added</th><th>Status</th><th>File</th><th></th></tr></thead><tbody>' +
      list.map(function (c) {
        var m = memberById(c.member_id) || {}, dl = C.daysLeft(c.expiration_date);
        return '<tr><td><button type="button" class="linkish" data-member="' + c.member_id + '">' + C.esc(name(m)) + '</button></td><td>' + C.esc(C.title(c, types)) + (c.uploaded_by_admin ? '<div class="sub">Added by admin</div>' : '') + '</td>' +
          '<td>' + C.fmt(c.completed_date) + '</td><td>' + (c.expiration_date ? C.fmt(c.expiration_date) + (dl !== null && dl >= 0 && dl <= 90 ? '<div class="sub">' + dl + ' days left</div>' : '') : '<span class="sub">No expiration</span>') + '</td>' +
          '<td>' + C.fmtTs(c.created_at) + '</td><td>' + C.badge(C.state(c)) + '</td>' +
          '<td>' + (c.file_path ? '<button type="button" class="linkish" data-open="' + C.esc(c.file_path) + '">View</button>' : '<span class="sub">None</span>') + '</td>' +
          '<td style="white-space:nowrap"><button type="button" class="btn sm ghost" data-edit="' + c.id + '">Edit</button> <button type="button" class="btn sm bad" data-delete="' + c.id + '">Delete</button></td></tr>';
      }).join('') + '</tbody></table>' : '<p class="empty">No certificates match these filters.</p>';
  }
  ['aType', 'aState'].forEach(function (id) { $(id).addEventListener('change', renderAll); });
  $('aSearch').addEventListener('input', renderAll);
  $('csvAllBtn').addEventListener('click', function () {
    csv('dla-certificates-' + new Date().toISOString().slice(0, 10) + '.csv', ['Brother', 'Email', 'Certification', 'Completed', 'Expires', 'Added', 'Status', 'Added by admin', 'Notes'],
      certs.map(function (c) { var m = memberById(c.member_id) || {}; return [name(m), m.email || '', C.title(c, types), c.completed_date, c.expiration_date || 'No expiration', (c.created_at || '').slice(0, 10), STATE_TXT[C.state(c)], c.uploaded_by_admin ? 'Yes' : 'No', c.notes || '']; }));
  });

  /* ---------- add for a brother ---------- */
  function wireDates(typeId, doneId, expId, noId, otherWrap) {
    $(typeId).addEventListener('change', function () {
      if (otherWrap) $(otherWrap).hidden = this.value !== 'other';
      var t = types.find(function (x) { return x.id === $(typeId).value; });
      if (t && t.validity_months && $(doneId).value && !$(expId).value) $(expId).value = C.addMonths($(doneId).value, t.validity_months);
    });
    $(doneId).addEventListener('change', function () {
      var t = types.find(function (x) { return x.id === $(typeId).value; });
      if (t && t.validity_months && !$(expId).value && !$(noId).checked) $(expId).value = C.addMonths(this.value, t.validity_months);
    });
    $(noId).addEventListener('change', function () { $(expId).disabled = this.checked; if (this.checked) $(expId).value = ''; });
  }
  wireDates('dType', 'dDone', 'dExp', 'dNoExp', 'dOtherWrap');
  $('addForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var m = $('dMsg'), btn = $('dSave'); function bad(t) { m.textContent = t; m.className = 'msg bad'; }
    var mid = $('dMember').value, type = $('dType').value, other = $('dOther').value.trim(), done = $('dDone').value, exp = $('dExp').value, f = $('dFile').files[0];
    if (!mid) return bad('Choose the brother.');
    if (!type) return bad('Choose the certification.');
    if (type === 'other' && !other) return bad('Type the certification name.');
    if (!done) return bad('Enter the completion date.');
    if (!exp && !$('dNoExp').checked) return bad('Enter the expiration date, or check "Does not expire."');
    if (exp && exp < done) return bad('The expiration date can\'t be before the completion date.');
    btn.disabled = true; m.textContent = 'Saving...'; m.className = 'msg';
    try {
      var up = f ? await C.uploadFile(sb, mid, f) : null;
      var r = await sb.from('member_certificates').insert({ member_id: mid, cert_type_id: type === 'other' ? null : type, other_title: type === 'other' ? other : null,
        completed_date: done, expiration_date: exp || null, file_path: up ? up.path : null, file_name: up ? up.name : null, notes: $('dNotes').value.trim() || null, status: $('dStatus').value, uploaded_by_admin: true });
      if (r.error) { if (up) await sb.storage.from('member-certificates').remove([up.path]); throw r.error; }
      var who = name(memberById(mid) || {});
      $('addForm').reset(); $('dExp').disabled = false; $('dOtherWrap').hidden = true;
      m.textContent = 'Added for ' + who + '.'; m.className = 'msg ok';
      await load();
    } catch (err) { bad(err.message || String(err)); }
    btn.disabled = false;
  });

  /* ---------- types ---------- */
  function renderTypes() {
    $('typesTable').innerHTML = '<table class="t"><thead><tr><th>Order</th><th>Name</th><th>Required</th><th>Valid for (months)</th><th>Active</th><th>In use</th><th></th></tr></thead><tbody>' +
      types.map(function (t) {
        var used = certs.filter(function (c) { return c.cert_type_id === t.id; }).length;
        return '<tr data-type="' + t.id + '"><td><input type="number" class="tOrder" value="' + t.sort_order + '" style="width:64px;padding:6px;border:1px solid var(--rule);border-radius:4px"></td>' +
          '<td><input type="text" class="tName" value="' + C.esc(t.name) + '" maxlength="120" style="width:100%;min-width:220px;padding:6px;border:1px solid var(--rule);border-radius:4px"></td>' +
          '<td><input type="checkbox" class="tReq"' + (t.required ? ' checked' : '') + ' style="width:18px;height:18px;accent-color:var(--crimson)"></td>' +
          '<td><input type="number" class="tMonths" min="1" max="120" value="' + (t.validity_months || '') + '" placeholder="-" style="width:80px;padding:6px;border:1px solid var(--rule);border-radius:4px"></td>' +
          '<td><input type="checkbox" class="tActive"' + (t.active ? ' checked' : '') + ' style="width:18px;height:18px;accent-color:var(--crimson)"></td>' +
          '<td>' + used + '</td><td style="white-space:nowrap"><button type="button" class="btn sm" data-savetype="' + t.id + '">Save</button>' +
          (used ? '' : ' <button type="button" class="btn sm bad" data-deltype="' + t.id + '">Delete</button>') + '</td></tr>';
      }).join('') + '</tbody></table>';
  }
  $('typesTable').addEventListener('click', async function (e) {
    var id = e.target.getAttribute('data-savetype');
    if (id) {
      var tr = e.target.closest('tr');
      var rec = { name: tr.querySelector('.tName').value.trim(), required: tr.querySelector('.tReq').checked, active: tr.querySelector('.tActive').checked,
        validity_months: parseInt(tr.querySelector('.tMonths').value, 10) || null, sort_order: parseInt(tr.querySelector('.tOrder').value, 10) || 0 };
      if (!rec.name) { alert('The name can\'t be empty.'); return; }
      var r = await sb.from('certification_types').update(rec).eq('id', id);
      if (r.error) { alert('Could not save: ' + r.error.message); return; }
      $('tMsg').textContent = 'Saved "' + rec.name + '".'; $('tMsg').className = 'msg ok'; load(); return;
    }
    id = e.target.getAttribute('data-deltype');
    if (id && confirm('Delete this certification type? It has no certificates yet.')) {
      var d = await sb.from('certification_types').delete().eq('id', id);
      if (d.error) { alert('Could not delete: ' + d.error.message); return; }
      load();
    }
  });
  $('typeForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var n = $('tName').value.trim(); if (!n) { $('tMsg').textContent = 'Enter a name.'; $('tMsg').className = 'msg bad'; return; }
    var r = await sb.from('certification_types').insert({ name: n, description: $('tDesc').value.trim() || null, required: $('tReq').checked,
      validity_months: parseInt($('tMonths').value, 10) || null, sort_order: types.length + 1 });
    if (r.error) { $('tMsg').textContent = 'Could not add: ' + r.error.message; $('tMsg').className = 'msg bad'; return; }
    $('typeForm').reset(); $('tReq').checked = true; $('tMsg').textContent = 'Added "' + n + '".'; $('tMsg').className = 'msg ok'; load();
  });

  /* ---------- drawer: member detail and edit ---------- */
  var lastFocus = null;
  function openDrawer(title, html) {
    lastFocus = document.activeElement; $('drawerTitle').textContent = title; $('drawerBody').innerHTML = html;
    $('drawer').classList.add('open'); $('drawer').setAttribute('aria-hidden', 'false'); $('drawerClose').focus();
  }
  function closeDrawer() { $('drawer').classList.remove('open'); $('drawer').setAttribute('aria-hidden', 'true'); if (lastFocus) lastFocus.focus(); }
  $('drawerClose').addEventListener('click', closeDrawer);
  $('drawer').addEventListener('click', function (e) { if (e.target === $('drawer')) closeDrawer(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && $('drawer').classList.contains('open')) closeDrawer(); });

  function memberDetail(mid) {
    var m = memberById(mid) || {}, mine = byMember[mid] || [], ev = C.evaluate(mine, types);
    var html = '<p style="margin:0 0 10px">' + C.overallBadge(ev.overall) + ' &nbsp;<span class="sub">' + C.esc(m.email || '') + '</span></p>' +
      '<div class="panel"><div class="panel-head"><h2>Required</h2></div><ul class="req-list">' + ev.per.map(function (p) {
        return '<li><span>' + C.esc(p.type.name) + (p.cert && p.cert.expiration_date ? '<br><span class="sub">Expires ' + C.fmt(p.cert.expiration_date) + '</span>' : '') + '</span>' + C.badge(p.state) + '</li>';
      }).join('') + '</ul></div>' +
      '<div class="panel"><div class="panel-head"><h2>All certificates</h2></div><div class="tw">' + (mine.length ? '<table class="t"><thead><tr><th>Certification</th><th>Completed</th><th>Expires</th><th>Status</th><th></th></tr></thead><tbody>' +
        mine.map(function (c) {
          return '<tr><td>' + C.esc(C.title(c, types)) + '</td><td>' + C.fmt(c.completed_date) + '</td><td>' + (c.expiration_date ? C.fmt(c.expiration_date) : 'None') + '</td><td>' + C.badge(C.state(c)) + '</td>' +
            '<td style="white-space:nowrap">' + (c.file_path ? '<button type="button" class="linkish" data-open="' + C.esc(c.file_path) + '">View</button> ' : '') + '<button type="button" class="btn sm ghost" data-edit="' + c.id + '">Edit</button></td></tr>';
        }).join('') + '</tbody></table>' : '<p class="empty" style="padding:12px">No certificates yet.</p>') + '</div></div>' +
      '<button type="button" class="btn" data-addfor="' + mid + '">Add a certificate for ' + C.esc(m.first_name || 'him') + '</button>';
    openDrawer(name(m), html);
  }
  function editForm(id) {
    var c = certs.find(function (x) { return x.id === id; }); if (!c) return;
    var m = memberById(c.member_id) || {};
    openDrawer('Edit: ' + C.title(c, types), '<form id="eForm" class="panel-body panel" novalidate>' +
      '<p class="sub" style="margin:0">Brother: <strong>' + C.esc(name(m)) + '</strong> &middot; added ' + C.fmtTs(c.created_at) + '</p>' +
      '<div class="field"><label for="eType">Certification</label><select id="eType">' + typeOptions(true) + '</select></div>' +
      '<div class="field" id="eOtherWrap"' + (c.cert_type_id ? ' hidden' : '') + '><label for="eOther">Certification name</label><input type="text" id="eOther" maxlength="120" value="' + C.esc(c.other_title || '') + '"></div>' +
      '<div class="grid2"><div class="field"><label for="eDone">Date completed</label><input type="date" id="eDone" value="' + c.completed_date + '"></div>' +
      '<div class="field"><label for="eExp">Expiration date</label><input type="date" id="eExp" value="' + (c.expiration_date || '') + '"' + (c.expiration_date ? '' : ' disabled') + '><label class="check"><input type="checkbox" id="eNoExp"' + (c.expiration_date ? '' : ' checked') + '> Does not expire</label></div></div>' +
      '<div class="grid2"><div class="field"><label for="eStatus">Status</label><select id="eStatus"><option value="pending">Pending review</option><option value="verified">Verified</option><option value="rejected">Not accepted</option></select></div>' +
      '<div class="field"><label for="eFile">Replace file</label><input type="file" id="eFile" accept="application/pdf,image/jpeg,image/png,image/webp,image/heic,.heic"></div></div>' +
      '<div class="field"><label for="eReview">Note to the brother (shown if not accepted)</label><input type="text" id="eReview" maxlength="500" value="' + C.esc(c.review_note || '') + '"></div>' +
      '<div class="field"><label for="eNotes">Notes</label><textarea id="eNotes" maxlength="1000">' + C.esc(c.notes || '') + '</textarea></div>' +
      '<div><button type="submit" class="btn">Save changes</button></div><p class="msg" id="eMsg" role="status" aria-live="polite"></p></form>');
    $('eType').value = c.cert_type_id || 'other'; $('eStatus').value = c.status;
    wireDates('eType', 'eDone', 'eExp', 'eNoExp', 'eOtherWrap');
    $('eForm').addEventListener('submit', async function (ev) {
      ev.preventDefault();
      var msg = $('eMsg'); function bad(t) { msg.textContent = t; msg.className = 'msg bad'; }
      var type = $('eType').value, done = $('eDone').value, exp = $('eExp').value;
      if (!type) return bad('Choose the certification.');
      if (type === 'other' && !$('eOther').value.trim()) return bad('Type the certification name.');
      if (!done) return bad('Enter the completion date.');
      if (!exp && !$('eNoExp').checked) return bad('Enter the expiration date, or check "Does not expire."');
      if (exp && exp < done) return bad('The expiration date can\'t be before the completion date.');
      try {
        var rec = { cert_type_id: type === 'other' ? null : type, other_title: type === 'other' ? $('eOther').value.trim() : null, completed_date: done, expiration_date: exp || null,
          status: $('eStatus').value, review_note: $('eReview').value.trim() || null, notes: $('eNotes').value.trim() || null };
        var f = $('eFile').files[0], oldPath = c.file_path;
        if (f) { var up = await C.uploadFile(sb, c.member_id, f); rec.file_path = up.path; rec.file_name = up.name; }
        var r = await sb.from('member_certificates').update(rec).eq('id', c.id);
        if (r.error) throw r.error;
        if (f && oldPath) await sb.storage.from('member-certificates').remove([oldPath]);
        closeDrawer(); await load();
      } catch (err) { bad(err.message || String(err)); }
    });
  }

  /* ---------- shared click handling ---------- */
  document.addEventListener('click', async function (e) {
    var t = e.target, v;
    if ((v = t.getAttribute('data-open'))) { C.openFile(sb, v); return; }
    if ((v = t.getAttribute('data-member'))) { memberDetail(v); return; }
    if ((v = t.getAttribute('data-edit'))) { editForm(v); return; }
    if ((v = t.getAttribute('data-addfor'))) { closeDrawer(); showTab('add'); $('dMember').value = v; $('dType').focus(); return; }
    if ((v = t.getAttribute('data-verify'))) { t.disabled = true; await setStatus(v, 'verified'); return; }
    if ((v = t.getAttribute('data-reject'))) {
      var note = prompt('Why isn\'t this certificate accepted? The brother will see this note.', 'File is unreadable or the dates don\'t match.');
      if (note === null) return; await setStatus(v, 'rejected', note); return;
    }
    if ((v = t.getAttribute('data-delete'))) {
      var c = certs.find(function (x) { return x.id === v; });
      if (!confirm('Delete this certificate for ' + name(memberById(c.member_id) || {}) + '? This can\'t be undone.')) return;
      var d = await sb.from('member_certificates').delete().eq('id', v);
      if (d.error) { alert('Could not delete: ' + d.error.message); return; }
      if (c.file_path) await sb.storage.from('member-certificates').remove([c.file_path]);
      load();
    }
  });

  load();
})();
