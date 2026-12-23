/* ==========================================================================
   AlFalah Digital Gate — Unified Navigation & UX Controller (v1)
   Provides a consistent RTL top navigation bar across all subpages:
   - Right (RTL start): Smart Back / Return button
   - Center: School crest + portal section
   - Left  (RTL end):   Home & Logout (when a staff session is active)
   Skips workspace dashboards (body.rui-ready), login pages, and iframes.
   ========================================================================== */
(function () {
  "use strict";

  const ROOT = "/";
  const path = String(location.pathname || "/").toLowerCase();

  // Never inject inside embedded iframes
  try {
    if (window.self !== window.top) return;
  } catch (e) {
    return;
  }

  // Ensure Tajawal font is loaded on every page
  function ensureFont() {
    if (document.querySelector('link[href*="fonts.googleapis.com"][href*="Tajawal"]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;600;700;800;900&display=swap";
    document.head.appendChild(link);
  }

  // Determine active staff role from sessionStorage, localStorage, or gate session
  function readRole() {
    const read = (store, key) => {
      try {
        return String(store.getItem(key) || "").toLowerCase().trim();
      } catch (e) {
        return "";
      }
    };
    let role = read(sessionStorage, "currentUserRole") || read(localStorage, "currentUserRole");
    if (!role) {
      try {
        const gate = JSON.parse(localStorage.getItem("alfalah.gate.session.v1") || "null");
        if (gate && Number(gate.expiresAt) > Date.now()) {
          role = String(gate.rasedRole || "").toLowerCase().trim();
        }
      } catch (e) {}
    }
    return role;
  }

  function hasStaffSession() {
    const role = readRole();
    if (role && role !== "student" && role !== "parent") return true;
    try {
      const gate = JSON.parse(localStorage.getItem("alfalah.gate.session.v1") || "null");
      if (gate && Number(gate.expiresAt) > Date.now()) return true;
    } catch (e) {}
    try {
      if (sessionStorage.getItem("currentUser") || localStorage.getItem("currentUser")) return true;
    } catch (e) {}
    return false;
  }

  // Identify subportal context
  const inFollowUp = path.includes("/follow-up/");
  const inWeekly = path.includes("/weekly/");
  const inRased = path.includes("/rased/");
  const inSanad = path.includes("/rased/sanad/");
  const inTimetable = path.includes("/rased/smart-timetable/");

  // Pages where the unified top bar should NOT appear
  const isRootHome = path === "/" || path === "/index.html";
  const isLoginPage =
    /\/(?:admin-login|supervisor-login)\.html$/i.test(path) ||
    path === "/rased/index.html" ||
    path === "/follow-up/index.html" ||
    path === "/weekly/index.html";
  const isMainWorkspace =
    /\/rased\/(?:admin|teacher|supervisor-dashboard|executive-dashboard|student)\.html$/i.test(path);
  const isStandalonePrint = /\/(?:print-visit|grade-sheet-print|blank-grade-sheet|admin-general-blank-sheet)\.html$/i.test(path);

  function computeBackTarget() {
    const role = readRole();

    if (inSanad || inTimetable) {
      if (role === "teacher") return { href: "/rased/teacher.html", label: "بوابة المعلم" };
      if (role === "supervisor") return { href: "/rased/supervisor-dashboard.html", label: "بوابة المشرف" };
      return { href: "/rased/admin.html", label: "لوحة الإدارة" };
    }

    if (inFollowUp) {
      if (/\/(?:admin-dashboard|teachers|general-supervisor-reports)\.html$/i.test(path)) {
        return { href: role === "admin" ? "/rased/admin.html" : "/follow-up/index.html", label: role === "admin" ? "لوحة الإدارة" : "الإشراف التربوي" };
      }
      if (/\/(?:teacher-portal)\.html$/i.test(path)) {
        return { href: role === "teacher" ? "/rased/teacher.html" : "/follow-up/index.html", label: role === "teacher" ? "بوابة المعلم" : "الإشراف التربوي" };
      }
      if (/\/(?:supervisor-dashboard)\.html$/i.test(path)) {
        return { href: role === "supervisor" ? "/rased/supervisor-dashboard.html" : "/follow-up/index.html", label: role === "supervisor" ? "بوابة المشرف" : "الإشراف التربوي" };
      }
      if (role === "admin") return { href: "/follow-up/admin-dashboard.html", label: "لوحة الإشراف" };
      if (role === "supervisor") return { href: "/follow-up/supervisor-dashboard.html", label: "لوحة المشرف" };
      if (role === "teacher") return { href: "/follow-up/teacher-portal.html", label: "بوابة المعلم" };
      return { href: "/follow-up/index.html", label: "الإشراف التربوي" };
    }

    if (inWeekly) {
      if (/\/student\.html$/i.test(path)) return { href: "/weekly/index.html", label: "الخطة الأسبوعية" };
      if (role === "admin") return { href: "/rased/admin.html", label: "لوحة الإدارة" };
      if (role === "supervisor") return { href: "/rased/supervisor-dashboard.html", label: "بوابة المشرف" };
      if (role === "teacher") return { href: "/rased/teacher.html", label: "بوابة المعلم" };
      return { href: "/weekly/index.html", label: "الخطة الأسبوعية" };
    }

    if (inRased) {
      // Explicit sub-page back link (e.g., remedial-plans -> academic-development)
      const existingBack = document.querySelector(".page-back[href], a.rased-back[href]");
      if (existingBack) {
        const href = existingBack.getAttribute("href");
        const text = (existingBack.textContent || "").replace(/[↩←→]/g, "").trim();
        if (href && !/^javascript:/i.test(href)) {
          return { href, label: text || "رجوع" };
        }
      }
      if (role === "teacher") return { href: "/rased/teacher.html", label: "بوابة المعلم" };
      if (role === "supervisor") return { href: "/rased/supervisor-dashboard.html", label: "بوابة المشرف" };
      if (role === "admin" || role === "executive" || role === "executive_viewer") {
        return { href: "/rased/admin.html", label: "لوحة الإدارة" };
      }
      return { href: ROOT, label: "البوابة الرئيسية" };
    }

    return { href: ROOT, label: "البوابة الرئيسية" };
  }

  function sectionLabel() {
    if (inFollowUp) return "نظام الإشراف التربوي";
    if (inWeekly) return "نظام الخطة الأسبوعية";
    if (inSanad) return "نظام بديل لتأمين الحصص";
    if (inTimetable) return "الجدول الذكي";
    if (inRased) return "نظام راصد";
    return "بوابة الفلاح الرقمية";
  }

  const ICONS = {
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M10 20v-5h4v5"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>'
  };

  function performLogout() {
    if (typeof window.logout === "function") {
      try {
        window.logout();
        return;
      } catch (e) {}
    }
    if (window.RasedLogout && typeof window.RasedLogout.logout === "function") {
      window.RasedLogout.logout(window);
      return;
    }
    const keys = [
      "alfalah.gate.session.v1",
      "currentUser",
      "currentUserEmail",
      "currentUserName",
      "currentUserRole",
      "currentUserType",
      "currentUserPermissions",
      "currentTeacher",
      "currentSupervisor",
      "weeklyPlanUserName",
      "weeklyPlanUserRole",
      "weeklyPlanUserId"
    ];
    for (const store of [sessionStorage, localStorage]) {
      for (const k of keys) {
        try {
          store.removeItem(k);
        } catch (e) {}
      }
    }
    try {
      sessionStorage.setItem("rasedTabAuthReady", "1");
    } catch (e) {}
    location.replace("https://rasededu.online/?logout=1");
  }

  function init() {
    ensureFont();

    if (inFollowUp) document.body.classList.add("af-subportal-followup");
    if (inWeekly) document.body.classList.add("af-subportal-weekly");
    if (inRased) document.body.classList.add("af-subportal-rased");

    // Skip bar on workspace dashboards (they have their own sidebar/topbar), root home, login pages, or standalone print sheets
    if (
      isRootHome ||
      isLoginPage ||
      isMainWorkspace ||
      isStandalonePrint ||
      document.body.classList.contains("rui-ready") ||
      document.getElementById("alfalahUnifiedBar")
    ) {
      return;
    }

    // Mark pages missing rased-theme.css for soft surface polish
    if (!document.querySelector('link[href*="rased-theme.css"]')) {
      document.body.classList.add("af-needs-surface");
    }

    // Delay briefly if workspace JS is about to mount body.rui-ready
    if (document.querySelector('script[src*="rased-workspace.js"]')) {
      return;
    }

    const back = computeBackTarget();
    const showHome = back.href !== ROOT;
    const showLogout = hasStaffSession();

    const bar = document.createElement("nav");
    bar.id = "alfalahUnifiedBar";
    bar.className = "af-print-hide";
    bar.setAttribute("aria-label", "شريط التنقل الموحد");

    // Right group (RTL start): ALWAYS Back / Return
    const startGroup = document.createElement("div");
    startGroup.className = "af-bar-group af-bar-start";

    const cleanLabel = String(back.label || "رجوع").trim();
    const needsPrefix = !/^(?:العودة|عودة|رجوع|الرجوع)/.test(cleanLabel);
    const backLink = document.createElement("a");
    backLink.className = "af-bar-btn af-bar-btn-back";
    backLink.href = back.href;
    backLink.setAttribute("aria-label", needsPrefix ? "العودة إلى " + cleanLabel : cleanLabel);
    backLink.innerHTML = ICONS.back + (needsPrefix ? '<span class="af-label-long">العودة: </span>' : "") + "<span>" + cleanLabel.replace(/</g, "&lt;") + "</span>";
    startGroup.appendChild(backLink);

    // Center: School crest + portal section
    const center = document.createElement("a");
    center.className = "af-bar-center";
    center.href = ROOT;
    center.setAttribute("aria-label", "بوابة الفلاح الرقمية");
    center.innerHTML =
      '<img class="af-bar-logo" src="/favicon.png" alt="شعار مدارس الفلاح">' +
      '<div class="af-bar-brand"><strong>بوابة الفلاح الرقمية</strong><span>' + sectionLabel() + "</span></div>";

    // Left group (RTL end): Home + Logout
    const endGroup = document.createElement("div");
    endGroup.className = "af-bar-group af-bar-end";

    if (showHome) {
      const homeLink = document.createElement("a");
      homeLink.className = "af-bar-btn af-bar-btn-home";
      homeLink.href = ROOT;
      homeLink.setAttribute("aria-label", "الصفحة الرئيسية");
      homeLink.innerHTML = ICONS.home + "<span>الرئيسية</span>";
      endGroup.appendChild(homeLink);
    }

    if (showLogout) {
      const logoutBtn = document.createElement("button");
      logoutBtn.type = "button";
      logoutBtn.className = "af-bar-btn af-bar-btn-logout";
      logoutBtn.setAttribute("aria-label", "تسجيل الخروج");
      logoutBtn.innerHTML = ICONS.logout + '<span class="af-label-long">تسجيل الخروج</span>';
      logoutBtn.addEventListener("click", performLogout);
      endGroup.appendChild(logoutBtn);
    }

    bar.appendChild(startGroup);
    bar.appendChild(center);
    bar.appendChild(endGroup);

    document.body.prepend(bar);
    document.body.classList.add("af-has-unified-bar");

    if (!document.getElementById("afSchoolsUmbrellaFoot")) {
      const foot = document.createElement("div");
      foot.id = "afSchoolsUmbrellaFoot";
      foot.setAttribute("dir", "rtl");
      foot.style.cssText = "text-align:center;padding:12px 14px 18px;font:700 12px Tajawal,Tahoma,Arial,sans-serif;";
      foot.innerHTML =
        '<a href="https://schoolsedu.web.app" target="_blank" rel="noopener noreferrer" ' +
        'style="display:inline-flex;align-items:center;gap:5px;padding:4px 12px;border-radius:999px;' +
        'border:1px solid rgba(201,151,44,.5);background:rgba(255,255,255,.94);color:#004c3f;' +
        'text-decoration:none;box-shadow:0 2px 8px rgba(0,42,34,.08);">' +
        'إحدى بوابات منصة <strong dir="ltr" style="color:#006653">schools</strong> التعليمية</a>';
      const style = document.createElement("style");
      style.textContent = "@media print{#afSchoolsUmbrellaFoot{display:none!important}}";
      document.head.appendChild(style);
      document.body.appendChild(foot);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
