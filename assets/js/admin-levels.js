/* ============================================================
   Admin → Admin Levels (Super Admin only)
   Super Admin     : everything, including deleting and this tab
   Executive Admin : every admin tab, can't delete (optional View only)
   Role-based      : only the areas ticked (Edit or View)
   Groups          : give a set of areas to several brothers at once
   All changes go through database functions that check Super Admin.
   ============================================================ */
window.AdminLevels = (function () {
  var didInit = false, people = [], areas = [], groups = [], filter = 'admins', search = '', editingGroup = null;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function name(p) { return ((p.first_name || '') + ' ' + (p.last_name || '')).trim() || p.email; }

  async function init() {
    if (didInit) return; didInit = true;
    $('alFilter').addEventListener('change', function () { filter = this.value; render(); });
    $('alSearch').addEventListener('input', function () { search = this.value.toLowerCase(); render(); });
    $('alTable').addEventListener('change', onRowChange);
    $('alTable').addEventListener('click', onRowClick);
    $('alGroupForm').addEventListener('submit', function (e) { e.preventDefault(); saveGroup(); });
    $('alGroupCancel').addEventListener('click', resetGroup);
    $('alGroupList').addEventListener('click', onGroupClick);
    $('alGroupMemberSearch').addEventListener('input', renderGroupMembers);
    await load();
  }

  async function load() {
    $('alTable').innerHTML = '<tr><td colspan="4">Loading…</td></tr>';
    var a = await dlaSupabase.from('admin_areas').select('*').order('sort');
    var p = await dlaSupabase.rpc('admin_people');
    var g = await dlaSupabase.rpc('admin_list_groups');
    if (p.error) { $('alTable').innerHTML = '<tr><td colspan="4">Could not load: ' + esc(p.error.message) + '</td></tr>'; return; }
    areas = a.data || []; people = p.data || []; groups = g.data || [];
    render(); renderGroups(); renderGroupAreas({}); renderGroupMembers();
  }

  function levelOf(p) { return p.level || (p.legacy_admin ? 'legacy' : 'none'); }
  function render() {
    var list = people.filter(function (p) {
      if (filter === 'admins' && levelOf(p) === 'none') return false;
      if (search && (name(p) + ' ' + p.email).toLowerCase().indexOf(search) === -1) return false;
      return true;
    });
    $('alCount').textContent = list.length + (list.length === 1 ? ' brother' : ' brothers');
    if (!list.length) { $('alTable').innerHTML = '<tr><td colspan="4" class="al-empty">No one matches.</td></tr>'; return; }
    $('alTable').innerHTML = list.map(function (p) {
      var lv = levelOf(p), role = lv === 'role';
      var grpNames = (p.groups || []).map(function (id) { var g = groups.find(function (x) { return x.id === id; }); return g ? g.name : null; }).filter(Boolean);
      return '<tr data-id="' + p.member_id + '">' +
        '<td><strong>' + esc(name(p)) + '</strong><br><span class="al-email">' + esc(p.email) + '</span>' +
          (grpNames.length ? '<br><span class="al-grp">Groups: ' + esc(grpNames.join(', ')) + '</span>' : '') + '</td>' +
        '<td><select class="al-level">' +
          (lv === 'legacy' ? '<option value="legacy" selected>Existing admin (full, can delete)</option>' : '') +
          '<option value="none"' + (lv === 'none' ? ' selected' : '') + '>No admin access</option>' +
          '<option value="role"' + (role ? ' selected' : '') + '>Role-based Admin</option>' +
          '<option value="executive"' + (lv === 'executive' ? ' selected' : '') + '>Executive Admin</option>' +
          '<option value="super"' + (lv === 'super' ? ' selected' : '') + '>Super Admin</option>' +
        '</select>' +
        '<label class="al-vo"' + (lv === 'role' || lv === 'executive' ? '' : ' hidden') + '><input type="checkbox" class="al-viewonly"' + (p.view_only ? ' checked' : '') + '> View only</label></td>' +
        '<td class="al-areas"' + (role ? '' : ' data-off="1"') + '>' + (role ? areaPickers(p.areas || {}) : '<span class="al-muted">' + levelNote(lv) + '</span>') + '</td>' +
        '<td><button type="button" class="al-save" disabled>Save</button><div class="al-msg" role="status"></div></td></tr>';
    }).join('');
  }
  function levelNote(lv) {
    return { super: 'Everything, including deleting and this tab', executive: 'All admin tabs; cannot delete', legacy: 'Same as today. Pick a level to change it.', none: '—' }[lv] || '';
  }
  function areaPickers(cur) {
    return areas.map(function (a) {
      var v = cur[a.key] || '';
      return '<label class="al-area" title="' + esc(a.description || '') + '"><span>' + esc(a.label) + '</span>' +
        '<select data-area="' + a.key + '"><option value=""' + (v ? '' : ' selected') + '>No</option>' +
        '<option value="view"' + (v === 'view' ? ' selected' : '') + '>View</option>' +
        '<option value="edit"' + (v === 'edit' ? ' selected' : '') + '>Edit</option></select></label>';
    }).join('');
  }
  function onRowChange(e) {
    var tr = e.target.closest('tr'); if (!tr) return;
    tr.querySelector('.al-save').disabled = false;
    if (e.target.classList.contains('al-level')) {
      var lv = e.target.value, cell = tr.querySelector('.al-areas');
      tr.querySelector('.al-vo').hidden = !(lv === 'role' || lv === 'executive');
      if (lv === 'role') { if (cell.getAttribute('data-off')) { cell.innerHTML = areaPickers({}); cell.removeAttribute('data-off'); } }
      else { cell.innerHTML = '<span class="al-muted">' + levelNote(lv) + '</span>'; cell.setAttribute('data-off', '1'); }
    }
  }
  async function onRowClick(e) {
    if (!e.target.classList.contains('al-save')) return;
    var tr = e.target.closest('tr'), id = tr.getAttribute('data-id'), out = tr.querySelector('.al-msg');
    var lv = tr.querySelector('.al-level').value;
    if (lv === 'legacy') { out.textContent = 'Pick a level first.'; return; }
    var p = people.find(function (x) { return x.member_id === id; });
    var picked = {};
    tr.querySelectorAll('[data-area]').forEach(function (s) { if (s.value) picked[s.getAttribute('data-area')] = s.value; });
    if (lv === 'role' && !Object.keys(picked).length) { out.textContent = 'Pick at least one area (or choose "No admin access").'; return; }
    if (lv === 'super' && !confirm('Make ' + name(p) + ' a Super Admin? They will be able to delete anything and change everyone\'s access.')) return;
    if (lv === 'none' && levelOf(p) !== 'none' && !confirm('Remove all admin access for ' + name(p) + '?')) return;
    e.target.disabled = true; out.textContent = 'Saving…';
    var r = await dlaSupabase.rpc('admin_set_access', { p_member: id, p_level: lv, p_view_only: !!(tr.querySelector('.al-viewonly') || {}).checked, p_areas: picked });
    if (r.error) { out.textContent = 'Not saved: ' + r.error.message; e.target.disabled = false; return; }
    p.level = lv === 'none' ? null : lv; p.legacy_admin = lv === 'super' || lv === 'executive';
    p.view_only = !!(tr.querySelector('.al-viewonly') || {}).checked; p.areas = lv === 'role' ? picked : {};
    out.textContent = 'Saved ✓';
  }

  /* ── Groups ── */
  function renderGroups() {
    if (!groups.length) { $('alGroupList').innerHTML = '<p class="al-empty">No groups yet. Example: "Membership Committee" with Edit on Membership & Certifications.</p>'; return; }
    $('alGroupList').innerHTML = groups.map(function (g) {
      var a = Object.keys(g.areas || {}).map(function (k) { var ar = areas.find(function (x) { return x.key === k; }); return (ar ? ar.label : k) + ' (' + g.areas[k] + ')'; });
      return '<div class="al-grow"><div><strong>' + esc(g.name) + '</strong><div class="al-meta">' + (a.length ? esc(a.join(', ')) : 'No areas') + ' · ' + (g.members || []).length + ' brother(s)</div></div>' +
        '<div class="al-gbtn"><button type="button" data-gedit="' + g.id + '">Edit</button><button type="button" class="al-del" data-gdel="' + g.id + '">Delete</button></div></div>';
    }).join('');
  }
  function renderGroupAreas(cur) { $('alGroupAreas').innerHTML = areaPickers(cur || {}); }
  function renderGroupMembers() {
    var q = ($('alGroupMemberSearch').value || '').toLowerCase();
    var sel = {}; document.querySelectorAll('#alGroupMembers input:checked').forEach(function (c) { sel[c.value] = 1; });
    if (editingGroup && !$('alGroupMembers').dataset.loaded) { (editingGroup.members || []).forEach(function (id) { sel[id] = 1; }); $('alGroupMembers').dataset.loaded = '1'; }
    $('alGroupMembers').innerHTML = people.filter(function (p) { return sel[p.member_id] || !q || (name(p) + ' ' + p.email).toLowerCase().indexOf(q) !== -1; })
      .map(function (p) { return '<label><input type="checkbox" value="' + p.member_id + '"' + (sel[p.member_id] ? ' checked' : '') + '> ' + esc(name(p)) + ' <span class="al-email">' + esc(p.email) + '</span></label>'; }).join('');
  }
  function onGroupClick(e) {
    var b = e.target.closest('button'); if (!b) return;
    var g = groups.find(function (x) { return x.id === (b.getAttribute('data-gedit') || b.getAttribute('data-gdel')); }); if (!g) return;
    if (b.hasAttribute('data-gedit')) {
      editingGroup = g; $('alGroupName').value = g.name; $('alGroupTitle').textContent = 'Edit group';
      $('alGroupCancel').hidden = false; renderGroupAreas(g.areas); delete $('alGroupMembers').dataset.loaded;
      $('alGroupMembers').innerHTML = ''; renderGroupMembers();
      $('alGroupForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else if (confirm('Delete the group "' + g.name + '"? Brothers in it lose the areas it gave them.')) {
      dlaSupabase.rpc('admin_delete_group', { p_id: g.id }).then(function (r) { if (r.error) alert(r.error.message); else load(); });
    }
  }
  function resetGroup() {
    editingGroup = null; $('alGroupForm').reset(); $('alGroupTitle').textContent = 'New group'; $('alGroupCancel').hidden = true;
    renderGroupAreas({}); $('alGroupMembers').innerHTML = ''; delete $('alGroupMembers').dataset.loaded; renderGroupMembers();
  }
  async function saveGroup() {
    var nm = $('alGroupName').value.trim(), out = $('alGroupMsg');
    if (!nm) { out.textContent = 'Give the group a name.'; return; }
    var picked = {}; document.querySelectorAll('#alGroupAreas [data-area]').forEach(function (s) { if (s.value) picked[s.getAttribute('data-area')] = s.value; });
    var mem = []; document.querySelectorAll('#alGroupMembers input:checked').forEach(function (c) { mem.push(c.value); });
    out.textContent = 'Saving…';
    var r = await dlaSupabase.rpc('admin_save_group', { p_id: editingGroup ? editingGroup.id : null, p_name: nm, p_areas: picked, p_members: mem });
    if (r.error) { out.textContent = 'Not saved: ' + r.error.message; return; }
    /* Group areas apply to Role-based Admins, so brothers with no admin access become Role-based (no areas of their own) */
    for (var i = 0; i < mem.length; i++) {
      var p = people.find(function (x) { return x.member_id === mem[i]; });
      if (p && levelOf(p) === 'none') await dlaSupabase.rpc('admin_set_access', { p_member: p.member_id, p_level: 'role', p_view_only: false, p_areas: {} });
    }
    out.textContent = 'Group saved ✓';
    resetGroup(); load();
  }
  return { init: init };
})();
