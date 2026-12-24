/* سلوك التحسين الموحد لبوابة المشرف وصفحاته الفرعية — مدارس الفلاح الأهلية */
(function () {
  function initSupervisorQuickBar() {
    const home = document.getElementById("ruiHome");
    if (!home || document.getElementById("ruiSupervisorQuickBar")) return;
    if (document.body.dataset.rasedWorkspace !== "supervisor") return;

    const candidates = [
      { key: "الزيارات الفنية", label: "📋 الزيارات الفنية" },
      { key: "متابعة أعمال الإشراف", label: "🎓 أعمال الإشراف" },
      { key: "متابعة الخطة الأسبوعية", label: "📅 الخطة الأسبوعية" },
      { key: "تحليل النتائج", label: "📊 تحليل النتائج" },
      { key: "مقارنة النتائج", label: "📈 مقارنة النتائج" },
      { key: "حالة الرصد", label: "📋 حالة الرصد" },
      { key: "أوائل الطلاب", label: "🏆 أوائل الطلاب" },
      { key: "متابعة الطلاب", label: "📌 متابعة الطلاب" },
      { key: "المعلمون", label: "👨‍🏫 المعلمون" }
    ];

    const tools = Array.from(document.querySelectorAll("#supervisorCardDashboard .supervisor-dashboard-tool"));
    const bar = document.createElement("div");
    bar.id = "ruiSupervisorQuickBar";
    bar.className = "rui-quick-bar";

    const pills = candidates
      .filter(c => {
        if (!tools.length) return true;
        const match = tools.find(t => (t.textContent || "").includes(c.key));
        return !match || getComputedStyle(match).display !== "none";
      })
      .slice(0, 8)
      .map(c => `<button type="button" class="rui-quick-pill" data-sp-match="${c.key}">${c.label}</button>`)
      .join("");

    if (!pills) return;
    bar.innerHTML = `<div class="rui-quick-label">⚡ وصول سريع للمشرف (ضغطة واحدة):</div><div class="rui-quick-pills">${pills}</div>`;

    bar.querySelectorAll("[data-sp-match]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-sp-match");
        const curTools = Array.from(document.querySelectorAll("#supervisorCardDashboard .supervisor-dashboard-tool"));
        const target = curTools.find(t => (t.textContent || "").includes(key));
        if (target && getComputedStyle(target).display !== "none") {
          target.click();
        } else {
          const search = document.getElementById("ruiSearch");
          if (search) { search.value = key; search.focus(); search.dispatchEvent(new Event("input", { bubbles: true })); }
        }
      });
    });

    const heading = home.querySelector(".rui-explore-heading");
    if (heading) home.insertBefore(bar, heading);
    else home.appendChild(bar);
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) return resolve();
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.head.appendChild(s);
    });
  }

  async function ensurePdfLibs() {
    if (typeof window.html2canvas !== "function") {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
    }
    if (!window.jspdf?.jsPDF) {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    }
  }

  window.exportCurrentSupervisorPagePdf = async function (btn) {
    const oldTxt = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "⏳ جاري التجهيز..."; }
    try {
      await ensurePdfLibs();
      if (document.fonts?.ready) await document.fonts.ready;
      const target = document.querySelector("main, .wrap, .container") || document.body;
      const hideEls = Array.from(document.querySelectorAll(".sp-float-bar, .no-print, #afUnifiedBar, .af-unified-bar, #afSchoolsUmbrellaFoot"));
      const prev = hideEls.map(e => e.style.display);
      hideEls.forEach(e => { e.style.display = "none"; });

      const canvas = await window.html2canvas(target, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        scrollX: 0,
        scrollY: 0
      });

      hideEls.forEach((e, i) => { e.style.display = prev[i]; });

      const { jsPDF } = window.jspdf;
      const isWide = canvas.width > canvas.height * 1.15;
      const pdf = new jsPDF({ orientation: isWide ? "landscape" : "portrait", unit: "mm", format: "a4" });
      const pw = isWide ? 297 : 210;
      const ph = isWide ? 210 : 297;
      const margin = 6;
      const uw = pw - margin * 2;
      const uh = ph - margin * 2;
      const totalH = (canvas.height * uw) / canvas.width;

      if (totalH <= uh) {
        pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", margin, margin, uw, totalH);
      } else {
        const pagePxH = Math.floor((uh * canvas.width) / uw);
        let yPx = 0, idx = 0;
        while (yPx < canvas.height) {
          const sliceH = Math.min(pagePxH, canvas.height - yPx);
          const sc = document.createElement("canvas");
          sc.width = canvas.width; sc.height = sliceH;
          sc.getContext("2d").drawImage(canvas, 0, yPx, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
          if (idx > 0) pdf.addPage();
          pdf.addImage(sc.toDataURL("image/jpeg", 0.92), "JPEG", margin, margin, uw, (sliceH * uw) / canvas.width);
          yPx += sliceH; idx++;
        }
      }
      const rawTitle = (document.title || "تقرير-إشرافي").replace(/[\\/:*?"<>|]/g, "-").trim();
      pdf.save(`${rawTitle}.pdf`);
    } catch (e) {
      console.error("[SupervisorPolish PDF]", e);
      alert("تعذر إنشاء PDF الآن — استخدم زر الطباعة (أبيض وأسود).");
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
    }
  };

  function initSubPageFloatingBar() {
    if (document.body.dataset.rasedWorkspace === "supervisor") return;
    if (document.getElementById("spFloatBar")) return;
    const path = location.pathname.toLowerCase();
    const pages = [
      "comparison.html", "teacher-performance.html", "monitoring.html",
      "data-quality.html", "exam-monitoring.html", "supervisor-guidance.html",
      "supervisor-activities.html", "remedial-plans.html", "support-students.html",
      "academic-development.html", "top10.html"
    ];
    if (!pages.some(p => path.endsWith(p))) return;
    const bar = document.createElement("div");
    bar.id = "spFloatBar";
    bar.className = "sp-float-bar no-print";
    bar.innerHTML = `
      <button type="button" class="sp-float-btn sp-float-pdf" onclick="window.exportCurrentSupervisorPagePdf(this)">📄 حفظ PDF ملوّن</button>
      <button type="button" class="sp-float-btn sp-float-print" onclick="window.print()">🖨️ طباعة B&amp;W</button>
    `;
    document.body.appendChild(bar);
  }

  function boot() {
  if (!window.__RASED_MAINT_LOADED && !document.querySelector('script[src*="rased-maintenance.js"]')) {
    const ms = document.createElement("script");
    ms.src = "rased-maintenance.js?v=20261224-v2";
    ms.defer = true;
    document.head.appendChild(ms);
  }

    initSupervisorQuickBar();
    initSubPageFloatingBar();
    if (document.body.dataset.rasedWorkspace === "supervisor" && !document.getElementById("ruiSupervisorQuickBar")) {
      let tries = 0;
      const t = setInterval(() => {
        tries++;
        initSupervisorQuickBar();
        if (document.getElementById("ruiSupervisorQuickBar") || tries > 25) clearInterval(t);
      }, 160);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
