/* ============================================================
   DLA Course Player — one layout for every training course.

   A course page keeps its lessons as <section class="lesson"> blocks
   (data-part = module label, data-nav = lesson name) and calls:

     CoursePlayer.init({
       key: 'coc',                         // short id, also used by training.html (dla_prog_<key>)
       title: 'Code of Conduct Certification',
       image: '/img/...webp',              // course banner
       intro: '.lesson.cover',             // section whose text becomes the course description
       certificate: '#certName',           // section holding the certificate (shown once all steps are done)
       canComplete: function (sec) {...},  // optional: return false to hold Mark Complete (e.g. exam not passed)
       gateMessage: 'Pass the exam ...',   // shown while canComplete is false
       onEnter: function (sec, idx) {...}, // optional: runs when a lesson opens
       resources: [{ label: '...', href: '...' }]
     });

   Progress is saved to the brother's account (public.training_progress)
   and mirrored in this browser so the Training page cards still show it.
   ============================================================ */
(function () {
  'use strict';

  var ICON_DOC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>';
  var ICON_QUIZ = '<svg class="cp-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M10 9a2 2 0 1 1 2 2v2"/><line x1="12" y1="17" x2="12" y2="17.01"/></svg>';
  var PAGE_MAIN = 6, PAGE_SIDE = 6;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function slug(s) { return String(s || '').toLowerCase().replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function fmtLast(d) {
    if (!d) return '';
    var t = new Date(d); if (isNaN(t)) return '';
    return 'Last activity on ' + t.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) + ' ' + t.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).toLowerCase();
  }

  var CP = window.CoursePlayer = {};
  var cfg, root, lessons = [], steps = [], cert = null, state, sb = null, userId = null, current = -1;
  var pageMain = 0, pageSide = 0, saveTimer = null;

  CP.init = function (options) {
    cfg = options || {};
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  };

  function start() {
    try { sb = (typeof dlaSupabase !== 'undefined') ? dlaSupabase : null; } catch (e) { sb = null; }
    if (cfg.lessons) { startHosted(); return; }
    var all = [].slice.call(document.querySelectorAll(cfg.lessonSelector || 'section.lesson'));
    var intro = cfg.intro ? document.querySelector(cfg.intro) : null;
    var certEl = cfg.certificate ? document.querySelector(cfg.certificate) : null;
    all.forEach(function (sec) {
      if (sec === intro) return;
      if (certEl && sec.contains(certEl)) { cert = sec; return; }
      lessons.push(sec);
    });
    lessons.forEach(function (sec, i) {
      var name = sec.getAttribute('data-nav') || ('Lesson ' + (i + 1));
      var h1 = sec.querySelector('h1');
      var subs = [];
      [].forEach.call(sec.querySelectorAll('.kc'), function (k, n) { subs.push({ label: 'Knowledge Check' + (sec.querySelectorAll('.kc').length > 1 ? ' ' + (n + 1) : ''), target: k }); });
      if (sec.querySelector('#examSection, .exam-section')) subs.push({ label: 'Final Exam', target: sec.querySelector('#examSection, .exam-section') });
      steps.push({ sec: sec, key: slug(name) || ('lesson-' + (i + 1)), name: textOf(name), title: h1 ? h1.textContent.trim() : textOf(name), part: sec.getAttribute('data-part') || '', subs: subs });
    });
    state = loadLocal();
    build(intro);
    route();
    window.addEventListener('hashchange', route);
    loadRemote();
  }
  /* Hosted mode: the course draws its own screens into cfg.host; the player supplies the layout,
     lesson list, progress and Mark Complete. cfg.lessons = [{ name, part, subs: ['Final Exam'] }],
     cfg.show(i) draws lesson i (or -2 for the certificate). */
  function startHosted() {
    cfg.lessons.forEach(function (l, i) {
      steps.push({ sec: null, key: l.key || slug(l.name) || ('lesson-' + (i + 1)), name: l.name, title: l.title || l.name, part: l.part || '',
        subs: (l.subs || []).map(function (s) { return { label: s, target: null }; }) });
    });
    if (cfg.hasCertificate) cert = { hosted: true };
    state = loadLocal();
    build(null);
    route();
    window.addEventListener('hashchange', route);
    loadRemote();
    if (cfg.ready) try { cfg.ready(); } catch (e) { console.warn(e); }
  }
  function textOf(html) { var d = document.createElement('div'); d.innerHTML = html; return d.textContent.trim(); }

  /* ---------- state ---------- */
  function lsKey() { return 'cp_' + cfg.key; }
  function loadLocal() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(lsKey()) || 'null'); } catch (e) {}
    return s && s.completed ? s : { completed: [], last: null, updated: null, exam: null, completedAt: null };
  }
  function saveLocal() {
    try {
      localStorage.setItem(lsKey(), JSON.stringify(state));
      localStorage.setItem('dla_prog_' + cfg.key, String(percent()));
    } catch (e) {}
  }
  function isDone(i) { return state.completed.indexOf(steps[i].key) !== -1; }
  function doneCount() { var n = 0; steps.forEach(function (s, i) { if (isDone(i)) n++; }); return n; }
  function percent() { return steps.length ? Math.round(doneCount() / steps.length * 100) : 0; }
  function allDone() { return steps.length && doneCount() === steps.length; }

  function loadRemote() {
    if (!sb) return;
    sb.auth.getSession().then(function (r) {
      var sess = r && r.data && r.data.session; if (!sess) return;
      userId = sess.user.id;
      sb.from('members').select('first_name,last_name,email').eq('id', userId).maybeSingle().then(function (m) {
        var d = m && m.data;
        var name = d ? ((d.first_name || '') + ' ' + (d.last_name || '')).trim() : '';
        CP.memberName = name;
        var who = d && d.email ? d.email : (sess.user.email || '');
        root.querySelector('.cp-top-hello').textContent = 'Hello, ' + (name || who) + '!';
        if (cfg.onMember) try { cfg.onMember(name, d); } catch (e) {}
      });
      sb.from('training_progress').select('*').eq('member_id', userId).eq('course_key', cfg.key).maybeSingle().then(function (res) {
        var row = res && res.data;
        if (row) {
          var merged = state.completed.slice();
          (row.completed || []).forEach(function (k) { if (merged.indexOf(k) === -1) merged.push(k); });
          var localNewer = state.updated && row.updated_at && new Date(state.updated) > new Date(row.updated_at);
          state.completed = merged;
          state.last = localNewer ? state.last : (row.last_lesson || state.last);
          state.updated = localNewer ? state.updated : row.updated_at;
          if (row.exam_score != null && state.exam == null) state.exam = row.exam_score;
          if (row.completed_at && !state.completedAt) state.completedAt = row.completed_at;
          saveLocal(); render();
          if (merged.length !== (row.completed || []).length) queueSave();
        } else if (state.completed.length) {
          queueSave();
        }
      });
    });
  }
  function queueSave() { saveLocal(); clearTimeout(saveTimer); saveTimer = setTimeout(saveRemote, 600); }
  function saveRemote() {
    if (!sb || !userId) return;
    var rec = {
      member_id: userId, course_key: cfg.key, completed: state.completed,
      total_steps: steps.length, percent: percent(), last_lesson: state.last,
      exam_score: state.exam, completed_at: allDone() ? (state.completedAt || new Date().toISOString()) : null,
      updated_at: new Date().toISOString()
    };
    if (allDone() && !state.completedAt) { state.completedAt = rec.completed_at; saveLocal(); }
    if (!allDone()) state.completedAt = null;
    sb.from('training_progress').upsert(rec, { onConflict: 'member_id,course_key' }).then(function (r) {
      if (r && r.error) console.warn('Course progress not saved:', r.error.message);
    });
  }
  function touch(i) { state.last = i >= 0 ? steps[i].key : state.last; state.updated = new Date().toISOString(); }

  CP.complete = function (i, done) {
    if (i == null) i = current;
    if (i < 0 || !steps[i]) return;
    if (!state) return;
    var k = steps[i].key, at = state.completed.indexOf(k);
    if (done === false) { if (at !== -1) state.completed.splice(at, 1); }
    else if (at === -1) state.completed.push(k);
    touch(i); queueSave(); render();
  };
  CP.setExamScore = function (pct) { state.exam = pct; touch(current); queueSave(); };
  CP.refresh = function () { render(); };
  CP.go = function (i) { if (i === 'cert') location.hash = '#certificate'; else if (i < 0) location.hash = ''; else location.hash = '#lesson-' + (i + 1); };
  CP.current = function () { return current; };
  CP.isDone = function (i) { return !!steps[i] && isDone(i); };
  CP.examScore = function () { return state ? state.exam : null; };
  CP.count = function () { return steps.length; };

  /* Chapter banner: makes clear this is the Denton-Lewisville internal portal */
  function bannerHtml() {
    return '<div class="cp-brand"><a class="cp-brand-id" href="/portal/training-hub.html" title="DLA Training Hub">' +
      '<img src="/img/kappa-crest.webp" alt="Denton-Lewisville Alumni Chapter crest">' +
      '<span><b>Denton-Lewisville</b><small>Kappa Alpha Psi Fraternity, Inc.</small></span></a>' +
      '<div class="cp-brand-note"><strong>Internal Chapter Training Portal</strong><span>For Denton-Lewisville (TX) Alumni Chapter members only. ' +
      'This is not a training site of IHQ, the Southwestern Province, or Curriculead.</span></div></div>';
  }

  /* ---------- layout ---------- */
  function build(intro) {
    root = el('div', 'cp-root');
    root.insertAdjacentHTML('beforeend', bannerHtml());
    var crumbTitle = esc(cfg.title || document.title);

    /* course page */
    var home = el('div', 'cp-home');
    home.innerHTML =
      '<div class="cp-back-top"><a href="/portal/training.html">&larr; All Training</a></div>' +
      '<main class="cp-col">' +
        '<div class="cp-hero" style="background-image:url(\'' + esc(cfg.image || '') + '\')">' + (cfg.heroTitle ? '<div class="cp-hero-title">' + esc(cfg.heroTitle) + '</div>' : '') + '</div>' +
        '<div class="cp-status"><div class="cp-bar"><i data-cp="bar"></i></div><div class="cp-meta"><span class="cp-pct" data-cp="pct"></span><span class="cp-last" data-cp="last"></span><span class="cp-pill" data-cp="pill"></span></div></div>' +
        '<div class="cp-desc" data-cp="desc"></div>' +
        '<button type="button" class="cp-start" data-cp="start"></button>' +
        '<div class="cp-content-head"><h2>Course Content</h2><button type="button" class="cp-btn-expand" data-cp="expandAll"><span class="cp-chev"></span> <span>Expand All</span></button></div>' +
        '<div data-cp="rows"></div>' +
        '<div class="cp-pager" data-cp="pagerMain"></div>' +
      '</main>' +
      '<aside class="cp-aside">' +
        '<div class="cp-box"><h3>Course Progress</h3><div class="cp-bar"><i data-cp="bar"></i></div><div class="cp-box-meta"><span class="cp-pct" data-cp="pct"></span> <span class="cp-last" data-cp="last"></span></div></div>' +
        '<div class="cp-box"><h3>Course Lessons</h3><div class="cp-mini-tools"><button type="button" class="cp-expand" data-cp="expandMini" aria-expanded="false"><span class="cp-chev"></span> <span>Expand All</span></button></div><div data-cp="mini"></div><div class="cp-pager" data-cp="pagerMini"></div></div>' +
        ((cfg.resources && cfg.resources.length) ? '<div class="cp-box"><h3>' + esc(cfg.resourcesTitle || 'Related Resources') + '</h3><ul class="cp-res">' + cfg.resources.map(function (r) { return '<li><a href="' + esc(r.href) + '"' + (/^https?:/.test(r.href) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(r.label) + '</a></li>'; }).join('') + '</ul></div>' : '') +
      '</aside>';
    root.appendChild(home);

    /* description from the intro section */
    var desc = home.querySelector('[data-cp="desc"]');
    if (cfg.description) desc.innerHTML = cfg.description;
    else if (intro) {
      [].forEach.call(intro.querySelectorAll('.sub, .prose p'), function (p) { desc.appendChild(el('p', '', p.innerHTML)); });
      var cards = intro.querySelectorAll('.card');
      if (cards.length) {
        var f = el('div', 'cp-facts');
        [].forEach.call(cards, function (c) { var t = c.querySelector('.tag'), h = c.querySelector('h3'); f.appendChild(el('div', 'cp-fact', '<b>' + esc(t ? t.textContent : '') + '</b><span>' + esc(h ? h.textContent : '') + '</span>')); });
        desc.appendChild(f);
      }
    }
    if (intro) intro.remove();

    /* lesson page */
    var player = el('div', 'cp-player');
    player.innerHTML =
      '<header class="cp-top">' +
        '<a class="cp-top-logo" href="/portal/training.html" title="All Training"><img src="' + esc(cfg.logo || '/img/kappa-crest.webp') + '" alt="DLA Kappas"></a>' +
        '<div class="cp-top-prog"><span class="cp-pct" data-cp="pct"></span> <span class="cp-last" data-cp="stepsTxt"></span><div class="cp-bar"><i data-cp="bar"></i></div></div>' +
        '<div class="cp-top-status"><button type="button" data-cp="topMark"><span data-cp="topMarkTxt"></span><i class="cp-tick"></i></button></div>' +
        '<div class="cp-top-hello">Hello!</div>' +
      '</header>' +
      '<button type="button" class="cp-side-open" data-cp="sideOpen" aria-label="Show lessons"></button>' +
      '<div class="cp-body">' +
        '<aside class="cp-side"><div class="cp-side-head">' + ICON_DOC + '<b>' + crumbTitle + '</b><button type="button" class="cp-side-toggle" data-cp="sideClose" aria-label="Hide lessons"></button></div><div data-cp="side"></div><div class="cp-pager" data-cp="pagerSide"></div></aside>' +
        '<main class="cp-main"><div class="cp-main-in">' +
          '<h1 class="cp-title" data-cp="title"></h1>' +
          '<div class="cp-crumbs"><button type="button" data-cp="crumbCourse">' + crumbTitle + '</button><span class="cp-sep">&rsaquo;</span><span data-cp="crumbLesson" style="color:var(--cp-crimson)"></span><span class="cp-pill" data-cp="lessonPill"></span></div>' +
          '<div class="cp-lesson-wrap" data-cp="stage"></div>' +
          '<div class="cp-lesson-content" data-cp="lessonContent"></div>' +
          '<div class="cp-nav">' +
            '<button type="button" class="cp-btn is-ghost" data-cp="prev"><i class="cp-arrow is-left"></i> Previous</button>' +
            '<div class="cp-nav-mid"><button type="button" class="cp-btn" data-cp="mark"></button><button type="button" class="cp-backlink" data-cp="back">Back to Course</button></div>' +
            '<button type="button" class="cp-btn" data-cp="next"></button>' +
            '<p class="cp-gate-note cp-hidden" data-cp="gate"></p>' +
          '</div>' +
        '</div></main>' +
      '</div>' +
      '<div class="cp-toast" data-cp="toast"></div>';
    root.appendChild(player);

    var stage = player.querySelector('[data-cp="stage"]');
    steps.forEach(function (s) { if (!s.sec) return; s.sec.classList.add('cp-lesson'); s.sec.style.display = 'none'; stage.appendChild(s.sec); });
    if (cert && cert.nodeType) { cert.classList.add('cp-lesson'); cert.style.display = 'none'; stage.appendChild(cert); }
    if (cfg.host) { var hostEl = document.querySelector(cfg.host); if (hostEl) { hostEl.classList.add('cp-lesson', 'cp-hosted'); stage.appendChild(hostEl); } }
    (cfg.remove || []).forEach(function (sel) { [].forEach.call(document.querySelectorAll(sel), function (n) { n.remove(); }); });

    /* mount: replace the old course shell */
    var host = cfg.mount ? document.querySelector(cfg.mount) : null;
    if (host) { host.parentNode.insertBefore(root, host); host.remove(); } else document.body.insertBefore(root, document.body.firstChild);

    wire();
  }

  function q(name) { return root.querySelectorAll('[data-cp="' + name + '"]'); }
  function q1(name) { return root.querySelector('[data-cp="' + name + '"]'); }

  function wire() {
    q1('start').addEventListener('click', function () {
      var i = firstOpen(); CP.go(i === -2 ? 'cert' : i);
    });
    q1('expandAll').addEventListener('click', function () {
      var rows = q1('rows').querySelectorAll('.cp-row'), open = !this.classList.contains('is-on');
      this.classList.toggle('is-on', open); this.lastElementChild.textContent = open ? 'Collapse All' : 'Expand All';
      [].forEach.call(rows, function (r) { r.classList.toggle('cp-open', open); });
    });
    q1('expandMini').addEventListener('click', function () {
      var open = this.getAttribute('aria-expanded') !== 'true';
      this.setAttribute('aria-expanded', String(open)); this.lastElementChild.textContent = open ? 'Collapse All' : 'Expand All';
      [].forEach.call(q1('mini').querySelectorAll('.cp-mini'), function (r) { r.classList.toggle('cp-open', open); });
    });
    q1('crumbCourse').addEventListener('click', function () { CP.go(-1); });
    q1('back').addEventListener('click', function () { CP.go(-1); });
    q1('prev').addEventListener('click', function () { if (current === -2) CP.go(steps.length - 1); else if (current > 0) CP.go(current - 1); else CP.go(-1); });
    q1('next').addEventListener('click', function () {
      if (current === -2) return CP.go(-1);
      if (current < steps.length - 1) CP.go(current + 1);
      else if (cert && allDone()) CP.go('cert'); else CP.go(-1);
    });
    function toggleMark() {
      if (current < 0) return;
      if (isDone(current)) { CP.complete(current, false); toast('Marked incomplete'); return; }
      if (!canComplete(current)) { toast(cfg.gateMessage || 'Finish this lesson first.'); return; }
      CP.complete(current, true); toast('Lesson marked complete');
    }
    q1('mark').addEventListener('click', toggleMark);
    q1('topMark').addEventListener('click', toggleMark);
    q1('sideClose').addEventListener('click', function () { root.classList.add('side-closed'); root.classList.remove('side-open-mobile'); });
    q1('sideOpen').addEventListener('click', function () { root.classList.remove('side-closed'); root.classList.add('side-open-mobile'); });
  }
  function canComplete(i) { try { return !cfg.canComplete || cfg.canComplete(steps[i].sec, i) !== false; } catch (e) { return true; } }
  function firstOpen() {
    for (var i = 0; i < steps.length; i++) if (!isDone(i)) return i;
    return cert ? -2 : 0;
  }
  function toast(msg) { var t = q1('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 1800); }

  /* ---------- routing ---------- */
  function route() {
    var h = location.hash, m = /^#lesson-(\d+)/.exec(h);
    if (m) open(Math.min(Math.max(parseInt(m[1], 10) - 1, 0), steps.length - 1));
    else if (h === '#certificate' && cert) open(-2);
    else { current = -1; root.classList.remove('is-lesson'); render(); window.scrollTo(0, 0); }
  }
  function open(i) {
    if (i === -2 && !allDone()) { location.replace('#lesson-' + (firstOpen() + 1)); return; }
    current = i;
    root.classList.add('is-lesson');
    root.classList.remove('side-open-mobile');
    steps.forEach(function (s, k) { if (!s.sec) return; s.sec.style.display = k === i ? '' : 'none'; s.sec.classList.toggle('on', k === i); s.sec.classList.toggle('active', k === i); });
    if (cert && cert.nodeType) { cert.style.display = i === -2 ? '' : 'none'; cert.classList.toggle('on', i === -2); cert.classList.toggle('active', i === -2); }
    if (cfg.show) try { cfg.show(i); } catch (e) { console.warn(e); }
    if (i >= 0) {
      touch(i); saveLocal();
      var bySide = Math.floor(i / PAGE_SIDE); pageSide = bySide;
      if (cfg.onEnter) try { cfg.onEnter(steps[i].sec, i); } catch (e) { console.warn(e); }
    } else if (cfg.onEnter && cert && cert.nodeType) { try { cfg.onEnter(cert, -2); } catch (e) { console.warn(e); } }
    render();
    window.scrollTo(0, 0);
  }

  /* ---------- rendering ---------- */
  function render() {
    if (!root || !state) return;
    var pct = percent(), last = fmtLast(state.updated);
    [].forEach.call(q('bar'), function (b) { b.style.width = pct + '%'; });
    [].forEach.call(q('pct'), function (p) { p.textContent = pct + '% Complete'; });
    [].forEach.call(q('last'), function (p) { p.textContent = last; });
    var pill = q1('pill');
    pill.className = 'cp-pill' + (allDone() ? ' is-done' : pct === 0 ? ' is-new' : '');
    pill.textContent = allDone() ? 'Complete' : pct === 0 ? 'Not Started' : 'In Progress';
    q1('start').innerHTML = (allDone() ? (cert ? 'View Certificate' : 'Review Course') : pct === 0 ? 'Start Course' : 'Continue Course') + ' &rarr;';
    q1('stepsTxt').textContent = doneCount() + '/' + steps.length + ' Steps';
    renderRows(); renderMini(); renderSide(); renderLesson();
  }
  function locked(i) { return false; }
  function subsHtml(s, i, tag) {
    return s.subs.map(function (sub, n) { return '<' + tag + ' type="button" data-go="' + i + '" data-sub="' + n + '">' + ICON_QUIZ + '<span>' + esc(sub.label) + '</span></' + tag + '>'; }).join('');
  }
  function subCount(s) {
    if (!s.subs.length) return '';
    var exam = s.subs.some(function (x) { return x.label === 'Final Exam'; });
    return exam ? '1 Exam' : (s.subs.length + (s.subs.length === 1 ? ' Quiz' : ' Quizzes'));
  }
  function pager(box, page, size, count, set, light) {
    var pages = Math.ceil(count / size);
    if (pages <= 1) { box.innerHTML = ''; return; }
    box.innerHTML = '<span class="cp-pager-in' + (light ? ' is-light' : '') + '"><button type="button" aria-label="Previous page"' + (page === 0 ? ' disabled' : '') + '>&lsaquo;</button><span>' + (page + 1) + ' OF ' + pages + '</span><button type="button" aria-label="Next page"' + (page >= pages - 1 ? ' disabled' : '') + '>&rsaquo;</button></span>';
    var b = box.querySelectorAll('button');
    b[0].onclick = function () { set(page - 1); }; b[1].onclick = function () { set(page + 1); };
  }
  function bindGo(scope) {
    [].forEach.call(scope.querySelectorAll('[data-go]'), function (b) {
      b.addEventListener('click', function () {
        var i = parseInt(b.getAttribute('data-go'), 10), sub = b.getAttribute('data-sub');
        if (i === -2) { CP.go('cert'); return; }
        CP.go(i);
        if (sub != null) setTimeout(function () { var t = steps[i].subs[+sub].target; if (t && t.scrollIntoView) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80);
      });
    });
    [].forEach.call(scope.querySelectorAll('[data-toggle]'), function (b) {
      b.addEventListener('click', function (e) { e.stopPropagation(); var item = b.closest('.cp-row, .cp-mini, .cp-side-item'); item.classList.toggle('cp-open'); });
    });
  }
  function certItem(kind) {
    if (!cert) return '';
    var ok = allDone();
    if (kind === 'row') return '<div class="cp-row' + (ok ? '' : ' is-locked') + '"><div class="cp-row-head"><span class="cp-check' + (ok ? ' is-done' : ' is-locked') + '"></span><div class="cp-row-main"><span class="cp-row-part">Completion</span><button type="button" class="cp-row-title" data-go="-2"' + (ok ? '' : ' disabled title="Complete every lesson to unlock"') + '>Certificate of Completion</button><div class="cp-sub">' + (ok ? 'Unlocked' : 'Unlocks when all lessons are complete') + '</div></div></div></div>';
    if (kind === 'side') return '<div class="cp-side-item' + (current === -2 ? ' is-current' : '') + (ok ? '' : ' is-locked') + '"><div class="cp-side-row"><span class="cp-check' + (ok ? ' is-done' : ' is-locked') + '"></span><button type="button" class="cp-side-link" data-go="-2"' + (ok ? '' : ' disabled') + '>Certificate of Completion</button></div></div>';
    return '';
  }
  function renderRows() {
    var box = q1('rows'), from = pageMain * PAGE_MAIN, slice = steps.slice(from, from + PAGE_MAIN), html = '';
    slice.forEach(function (s, n) {
      var i = from + n;
      html += '<div class="cp-row"><div class="cp-row-head"><span class="cp-check' + (isDone(i) ? ' is-done' : '') + '"></span><div class="cp-row-main">' +
        (s.part ? '<span class="cp-row-part">' + esc(s.part) + '</span>' : '') +
        '<button type="button" class="cp-row-title" data-go="' + i + '">' + esc(s.name) + '</button>' +
        (s.subs.length ? '<div class="cp-sub">' + subCount(s) + '</div>' : '') + '</div>' +
        (s.subs.length ? '<button type="button" class="cp-expand" data-toggle><span class="cp-chev"></span> Expand</button>' : '') + '</div>' +
        (s.subs.length ? '<div class="cp-row-body">' + subsHtml(s, i, 'button') + '</div>' : '') + '</div>';
    });
    if (from + PAGE_MAIN >= steps.length) html += certItem('row');
    box.innerHTML = html; bindGo(box);
    pager(q1('pagerMain'), pageMain, PAGE_MAIN, steps.length, function (p) { pageMain = p; renderRows(); }, true);
  }
  function renderMini() {
    var box = q1('mini'), from = pageSide * 4, html = '';
    steps.slice(from, from + 4).forEach(function (s, n) {
      var i = from + n;
      html += '<div class="cp-mini"><div class="cp-mini-head"><span class="cp-check' + (isDone(i) ? ' is-done' : '') + '"></span><button type="button" class="cp-mini-title" data-go="' + i + '">' + esc(s.name) + '</button></div>' +
        (s.subs.length ? '<button type="button" class="cp-sub cp-expand" data-toggle><span class="cp-chev"></span> ' + subCount(s) + '</button><div class="cp-mini-body">' + subsHtml(s, i, 'button') + '</div>' : '') + '</div>';
    });
    box.innerHTML = html; bindGo(box);
    pager(q1('pagerMini'), pageSide, 4, steps.length, function (p) { pageSide = p; renderMini(); });
  }
  function renderSide() {
    var box = q1('side'), from = pageSide * PAGE_SIDE, html = '';
    if (from >= steps.length) { pageSide = 0; from = 0; }
    steps.slice(from, from + PAGE_SIDE).forEach(function (s, n) {
      var i = from + n, cur = i === current;
      html += '<div class="cp-side-item' + (cur ? ' is-current cp-open' : '') + '"><div class="cp-side-row"><span class="cp-check' + (isDone(i) ? ' is-done' : '') + '"></span><button type="button" class="cp-side-link" data-go="' + i + '">' + esc(s.name) + '</button></div>' +
        (s.subs.length ? '<button type="button" class="cp-sub cp-expand" data-toggle style="background:none;border:0;padding:0"><span class="cp-chev"></span> ' + subCount(s) + '</button><div class="cp-side-subs">' + subsHtml(s, i, 'button') + '</div>' : '') + '</div>';
    });
    if (from + PAGE_SIDE >= steps.length) html += certItem('side');
    box.innerHTML = html; bindGo(box);
    pager(q1('pagerSide'), pageSide, PAGE_SIDE, steps.length, function (p) { pageSide = p; renderSide(); renderMini(); });
  }
  function renderLesson() {
    if (current === -1) return;
    var isCert = current === -2, s = isCert ? null : steps[current], done = !isCert && isDone(current);
    q1('title').textContent = isCert ? 'Certificate of Completion' : s.title;
    q1('crumbLesson').textContent = isCert ? 'Certificate of Completion' : s.name;
    var lp = q1('lessonPill');
    lp.className = 'cp-pill' + (isCert || done ? ' is-done' : '');
    lp.textContent = isCert ? 'Earned' : done ? 'Complete' : 'In Progress';
    var lc = q1('lessonContent');
    if (!isCert && s.subs.length) { lc.innerHTML = '<h4>' + ICON_DOC + ' Lesson Content</h4>' + subsHtml(s, current, 'button'); lc.classList.remove('cp-hidden'); bindGo(lc); }
    else lc.classList.add('cp-hidden');
    var mark = q1('mark'), tm = q1('topMark'), gate = q1('gate'), ok = isCert || canComplete(current);
    mark.classList.toggle('cp-hidden', isCert);
    mark.className = 'cp-btn' + (done ? ' is-green' : '') + (isCert ? ' cp-hidden' : '');
    mark.innerHTML = done ? 'Mark Incomplete <i class="cp-tick"></i>' : 'Mark Complete';
    mark.disabled = !done && !ok;
    tm.style.visibility = isCert ? 'hidden' : '';
    tm.classList.toggle('is-todo', !done);
    q1('topMarkTxt').textContent = done ? 'Mark Incomplete' : 'Mark Complete';
    gate.classList.toggle('cp-hidden', done || ok || isCert);
    gate.textContent = cfg.gateMessage || '';
    var next = q1('next');
    if (isCert) next.innerHTML = 'Back to Course <i class="cp-arrow"></i>';
    else if (current < steps.length - 1) next.innerHTML = (steps[current + 1].subs.some(function (x) { return x.label === 'Final Exam'; }) ? 'Final Exam' : 'Next Lesson') + ' <i class="cp-arrow"></i>';
    else next.innerHTML = (cert && allDone() ? 'View Certificate' : 'Back to Course') + ' <i class="cp-arrow"></i>';
    q1('prev').style.visibility = '';
  }
})();
