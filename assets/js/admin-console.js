/* ============================================================
   Master Admin Console Controller
   - One auth/admin check for the whole consolidated page
   - Lazy-initializes each tab's module on first activation
   ============================================================ */

window.DLAAdminConsole = (function () {
  let currentMember = null;
  let currentAccess = null;

  /* Which tabs each level sees. Area tabs: the area key; "super": Super Admin only; others: full admins. */
  const TAB_AREA = {
    "panel-events": "events", "panel-event-roster": "events",
    "panel-announcements": "announcements", "panel-social": "social",
    "panel-site-content": "site_content",
    "panel-admin-levels": "super", "panel-access": "super",
    "panel-certifications": "membership"
  };
  function applyAccess(access) {
    const seeAll = ["super", "executive", "legacy"].indexOf(access.level) !== -1;
    let first = null;
    document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
      const key = btn.dataset.area || TAB_AREA[btn.dataset.panel];
      let show;
      if (key === "super") show = !!access.is_super || (btn.dataset.panel === "panel-access" && access.level === "legacy");
      else if (key) show = seeAll || !!(access.areas && access.areas[key]);
      else show = seeAll;
      btn.style.display = show ? "" : "none";
      if (show && !first && btn.dataset.panel) first = btn;
    });
    if (access.view_only) {
      const note = document.createElement("p");
      note.className = "admin-viewonly-note";
      note.style.cssText = "background:#fbf3df;border:1px solid #ead7a9;color:#6b5320;padding:.7rem 1rem;margin:0 0 1rem;font-size:.9rem";
      note.innerHTML = "You have <strong>view-only</strong> admin access. You can look at everything here, but changes won't save.";
      const tabs = document.querySelector(".admin-tabs");
      if (tabs) tabs.parentNode.insertBefore(note, tabs);
    }
    return first;
  }
  const initialized = {};

  async function boot() {
    const { data: { session } } = await dlaSupabase.auth.getSession();
    if (!session) {
      window.location.href = "login.html";
      return;
    }

    const { data: member, error } = await dlaSupabase
      .from("members")
      .select("*")
      .eq("id", session.user.id)
      .single();

    /* Admin levels: Super / Executive / Role-based / existing admins */
    let access = null;
    try { const r = await dlaSupabase.rpc("my_admin_access"); access = r.error ? null : r.data; } catch (e) { access = null; }
    if (!access && member && member.is_admin) access = { level: "legacy", full: true, can_delete: true, areas: {} };
    /* Membership office (e.g. membership@dlakappa.org) without an admin level: Certification Center only */
    if (!access) {
      try { const m = await dlaSupabase.rpc("is_membership_admin"); if (!m.error && m.data === true) access = { level: "role", full: false, can_delete: false, view_only: false, areas: { membership: "edit" } }; } catch (e) {}
    }
    currentAccess = access;

    if (error || !member || !access) {
      document.getElementById("admin-guard").classList.add("show");
      document.getElementById("admin-content").style.display = "none";
      return;
    }

    currentMember = member;
    document.getElementById("admin-content").style.display = "block";
    document.getElementById("admin-name").textContent =
      member.first_name ? `${member.first_name} ${member.last_name || ""}`.trim() : member.email;

    initTabs();
    const first = applyAccess(access);
    if (first) first.click();
  }

  function initTabs() {
    const buttons = document.querySelectorAll(".admin-tab-btn[data-panel]");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        buttons.forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".admin-panel").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        activateTab(btn.dataset.panel);
      });
    });
  }

  function activateTab(panelId) {
    const panel = document.getElementById(panelId);
    if (panel) panel.classList.add("active");
    if (initialized[panelId]) return;
    initialized[panelId] = true;

    /* Tabs that show an existing admin page: load it the first time, then keep its height matched */
    const frame = panel && panel.querySelector("iframe.admin-frame");
    if (frame) {
      frame.addEventListener("load", function () {
        try {
          const doc = frame.contentDocument;
          const fit = function () { frame.style.height = Math.max(600, doc.documentElement.scrollHeight) + "px"; };
          fit();
          if (window.ResizeObserver) new ResizeObserver(fit).observe(doc.body);
        } catch (e) { frame.style.height = "1400px"; }
      });
      frame.src = frame.dataset.src;
      return;
    }

    switch (panelId) {
      case "panel-events":
        window.Events && window.Events.init();
        break;
      case "panel-members":
        window.MembersAdmin && window.MembersAdmin.init();
        break;
      case "panel-access":
        window.PortalAccess && window.PortalAccess.init();
        break;
      case "panel-training":
        window.Training && window.Training.init();
        break;
      case "panel-training-report":
        window.TrainingReport && window.TrainingReport.init();
        break;
      case "panel-budget":
        window.Budget && window.Budget.init();
        break;
      case "panel-blog":
        window.Blog && window.Blog.init();
        break;
      case "panel-community-service":
        window.CommunityService && window.CommunityService.init();
        break;
      case "panel-site-content":
        window.SiteContent && window.SiteContent.init(currentAccess);
        break;
      case "panel-admin-levels":
        window.AdminLevels && window.AdminLevels.init();
        break;
    }
  }

  function getMember() { return currentMember; }
  function getAccess() { return currentAccess; }

  return { boot, getMember, getAccess };
})();

DLAAdminConsole.boot();
