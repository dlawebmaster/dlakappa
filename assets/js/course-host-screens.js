/* ============================================================
   Hosts a DLA "screens" course inside the shared Course Player.
   Used by courses built on the module/screen engine (global S, MODS,
   AQ, render, goPage, goModule, nextScreen, save):
   Robert's Rules, Committee PM, 501(c) Compliance, Bylaw Amendment SOP.

     hostScreensCourse({ key, title, image, description, passScore, resources,
                         pages: { module, assess, results, cert },   // page names, if the course uses others
                         visitedKey: function (mi, si) {...},        // how the course records a seen screen
                         passed: function () {...} })                // custom pass rule

   Each module becomes a lesson; the Final Assessment is the last lesson;
   the course's own certificate page is the certificate.
   ============================================================ */
(function () {
  'use strict';

  function titleCase(s) {
    return String(s || '').toLowerCase().replace(/(^|\s|&)\S/g, function (c) { return c.toUpperCase(); });
  }

  window.hostScreensCourse = function (opts) {
    var nMods = MODS.length, A = nMods; /* lesson index of the Final Assessment */
    var pass = opts.passScore || Math.ceil(AQ.length * 0.8);
    var P = Object.assign({ module: 'module', assess: 'assessment', results: 'results', cert: 'certificate', landing: 'landing' }, opts.pages || {});
    var vkey = opts.visitedKey || function (mi, si) { return mi + '-' + si; };
    var hasGoPage = typeof goPage === 'function', hasGoAssess = typeof goAssess === 'function';
    var orig = { goPage: hasGoPage ? goPage : null, goModule: goModule, nextScreen: nextScreen, render: render, goAssess: hasGoAssess ? goAssess : null };
    function setPage(p) { S.page = p; save(); orig.render(); }
    var drawing = false;

    function visitedAll(mi) {
      if (S.done && S.done[mi]) return true;
      for (var si = 0; si < MODS[mi].screens; si++) if (!S.visited[vkey(mi, si)]) return false;
      return true;
    }
    function passed() {
      if (opts.passed) return !!opts.passed();
      return S.aScore !== null && S.aScore !== undefined && S.aScore >= pass;
    }
    function scorePct() { var s = S.aScore; return s == null ? null : Math.round(s <= 1 && AQ.length > 1 ? s * 100 : s / AQ.length * 100); }
    function draw(fn) { drawing = true; try { fn(); } finally { drawing = false; } }

    /* Re-point the course's own navigation at the player */
    function routePage(p) {
      if (drawing) return setPage(p);
      if (p === P.landing) return CoursePlayer.go(-1);
      if (p === P.cert) return passed() ? CoursePlayer.go('cert') : CoursePlayer.go(A);
      if ((p === P.assess || p === P.results) && CoursePlayer.current() !== A) { S.page = p; save(); return CoursePlayer.go(A); }
      return orig.goPage ? orig.goPage(p) : setPage(p);
    }
    if (hasGoPage) goPage = routePage;
    if (hasGoAssess) goAssess = function () {
      if (drawing || CoursePlayer.current() === A) return orig.goAssess();
      if (S.page === P.module && S.si >= MODS[S.mi].screens - 1) {   /* finishing the last module */
        S.visited[vkey(S.mi, S.si)] = true; if (S.done) S.done[S.mi] = true; save();
        CoursePlayer.complete(S.mi, true);
      }
      CoursePlayer.go(A);
    };
    goModule = function (mi) { if (drawing) return orig.goModule(mi); CoursePlayer.go(mi); };
    nextScreen = function () {
      if (S.page === P.module && S.si >= MODS[S.mi].screens - 1) {
        S.visited[vkey(S.mi, S.si)] = true;
        if (S.done) S.done[S.mi] = true;
        save();
        CoursePlayer.complete(S.mi, true);
        CoursePlayer.go(S.mi + 1);
        return;
      }
      orig.nextScreen();
    };
    render = function () {
      orig.render();
      if (S.page === P.landing && !drawing && CoursePlayer.current() !== -1) { CoursePlayer.go(-1); return; }
      if (passed() && !CoursePlayer.isDone(A)) { CoursePlayer.setExamScore(scorePct()); CoursePlayer.complete(A, true); }
      else CoursePlayer.refresh();
    };

    var lessons = MODS.map(function (m, i) { return { name: m.title, part: 'Module ' + (i + 1) + (m.section ? ' · ' + titleCase(m.section) : '') }; });
    lessons.push({ name: 'Final Assessment', part: 'Final Assessment', subs: ['Final Exam'] });

    CoursePlayer.init({
      key: opts.key,
      title: opts.title,
      image: opts.image,
      description: opts.description,
      resources: opts.resources,
      lessons: lessons,
      hasCertificate: true,
      host: '#main',
      remove: [], /* the course still writes to its old sidebar, so it is hidden by CSS rather than removed */
      gateMessage: 'Go through every screen in this module, or pass the Final Assessment, to complete this step.',
      canComplete: function (sec, i) { return i < A ? visitedAll(i) : passed(); },
      onMember: function (name) { if (name && !S.name) { S.name = name; save(); } },
      show: function (i) {
        draw(function () {
          if (i === -2) S.page = P.cert;
          else if (i === A) {
            var inAssess = S.page === P.assess || S.page === P.results;
            if (!inAssess) S.si = 0;
            S.page = S.aSubmitted && P.results && !inAssess ? P.results : (inAssess ? S.page : P.assess);
          } else if (!(S.page === P.module && S.mi === i)) {
            S.page = P.module; S.mi = i; S.si = 0; S.visited[vkey(i, 0)] = true;
          }
          save();
          render();
        });
      },
      ready: function () {
        /* carry over progress a brother already made in this browser */
        for (var i = 0; i < nMods; i++) if ((S.done && S.done[i]) || visitedAll(i)) if (!CoursePlayer.isDone(i)) CoursePlayer.complete(i, true);
        if (passed() && !CoursePlayer.isDone(A)) CoursePlayer.complete(A, true);
      }
    });
  };
})();
