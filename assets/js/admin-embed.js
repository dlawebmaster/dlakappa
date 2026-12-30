/* Pages that live inside Chapter Admin as tabs (Flyer Requests, Volunteer Admin Dashboard,
   Certification Center). Load right after portal-guard.js with data-tab="<tab name>".
   - Opened on its own: goes to /portal/admin.html#<tab>, which opens the page in its tab.
   - Opened inside the Admin tab: hides this page's own portal header and footer. */
(function () {
  var me = document.currentScript, tab = me && me.getAttribute('data-tab');
  var framed = false;
  try { framed = window.self !== window.top && window.top.location.pathname.indexOf('/portal/admin') === 0; } catch (e) { framed = false; }
  if (!framed) {
    if (tab && !/[?&]standalone=1/.test(location.search)) { location.replace('/portal/admin.html#' + tab); }
    return;
  }
  document.documentElement.classList.add('in-admin');
  var css = document.createElement('style');
  css.textContent =
    'html.in-admin .dlaph, html.in-admin .cert-foot, html.in-admin .page-footer, html.in-admin footer.site-footer { display: none !important; }' +
    'html.in-admin body { background: transparent !important; margin: 0 !important; padding-top: 0 !important; }';
  document.head.appendChild(css);
  /* Links in the page that leave it open in the full window, not inside the tab */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target || a.getAttribute('href').charAt(0) === '#' || /^(mailto|tel|javascript):/i.test(a.getAttribute('href'))) return;
    a.target = '_top';
  }, true);
})();
