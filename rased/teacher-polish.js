/* سلوك التحسين الموحد لصفحة المعلم وصفحاته الفرعية — مدارس الفلاح الأهلية */
(function () {
  function initRuiTeacherQuickBar() {
    const home = document.getElementById("ruiHome");
    if (!home || document.getElementById("ruiTeacherQuickBar")) return;
    if (document.body.dataset.rasedWorkspace !== "teacher") return;

    const bar = document.createElement("div");
    bar.id = "ruiTeacherQuickBar";
    bar.className = "rui-quick-bar";
    bar.innerHTML = `
      <div class="rui-quick-label">⚡ وصول سريع (ضغطة واحدة):</div>
      <div class="rui-quick-pills">
        <button type="button" class="rui-quick-pill" data-tp-match="رصد الدرجات">📝 رصد الدرجات</button>
        <button type="button" class="rui-quick-pill" data-tp-match="الخطة الأسبوعية">📅 الخطة الأسبوعية</button>
        <button type="button" class="rui-quick-pill" data-tp-match="زياراتي الفنية">📋 زياراتي الفنية</button>
        <button type="button" class="rui-quick-pill" data-tp-match="تحليل نتائج">📊 تحليل النتائج</button>
        <button type="button" class="rui-quick-pill" data-tp-match="متابعة الطالب">📌 متابعة الطالب</button>
        <button type="button" class="rui-quick-pill" data-tp-match="إصدار كشف درجات فارغ">🗒️ كشف فارغ</button>
        <button type="button" class="rui-quick-pill" data-tp-match="حصر مستحقي إعادة">🔁 إعادة الاختبار</button>
        <button type="button" class="rui-quick-pill" data-tp-match="الأنشطة والتقارير">🎯 الأنشطة والتقارير</button>
      </div>
    `;

    bar.querySelectorAll("[data-tp-match]").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-tp-match");
        const tools = Array.from(document.querySelectorAll("#teacherDashboard .dashboard-tool"));
        const target = tools.find(t => (t.textContent || "").includes(key));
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

  function initTeacherDashboardEnhancements() {
    initRuiTeacherQuickBar();
    const dash = document.getElementById("teacherDashboard");
    if (!dash || document.getElementById("teacherSearchBar")) return;

    const bar = document.createElement("div");
    bar.id = "teacherSearchBar";
    bar.className = "teacher-search-bar";
    bar.innerHTML = `
      <input id="teacherToolSearch" type="search" placeholder="🔎 ابحث بسرعة عن أي أداة (رصد، خطة، زيارات، إعادة، أوراق عمل...)" autocomplete="off">
      <div class="teacher-quick-pills" aria-label="وصول سريع">
        <button type="button" class="teacher-quick-pill" onclick="typeof showTeacherFeature==='function'&&showTeacherFeature('grading',document.querySelector('[data-feature=grading]'))">📝 رصد الدرجات</button>
        <button type="button" class="teacher-quick-pill" onclick="typeof openUnifiedWorkspace==='function'?openUnifiedWorkspace('weekly'):location.href='../weekly/teacher.html'">📅 الخطة الأسبوعية</button>
        <button type="button" class="teacher-quick-pill" onclick="typeof openUnifiedWorkspace==='function'?openUnifiedWorkspace('visits'):location.href='../follow-up/teacher-visits.html'">📋 زياراتي الفنية</button>
        <button type="button" class="teacher-quick-pill" onclick="typeof openAnalysis==='function'?openAnalysis():location.href='analysis.html'">📊 تحليل النتائج</button>
        <button type="button" class="teacher-quick-pill" onclick="location.href='student-followup.html'">📌 متابعة الطلاب</button>
      </div>
    `;

    const firstTitle = dash.querySelector(".dashboard-section-title");
    if (firstTitle) dash.insertBefore(bar, firstTitle);
    else dash.prepend(bar);

    const empty = document.createElement("div");
    empty.id = "teacherSearchEmpty";
    empty.className = "teacher-dashboard-empty";
    empty.textContent = "لا توجد أداة مطابقة للبحث — جرّب كلمة أخرى.";
    dash.appendChild(empty);

    const input = document.getElementById("teacherToolSearch");
    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase()
        .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
      const tools = Array.from(dash.querySelectorAll(".dashboard-tool"));
      let visibleCount = 0;
      tools.forEach(btn => {
        if (btn.dataset.feature === "followupRegister") return;
        const txt = (btn.textContent || "").toLowerCase()
          .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");
        const match = !q || txt.includes(q);
        btn.classList.toggle("tp-hidden", !match);
        if (match) visibleCount++;
      });
      empty.classList.toggle("show", !!q && visibleCount === 0);
    });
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

  window.exportCurrentTeacherPagePdf = async function (btn) {
    const oldTxt = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "⏳ جاري التجهيز..."; }
    try {
      await ensurePdfLibs();
      if (document.fonts?.ready) await document.fonts.ready;
      const target = document.querySelector(".print-area, #reportArea, #printArea, .sheet, .report-card, main, .container, .card") || document.body;
      const hideEls = Array.from(document.querySelectorAll(".tp-float-bar, .no-print, #afUnifiedBar, .af-unified-bar, #afSchoolsUmbrellaFoot"));
      const prevDisplays = hideEls.map(el => el.style.display);
      hideEls.forEach(el => { el.style.display = "none"; });

      const canvas = await window.html2canvas(target, {
        scale: 2,
        backgroundColor: "#ffffff",
        useCORS: true,
        scrollX: 0,
        scrollY: 0
      });

      hideEls.forEach((el, i) => { el.style.display = prevDisplays[i]; });

      const { jsPDF } = window.jspdf;
      const isWide = canvas.width > canvas.height * 1.15;
      const pdf = new jsPDF({ orientation: isWide ? "landscape" : "portrait", unit: "mm", format: "a4" });
      const pw = isWide ? 297 : 210;
      const ph = isWide ? 210 : 297;
      const margin = 6;
      const usableW = pw - margin * 2;
      const usableH = ph - margin * 2;
      const imgData = canvas.toDataURL("image/jpeg", 0.92);
      const totalH = (canvas.height * usableW) / canvas.width;

      if (totalH <= usableH) {
        pdf.addImage(imgData, "JPEG", margin, margin, usableW, totalH);
      } else {
        // Multi-page crisp split
        const pagePxH = Math.floor((usableH * canvas.width) / usableW);
        let yPx = 0;
        let pageIdx = 0;
        while (yPx < canvas.height) {
          const sliceH = Math.min(pagePxH, canvas.height - yPx);
          const sc = document.createElement("canvas");
          sc.width = canvas.width;
          sc.height = sliceH;
          sc.getContext("2d").drawImage(canvas, 0, yPx, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
          const sliceUrl = sc.toDataURL("image/jpeg", 0.92);
          const drawH = (sliceH * usableW) / canvas.width;
          if (pageIdx > 0) pdf.addPage();
          pdf.addImage(sliceUrl, "JPEG", margin, margin, usableW, drawH);
          yPx += sliceH;
          pageIdx++;
        }
      }

      const rawTitle = (document.title || "تقرير-راصد").replace(/[\\/:*?"<>|]/g, "-").trim();
      pdf.save(`${rawTitle}.pdf`);
    } catch (e) {
      console.error("[TeacherPolish PDF]", e);
      alert("تعذر إنشاء PDF الآن — يمكنك استخدام زر الطباعة (أبيض وأسود).");
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
    }
  };

  function initSubPageFloatingExport() {
    if (document.getElementById("teacherDashboard")) return;
    if (document.getElementById("tpFloatBar")) return;
    const path = location.pathname.toLowerCase();
    const printablePages = [
      "blank-grade-sheet.html",
      "students-without-marks.html",
      "retest-notices.html",
      "grade-improvement.html",
      "student-followup.html",
      "teacher-training.html",
      "activities-teacher.html",
      "question-banks.html"
    ];
    if (!printablePages.some(p => path.endsWith(p))) return;

    const bar = document.createElement("div");
    bar.id = "tpFloatBar";
    bar.className = "tp-float-bar no-print";
    bar.innerHTML = `
      <button type="button" class="tp-float-btn tp-float-pdf" onclick="window.exportCurrentTeacherPagePdf(this)">📄 حفظ PDF ملوّن</button>
      <button type="button" class="tp-float-btn tp-float-print" onclick="window.print()">🖨️ طباعة B&amp;W</button>
    `;
    document.body.appendChild(bar);
  }

  function boot() {
    initTeacherDashboardEnhancements();
    initSubPageFloatingExport();
    // Ensure .rui-ready bar mounts cleanly even if rased-workspace initializes after us
    if (document.body.dataset.rasedWorkspace === "teacher" && !document.getElementById("ruiTeacherQuickBar")) {
      let tries = 0;
      const t = setInterval(() => {
        tries++;
        initRuiTeacherQuickBar();
        if (document.getElementById("ruiTeacherQuickBar") || tries > 25) clearInterval(t);
      }, 150);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
