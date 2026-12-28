/* ============================================================
   Admin > Events tab (table public.events, RSVPs in public.rsvps)
   "Brothers only" events (members_only) are hidden from the public
   site by the database and shown only to signed-in members.
   Started by admin-console.js when the Events tab first opens.
   ============================================================ */
window.Events = (function () {
  var editingId = null;
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fmt(d) { var p = String(d || '').split('-'); if (p.length < 3) return d || ''; return new Date(+p[0], +p[1] - 1, +p[2]).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }); }

  async function load() {
    var holder = $('admin-events-list');
    holder.innerHTML = '<p class="empty-state">Loading…</p>';
    var res = await dlaSupabase.from('events').select('*').order('event_date', { ascending: true });
    if (res.error) { holder.innerHTML = '<p class="empty-state">Could not load events: ' + esc(res.error.message) + '</p>'; return; }
    var events = res.data || [];
    if (!events.length) { holder.innerHTML = '<p class="empty-state">No events yet. Add the first one.</p>'; return; }
    var counts = {};
    var rs = await dlaSupabase.from('rsvps').select('event_id');
    (rs.data || []).forEach(function (r) { counts[r.event_id] = (counts[r.event_id] || 0) + 1; });
    var today = new Date().toISOString().slice(0, 10);
    holder.innerHTML = events.map(function (ev) {
      var n = counts[ev.id] || 0, past = ev.event_date < today;
      return '<div class="event-row" style="' + (past ? 'opacity:.6;' : '') + '"><div class="event-body" style="flex:1;">' +
        '<h3 style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">' + esc(ev.title) +
          (ev.members_only ? ' <span class="count-tag" style="background:#70110c;color:#f2ebd7;">Brothers only</span>' : ' <span class="count-tag" style="background:#e8f0e8;color:#2d6a2d;">Public</span>') +
          ' <span class="count-tag">' + n + ' RSVP' + (n === 1 ? '' : 's') + '</span>' + (past ? ' <span class="count-tag">Past</span>' : '') + '</h3>' +
        '<p class="event-meta">' + esc(fmt(ev.event_date)) + (ev.event_time ? ' · ' + esc(ev.event_time) : '') + ' · ' + esc(ev.location || 'Location TBA') + '</p>' +
        '<div class="row-actions"><button class="btn-link" data-edit="' + ev.id + '">Edit</button><button class="btn-link muted" data-delete="' + ev.id + '">Delete</button></div>' +
        '</div></div>';
    }).join('');
    holder.querySelectorAll('[data-edit]').forEach(function (b) { b.addEventListener('click', function () { edit(events.find(function (e) { return String(e.id) === b.getAttribute('data-edit'); })); }); });
    holder.querySelectorAll('[data-delete]').forEach(function (b) { b.addEventListener('click', function () { remove(b.getAttribute('data-delete')); }); });
  }

  function edit(ev) {
    if (!ev) return;
    editingId = ev.id;
    $('event-title').value = ev.title || '';
    $('event-date').value = ev.event_date || '';
    $('event-time').value = ev.event_time || '';
    $('event-location').value = ev.location || '';
    $('event-description').value = ev.description || '';
    $('event-members-only').checked = !!ev.members_only;
    $('event-form-title').textContent = 'Edit event';
    $('event-submit-btn').textContent = 'Save changes';
    $('event-cancel-btn').style.display = 'inline-block';
    $('event-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function reset() {
    editingId = null;
    $('event-form').reset();
    $('event-form-title').textContent = 'Add an event';
    $('event-submit-btn').textContent = 'Add event';
    $('event-cancel-btn').style.display = 'none';
  }
  async function remove(id) {
    if (!confirm('Delete this event? This also removes its RSVPs. This cannot be undone.')) return;
    var r = await dlaSupabase.from('events').delete().eq('id', id);
    if (r.error) { alert('Could not delete: ' + r.error.message); return; }
    if (String(editingId) === String(id)) reset();
    load();
  }

  function init() {
    var form = $('event-form');
    if (!form) return;
    form.addEventListener('submit', async function (e) {
      e.preventDefault();
      var btn = $('event-submit-btn'); btn.disabled = true;
      var payload = {
        title: $('event-title').value.trim(),
        event_date: $('event-date').value,
        event_time: $('event-time').value.trim() || null,
        location: $('event-location').value.trim() || null,
        description: $('event-description').value.trim() || null,
        members_only: $('event-members-only').checked
      };
      var r = editingId ? await dlaSupabase.from('events').update(payload).eq('id', editingId)
                        : await dlaSupabase.from('events').insert(payload);
      btn.disabled = false;
      if (r.error) { alert('Could not save: ' + r.error.message); return; }
      reset(); load();
    });
    $('event-cancel-btn').addEventListener('click', reset);
    load();
  }
  return { init: init, reload: load };
})();
