/* ============================================================
   Admin → Site Content
   - Portal welcome banner (portal_features, slug "welcome")
   - Area Chapters finder list (area_chapters)
   Who can edit: anyone with the Site Content area (or full admins).
   The database rules decide; this page only shows what will save.
   ============================================================ */
window.SiteContent = (function () {
  var didInit = false, canEdit = false, canDelete = false, chapters = [], editingId = null;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function msg(id, text, ok) { var el = $(id); if (!el) return; el.textContent = text || ''; el.style.color = ok === false ? '#a11' : '#2a6b2a'; }

  function init(access) {
    if (didInit) return; didInit = true;
    access = access || {};
    canEdit = !!(access.full || (access.areas && access.areas.site_content === 'edit'));
    canDelete = !!access.can_delete;
    if (!canEdit) {
      document.querySelectorAll('#panel-site-content input, #panel-site-content textarea, #panel-site-content select, #panel-site-content button.sc-save')
        .forEach(function (el) { el.disabled = true; });
      var v = $('scViewOnly'); if (v) v.hidden = false;
    }
    $('scBannerForm').addEventListener('submit', function (e) { e.preventDefault(); saveBanner(); });
    $('scChForm').addEventListener('submit', function (e) { e.preventDefault(); saveChapter(); });
    $('scChCancel').addEventListener('click', resetChapter);
    $('scChList').addEventListener('click', onListClick);
    loadBanner(); loadChapters();
  }

  /* ── Portal banner ── */
  async function loadBanner() {
    var r = await dlaSupabase.from('portal_features').select('*').eq('slug', 'welcome').maybeSingle();
    if (r.error) { msg('scBannerMsg', 'Could not load the banner: ' + r.error.message, false); return; }
    var f = r.data || {};
    $('scOn').checked = !!f.enabled;
    $('scEyebrow').value = f.eyebrow || '';
    $('scTitle').value = f.title || '';
    $('scBody').value = f.body || '';
    $('scCode').value = f.access_code || '';
    $('scBtnLabel').value = f.button_label || '';
    $('scBtnUrl').value = f.button_url || '';
    $('scRevLabel').value = f.review_label || '';
    $('scRevUrl').value = f.review_url || '';
    $('scRevNote').value = f.reviewer_note || '';
    $('scRevEmails').value = (f.reviewer_emails || []).join('\n');
    if (f.updated_at) $('scBannerStamp').textContent = 'Last saved ' + new Date(f.updated_at).toLocaleString();
  }
  async function saveBanner() {
    if (!canEdit) return;
    var emails = $('scRevEmails').value.split(/[\s,;]+/).map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean);
    var bad = emails.filter(function (e) { return !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e); });
    if (bad.length) { msg('scBannerMsg', 'Check these emails: ' + bad.join(', '), false); return; }
    if ($('scOn').checked && !$('scTitle').value.trim()) { msg('scBannerMsg', 'Add a title before turning the banner on.', false); return; }
    var u = await dlaSupabase.auth.getUser();
    var row = {
      slug: 'welcome', enabled: $('scOn').checked,
      eyebrow: $('scEyebrow').value.trim() || null, title: $('scTitle').value.trim() || null,
      body: $('scBody').value.trim() || null, access_code: $('scCode').value.trim() || null,
      button_label: $('scBtnLabel').value.trim() || null, button_url: $('scBtnUrl').value.trim() || null,
      review_label: $('scRevLabel').value.trim() || null, review_url: $('scRevUrl').value.trim() || null,
      reviewer_note: $('scRevNote').value.trim() || null, reviewer_emails: emails,
      updated_at: new Date().toISOString(), updated_by: u.data && u.data.user ? u.data.user.id : null
    };
    msg('scBannerMsg', 'Saving…', true);
    var r = await dlaSupabase.from('portal_features').upsert(row, { onConflict: 'slug' });
    if (r.error) { msg('scBannerMsg', 'Not saved: ' + r.error.message, false); return; }
    $('scRevEmails').value = emails.join('\n');
    $('scBannerStamp').textContent = 'Last saved ' + new Date().toLocaleString();
    msg('scBannerMsg', row.enabled ? 'Saved. Brothers see it on the portal Welcome page now.' : 'Saved. The banner is turned off.', true);
  }

  /* ── Area Chapters ── */
  async function loadChapters() {
    var r = await dlaSupabase.from('area_chapters').select('*').order('sort').order('name');
    if (r.error) { $('scChList').innerHTML = '<p class="sc-empty">Could not load chapters: ' + esc(r.error.message) + '</p>'; return; }
    chapters = r.data || [];
    renderChapters();
  }
  function renderChapters() {
    if (!chapters.length) { $('scChList').innerHTML = '<p class="sc-empty">No chapters yet.</p>'; return; }
    $('scChList').innerHTML = chapters.map(function (c) {
      return '<div class="sc-row' + (c.active ? '' : ' off') + '">' +
        '<div class="sc-info"><div class="sc-name">' + esc(c.name) +
        ' <span class="sc-badge ' + c.type + '">' + (c.type === 'alumni' ? 'Alumni' : 'Undergrad') + '</span>' +
        (c.is_home ? ' <span class="sc-badge home">Our chapter</span>' : '') +
        (c.active ? '' : ' <span class="sc-badge hidden">Hidden</span>') + '</div>' +
        '<div class="sc-meta">' + esc(c.place) + (c.url ? ' · ' + esc(c.site_label || c.url) : ' · no website') + '</div></div>' +
        '<div class="sc-actions">' +
        (canEdit ? '<button type="button" data-edit="' + c.id + '">Edit</button><button type="button" data-toggle="' + c.id + '">' + (c.active ? 'Hide' : 'Show') + '</button>' : '') +
        (canDelete ? '<button type="button" class="sc-del" data-del="' + c.id + '">Delete</button>' : '') +
        '</div></div>';
    }).join('');
  }
  function onListClick(e) {
    var b = e.target.closest('button'); if (!b) return;
    var id = b.getAttribute('data-edit') || b.getAttribute('data-toggle') || b.getAttribute('data-del');
    var c = chapters.find(function (x) { return x.id === id; }); if (!c) return;
    if (b.hasAttribute('data-edit')) fillChapter(c);
    else if (b.hasAttribute('data-toggle')) toggleChapter(c);
    else if (b.hasAttribute('data-del')) deleteChapter(c);
  }
  function fillChapter(c) {
    editingId = c.id;
    $('scChFormTitle').textContent = 'Edit chapter';
    $('scChName').value = c.name; $('scChType').value = c.type; $('scChPlace').value = c.place;
    $('scChLat').value = c.lat; $('scChLng').value = c.lng;
    $('scChUrl').value = c.url || ''; $('scChSite').value = c.site_label || '';
    $('scChSort').value = c.sort || 0; $('scChActive').checked = !!c.active; $('scChHome').checked = !!c.is_home;
    $('scChCancel').hidden = false; msg('scChMsg', '');
    $('scChForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function resetChapter() {
    editingId = null; $('scChForm').reset(); $('scChActive').checked = true;
    $('scChFormTitle').textContent = 'Add a chapter'; $('scChCancel').hidden = true;
  }
  async function saveChapter() {
    if (!canEdit) return;
    var lat = parseFloat($('scChLat').value), lng = parseFloat($('scChLng').value);
    if (!$('scChName').value.trim() || !$('scChPlace').value.trim()) { msg('scChMsg', 'Add the chapter name and city or campus.', false); return; }
    if (!(lat > 24 && lat < 50 && lng < -66 && lng > -125)) { msg('scChMsg', 'Latitude and longitude look wrong. Use "Find on map" to fill them.', false); return; }
    var row = {
      name: $('scChName').value.trim(), type: $('scChType').value, place: $('scChPlace').value.trim(),
      lat: lat, lng: lng, url: $('scChUrl').value.trim() || null,
      site_label: $('scChSite').value.trim() || ($('scChUrl').value.trim() ? $('scChUrl').value.trim().replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '') : null),
      sort: parseInt($('scChSort').value, 10) || 0, active: $('scChActive').checked, is_home: $('scChHome').checked,
      updated_at: new Date().toISOString()
    };
    msg('scChMsg', 'Saving…', true);
    var r = editingId ? await dlaSupabase.from('area_chapters').update(row).eq('id', editingId)
                      : await dlaSupabase.from('area_chapters').insert(row);
    if (r.error) { msg('scChMsg', 'Not saved: ' + r.error.message, false); return; }
    msg('scChMsg', editingId ? 'Chapter updated.' : 'Chapter added.', true);
    resetChapter(); loadChapters();
  }
  async function toggleChapter(c) {
    var r = await dlaSupabase.from('area_chapters').update({ active: !c.active, updated_at: new Date().toISOString() }).eq('id', c.id);
    if (r.error) { alert('Not saved: ' + r.error.message); return; }
    loadChapters();
  }
  async function deleteChapter(c) {
    if (!confirm('Delete "' + c.name + '"? This cannot be undone. (Hide keeps it but takes it off the page.)')) return;
    var r = await dlaSupabase.from('area_chapters').delete().eq('id', c.id);
    if (r.error) { alert('Not deleted: ' + r.error.message); return; }
    loadChapters();
  }
  /* Fill lat/lng from the city or campus name */
  async function findOnMap() {
    var q = $('scChPlace').value.replace(/·/g, ',').trim();
    if (!q) { msg('scChMsg', 'Type the city or campus first.', false); return; }
    msg('scChMsg', 'Looking up ' + q + '…', true);
    try {
      var res = await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=' + encodeURIComponent(q)).then(function (r) { return r.json(); });
      if (!res || !res.length) { msg('scChMsg', 'Not found. Try just "City, TX".', false); return; }
      $('scChLat').value = (+res[0].lat).toFixed(4); $('scChLng').value = (+res[0].lon).toFixed(4);
      msg('scChMsg', 'Found: ' + res[0].display_name.split(',').slice(0, 3).join(','), true);
    } catch (e) { msg('scChMsg', 'Lookup is unavailable right now. Enter the numbers by hand.', false); }
  }
  return { init: init, findOnMap: findOnMap };
})();
