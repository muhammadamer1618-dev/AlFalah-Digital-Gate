/* سلوك التحسين الموحد لبوابة الإدارة وصفحاتها الفرعية — مدارس الفلاح الأهلية */
(function () {
  function initAdminQuickBar() {
    const home = document.getElementById("ruiHome");
    if (!home || document.getElementById("ruiAdminQuickBar")) return;
    if (document.body.dataset.rasedWorkspace !== "admin") return;

    const candidates = [
      { key: "إدارة الطلاب", label: "👨‍🎓 الطلاب" },
      { key: "إدارة المعلمين", label: "👨‍🏫 المعلمون" },
      { key: "حسابات المشرفين", label: "🛡️ المشرفون" },
      { key: "رصد وتعديل الدرجات", label: "📝 تعديل الدرجات" },
      { key: "إدارة الاختبارات", label: "🧾 الاختبارات" },
      { key: "جداول الاختبارات", label: "🗓️ جداول الاختبارات" },
      { key: "سجل التدقيق", label: "🔍 سجل التدقيق" },
      { key: "مركز التحكم", label: "🎛️ مركز التحكم" }
    ];

    const bar = document.createElement("div");
    bar.id = "ruiAdminQuickBar";
    bar.className = "rui-quick-bar";
    bar.innerHTML = `<div class="rui-quick-label">⚡ وصول سريع للإدارة (ضغطة واحدة):</div><div class="rui-quick-pills">${
      candidates.map(c => `<button type="button" class="rui-quick-pill" data-ap-match="${c.key}">${c.label}</button>`).join("")
    }</div>`;

    bar.querySelectorAll("[data-ap-match]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-ap-match");
        const tools = Array.from(document.querySelectorAll("#adminCardDashboard .admin-dashboard-tool"));
        const target = tools.find(t => (t.textContent || "").includes(key));
        if (target) {
          target.click();
        } else if (key === "سجل التدقيق") {
          location.href = "audit-log.html";
        } else if (key === "مركز التحكم") {
          location.href = "control-center.html";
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

  window.exportCurrentAdminPagePdf = async function (btn) {
    const oldTxt = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "⏳ جاري التجهيز..."; }
    try {
      await ensurePdfLibs();
      if (document.fonts?.ready) await document.fonts.ready;
      const target = document.querySelector("main, .wrap, .container") || document.body;
      const hideEls = Array.from(document.querySelectorAll(".ap-float-bar, .no-print, #afUnifiedBar, .af-unified-bar, #afSchoolsUmbrellaFoot"));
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
      const rawTitle = (document.title || "تقرير-إداري").replace(/[\\/:*?"<>|]/g, "-").trim();
      pdf.save(`${rawTitle}.pdf`);
    } catch (e) {
      console.error("[AdminPolish PDF]", e);
      alert("تعذر إنشاء PDF الآن — استخدم زر الطباعة (أبيض وأسود).");
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
    }
  };

  function initSubPageFloatingBar() {
    if (document.body.dataset.rasedWorkspace === "admin") return;
    if (document.getElementById("apFloatBar")) return;
    const path = location.pathname.toLowerCase();
    const pages = [
      "control-center.html", "admin-final-attendance.html", "admin-general-blank-sheet.html",
      "admin-teacher-notes.html", "exams.html", "student-counselor.html",
      "activity-leader.html", "notifications-center.html", "archive.html"
    ];
    if (!pages.some(p => path.endsWith(p))) return;
    const bar = document.createElement("div");
    bar.id = "apFloatBar";
    bar.className = "ap-float-bar no-print";
    bar.innerHTML = `
      <button type="button" class="ap-float-btn ap-float-pdf" onclick="window.exportCurrentAdminPagePdf(this)">📄 حفظ PDF ملوّن</button>
      <button type="button" class="ap-float-btn ap-float-print" onclick="window.print()">🖨️ طباعة B&amp;W</button>
    `;
    document.body.appendChild(bar);
  }

  function boot() {
    initAdminQuickBar();
    initSubPageFloatingBar();
    if (document.body.dataset.rasedWorkspace === "admin" && !document.getElementById("ruiAdminQuickBar")) {
      let tries = 0;
      const t = setInterval(() => {
        tries++;
        initAdminQuickBar();
        if (document.getElementById("ruiAdminQuickBar") || tries > 25) clearInterval(t);
      }, 160);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
