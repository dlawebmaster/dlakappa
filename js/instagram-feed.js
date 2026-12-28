/* Home page "Latest News" Instagram grid for @dlanupes.
   Posts come from a Behold JSON feed (behold.so). The feed address and the
   on/off switch live in site_settings (Admin > Social Media > Home page Instagram). */
(function () {
  var sec = document.getElementById('igFeed');
  if (!sec) return;
  var SB = 'https://eithccduveikejdhvnmq.supabase.co';
  var KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVpdGhjY2R1dmVpa2VqZGh2bm1xIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQyODU4MDYsImV4cCI6MjA5OTg2MTgwNn0.fuqE-f5TjxvN1xuxfJqstnlvVF22VdKkwRLdsGMQcoQ';
  var grid = sec.querySelector('.ig-grid');

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pick(p) {
    var s = p.sizes || {};
    var big = (s.large || s.medium || s.full || {}).mediaUrl;
    var vid = p.mediaType === 'VIDEO';
    return big || (vid ? p.thumbnailUrl : p.mediaUrl) || p.thumbnailUrl || p.mediaUrl || '';
  }
  function caption(p) { var c = p.prunedCaption || p.caption || ''; return c.replace(/\s+/g, ' ').trim(); }

  fetch(SB + '/rest/v1/site_settings?select=key,value&key=in.(home_instagram_enabled,home_instagram_feed)', { headers: { apikey: KEY, Authorization: 'Bearer ' + KEY } })
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (rows) {
      var cfg = {}; (rows || []).forEach(function (r) { cfg[r.key] = r.value; });
      if (cfg.home_instagram_enabled !== 'true' || !/^https:\/\/feeds\.behold\.so\//.test(cfg.home_instagram_feed || '')) return null;
      return fetch(cfg.home_instagram_feed).then(function (r) { return r.ok ? r.json() : null; });
    })
    .then(function (feed) {
      var posts = feed && (feed.posts || (Array.isArray(feed) ? feed : null));
      if (!posts || !posts.length) return;
      var user = (feed && feed.username) || 'dlanupes';
      var n = posts.length >= 8 ? 8 : (posts.length >= 6 ? 6 : posts.length);
      grid.style.setProperty('--ig-cols', n === 8 ? 8 : (n >= 6 ? 6 : n)); /* one compact row on desktop */
      grid.innerHTML = posts.slice(0, n).map(function (p) {
        var img = pick(p), cap = caption(p), kind = p.mediaType === 'VIDEO' ? 'video' : (p.mediaType === 'CAROUSEL_ALBUM' ? 'album' : '');
        if (!img) return '';
        return '<a class="ig-tile' + (kind ? ' is-' + kind : '') + '" href="' + esc(p.permalink || ('https://www.instagram.com/' + user + '/')) + '" target="_blank" rel="noopener" aria-label="Open on Instagram: ' + esc(cap.slice(0, 90) || 'post') + '">' +
          '<img src="' + esc(img) + '" alt="' + esc(cap.slice(0, 140) || 'Instagram post from @' + user) + '" loading="lazy" decoding="async">' +
          '<span class="ig-hover"><span>' + esc(cap.slice(0, 160)) + (cap.length > 160 ? '…' : '') + '</span></span></a>';
      }).join('');
      sec.hidden = false;
    })
    .catch(function () { /* leave the section hidden */ });
})();
