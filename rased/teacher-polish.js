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

  /* ==================== ALFALAH EXECUTIVE PRINT & COLOR PDF ENGINE ==================== */
  function afEsc(v) {
    return String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  window.afPrintEscape = afEsc;

  function resolveLogoUrl(custom) {
    try { return new URL(custom || "logo.jpeg", location.href).href; }
    catch (_) { return custom || "logo.jpeg"; }
  }

  function formatTodayAr() {
    try {
      const d = new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${y}/${m}/${day}`;
    } catch (_) { return ""; }
  }

  function buildOfficialCss(orientation, colorMode) {
    const isLand = orientation === "landscape";
    const W = isLand ? "297mm" : "210mm";
    const H = isLand ? "210mm" : "297mm";
    const accent = colorMode ? "#004c3f" : "#000000";
    const accentSoft = colorMode ? "#edf6f2" : "#efefef";
    const gold = colorMode ? "#c9972c" : "#000000";
    const thBg = colorMode ? "#004c3f" : "#eaeaea";
    const thFg = colorMode ? "#ffffff" : "#000000";
    const zebra = colorMode ? "#f5faf8" : "#f7f7f7";
    const muted = colorMode ? "#35534b" : "#222222";
    const borderCol = colorMode ? "#9abbb0" : "#111111";
    const outerBorder = colorMode ? "#004c3f" : "#000000";
    const statBg = colorMode ? "#fbf6e6" : "#f5f5f5";
    return `
      @import url("https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap");
      @page { size: A4 ${orientation}; margin: 0; }
      * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      html, body {
        margin: 0; padding: 0; background: #fff; color: #000;
        font-family: "Cairo", "Tajawal", Tahoma, Arial, sans-serif;
        direction: rtl;
      }
      .af-sheet {
        width: ${W};
        height: ${isLand ? "209mm" : "296mm"};
        padding: ${isLand ? "7.5mm 9mm 6.5mm" : "8.5mm 10mm 7.5mm"};
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        background: #fff;
        position: relative;
        overflow: hidden;
        page-break-after: always;
        break-after: page;
      }
      .af-sheet:last-child { page-break-after: auto; break-after: auto; }
      .af-sheet-inner { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; }
      .af-hdr {
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: center;
        gap: 10px;
        border-bottom: 2.5px solid ${accent};
        padding-bottom: 6px;
        margin-bottom: 9px;
        position: relative;
        flex-shrink: 0;
      }
      .af-hdr::after {
        content: "";
        position: absolute;
        left: 0; right: 0; bottom: -5px;
        height: 1px;
        background: ${gold};
      }
      .af-hdr-side {
        font-size: ${isLand ? "8.5pt" : "9pt"};
        line-height: 1.48;
        font-weight: 700;
        color: ${muted};
      }
      .af-hdr-right { text-align: right; }
      .af-hdr-left { text-align: left; }
      .af-hdr-center {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 0 10px;
      }
      .af-logo-ring {
        width: ${isLand ? "46px" : "56px"};
        height: ${isLand ? "46px" : "56px"};
        border-radius: 50%;
        padding: 3px;
        background: #fff;
        border: 2px solid ${gold};
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 3px;
      }
      .af-logo-ring img {
        width: 100%; height: 100%;
        object-fit: contain;
        border-radius: 50%;
        ${colorMode ? "" : "filter: grayscale(100%) contrast(1.2);"}
      }
      .af-school {
        font-size: ${isLand ? "12.5pt" : "14pt"};
        font-weight: 900;
        color: ${accent};
        line-height: 1.15;
      }
      .af-title-badge {
        margin-top: 3px;
        padding: 2px 14px;
        border-radius: 999px;
        background: ${accentSoft};
        border: 1px solid ${gold};
        font-size: ${isLand ? "9.5pt" : "10.5pt"};
        font-weight: 800;
        color: ${accent};
      }
      .af-meta-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        border: 1.5px solid ${outerBorder};
        border-radius: 6px;
        overflow: hidden;
        margin-top: 4px;
        margin-bottom: 6px;
        background: #fff;
        flex-shrink: 0;
      }
      .af-meta-cell {
        padding: ${isLand ? "4px 7px" : "4.5px 8px"};
        border-left: 1px solid ${borderCol};
        border-bottom: 1px solid ${borderCol};
        font-size: ${isLand ? "8.2pt" : "8.8pt"};
        line-height: 1.3;
      }
      .af-meta-cell:nth-child(4n) { border-left: 0; }
      .af-meta-cell.row2 { border-bottom: 0; }
      .af-meta-k {
        display: block;
        font-size: ${isLand ? "7pt" : "7.2pt"};
        font-weight: 700;
        color: ${muted};
      }
      .af-meta-v {
        display: block;
        font-weight: 900;
        color: #000;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .af-stats {
        display: grid;
        grid-template-columns: repeat(7, minmax(0, 1fr));
        gap: 5px;
        margin-bottom: 6px;
        flex-shrink: 0;
      }
      .af-stat {
        border: 1px solid ${borderCol};
        border-radius: 5px;
        background: ${statBg};
        padding: 3px 4px;
        text-align: center;
      }
      .af-stat b {
        display: block;
        font-size: 10.5pt;
        font-weight: 900;
        color: ${accent};
        line-height: 1.15;
      }
      .af-stat span {
        display: block;
        font-size: 7pt;
        font-weight: 700;
        color: ${muted};
      }
      .af-table {
        width: 100%;
        border-collapse: collapse;
        table-layout: fixed;
        border: 1.5px solid ${outerBorder};
        flex-shrink: 0;
      }
      .af-table thead { display: table-header-group; }
      .af-table th, .af-table td {
        border: 1px solid ${borderCol};
        padding: 3.5px 6px;
        text-align: center;
        vertical-align: middle;
        word-break: break-word;
      }
      .af-table th {
        background: ${thBg};
        color: ${thFg};
        font-weight: 800;
        font-size: ${isLand ? "8.5pt" : "9.2pt"};
        padding: ${isLand ? "5px 5px" : "5.5px 6px"};
      }
      .af-table tbody tr:nth-child(even) td { background: ${zebra}; }
      .af-table td.af-name { text-align: right; font-weight: 700; padding-right: 8px; }
      .af-table td.af-num { font-variant-numeric: tabular-nums; font-weight: 800; }
      .af-table td.af-msg { text-align: right; white-space: pre-wrap; font-size: 7.6pt; line-height: 1.35; }
      .af-absent {
        display: inline-block;
        padding: 1px 7px;
        border-radius: 99px;
        border: 1px solid ${colorMode ? "#b42318" : "#000"};
        background: ${colorMode ? "#fef3f2" : "#efefef"};
        color: ${colorMode ? "#b42318" : "#000"};
        font-weight: 800;
        font-size: 8.2pt;
      }
      .af-present { font-weight: 700; color: ${colorMode ? "#067647" : "#000"}; }
      .af-missing { color: ${colorMode ? "#b54708" : "#333"}; font-size: 8.2pt; font-weight: 700; }
      .af-foot-wrap {
        margin-top: 6px;
        flex-shrink: 0;
      }
      .af-sigs {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 14px;
        border-top: 1.5px solid ${outerBorder};
        padding-top: 7px;
        margin-bottom: 5px;
      }
      .af-sig-box {
        text-align: center;
        font-size: 9pt;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        min-height: 48px;
      }
      .af-sig-role { font-weight: 900; color: ${accent}; margin-bottom: 2px; }
      .af-sig-name { font-weight: 700; color: #000; min-height: 16px; font-size: 8.5pt; }
      .af-sig-line {
        margin: 10px auto 0;
        width: 72%;
        border-bottom: 1px dotted #444;
      }
      .af-credit {
        display: flex;
        justify-content: space-between;
        align-items: center;
        border-top: 1px solid ${borderCol};
        padding-top: 4px;
        font-size: 7.5pt;
        font-weight: 700;
        color: ${muted};
      }
      .af-page-num { font-weight: 800; color: ${accent}; }
      @media screen {
        body { background: #e8eeec; padding: 12px 0; }
        .af-sheet { margin: 0 auto 14px; box-shadow: 0 6px 24px rgba(0,0,0,.15); }
      }
      @media print {
        body { background: #fff; padding: 0; }
        .af-sheet { margin: 0; box-shadow: none; }
      }
    `;
  }

  window.buildAlFalahPrintHeaderHtml = function ({ title, logoUrl, termLine, dateStr }) {
    const logo = resolveLogoUrl(logoUrl);
    return `
      <header class="af-hdr">
        <div class="af-hdr-side af-hdr-right">
          <div>المملكة العربية السعودية</div>
          <div>وزارة التعليم</div>
          <div>الإدارة العامة للتعليم بالمنطقة الشرقية</div>
        </div>
        <div class="af-hdr-center">
          <div class="af-logo-ring"><img src="${afEsc(logo)}" alt="شعار مدارس الفلاح الأهلية"></div>
          <div class="af-school">مدارس الفلاح الأهلية</div>
          <div class="af-title-badge">${afEsc(title || "تقرير رسمي")}</div>
        </div>
        <div class="af-hdr-side af-hdr-left">
          <div>${afEsc(termLine || "العام الدراسي: 1448هـ")}</div>
          <div>نظام راصد الإلكتروني</div>
          <div>تاريخ الطباعة: ${afEsc(dateStr || formatTodayAr())}</div>
        </div>
      </header>
    `;
  };

  window.buildAlFalahSignatureFooterHtml = function ({ teacherName, pageIndex, pageCount, includeSigs = true }) {
    const pageInfo = pageCount > 1 ? `صفحة ${pageIndex} من ${pageCount}` : "صفحة 1 من 1";
    const sigsHtml = includeSigs ? `
      <div class="af-sigs">
        <div class="af-sig-box">
          <div class="af-sig-role">معلم المادة</div>
          <div class="af-sig-name">${afEsc(teacherName || "")}</div>
          <div class="af-sig-line"></div>
        </div>
        <div class="af-sig-box">
          <div class="af-sig-role">وكيل الشؤون التعليمية / المشرف</div>
          <div class="af-sig-name">&nbsp;</div>
          <div class="af-sig-line"></div>
        </div>
        <div class="af-sig-box">
          <div class="af-sig-role">مدير المدرسة</div>
          <div class="af-sig-name">&nbsp;</div>
          <div class="af-sig-line"></div>
        </div>
      </div>
    ` : "";
    return `
      <footer class="af-foot-wrap">
        ${sigsHtml}
        <div class="af-credit">
          <span>مدارس الفلاح الأهلية — نظام راصد</span>
          <span class="af-page-num">${afEsc(pageInfo)}</span>
          <span>تصميم محمد عامر أحمد</span>
        </div>
      </footer>
    `;
  };

  window.buildGradeSheetHtml = function (payload, colorMode = false) {
    const {
      teacherName = "-", subjectName = "-", className = "-",
      testName = "-", testDate = "-", fullMark = "-",
      rows = [], stats = {}, logoUrl = "logo.jpeg"
    } = payload || {};
    const rowsPerPage = rows.length <= 30 ? Math.max(rows.length, 1) : 28;
    const chunks = [];
    for (let i = 0; i < rows.length; i += rowsPerPage) chunks.push(rows.slice(i, i + rowsPerPage));
    if (!chunks.length) chunks.push([]);
    const pageCount = chunks.length;
    const maxNum = Number(fullMark);

    const pagesHtml = chunks.map((batch, idx) => {
      const startIndex = idx * rowsPerPage;
      const isLast = idx === pageCount - 1;
      const rowH = batch.length <= 16 ? "8.6mm" : batch.length <= 22 ? "7.3mm" : batch.length <= 26 ? "6.6mm" : "5.9mm";
      const fontSize = batch.length <= 20 ? "9.6pt" : batch.length <= 26 ? "9pt" : "8.4pt";
      const tbody = batch.map((r, j) => {
        const pct = (r.mark !== null && r.mark !== undefined && Number.isFinite(maxNum) && maxNum > 0)
          ? `${Math.round((Number(r.mark) / maxNum) * 100)}%`
          : "—";
        const attHtml = r.absent
          ? `<span class="af-absent">غائب</span>`
          : r.mark !== null && r.mark !== undefined
            ? `<span class="af-present">حاضر</span>`
            : `<span class="af-missing">—</span>`;
        const markHtml = r.absent
          ? "—"
          : (r.mark !== null && r.mark !== undefined ? afEsc(r.mark) : `<span class="af-missing">لم يُرصد</span>`);
        return `<tr style="height:${rowH};font-size:${fontSize}">
          <td class="af-num">${startIndex + j + 1}</td>
          <td class="af-num" style="font-size:8.6pt;direction:ltr">${afEsc(r.code || "")}</td>
          <td class="af-name">${afEsc(r.name || "")}</td>
          <td>${attHtml}</td>
          <td class="af-num" style="font-size:${batch.length <= 22 ? "10.5pt" : "9.5pt"}">${markHtml}</td>
          <td class="af-num">${afEsc(pct)}</td>
          <td>&nbsp;</td>
        </tr>`;
      }).join("");

      return `<section class="af-sheet">
        <div class="af-sheet-inner">
          ${window.buildAlFalahPrintHeaderHtml({ title: "كشف رصد درجات الطلاب", logoUrl })}
          <div class="af-meta-grid">
            <div class="af-meta-cell"><span class="af-meta-k">المادة الدراسية</span><span class="af-meta-v">${afEsc(subjectName)}</span></div>
            <div class="af-meta-cell"><span class="af-meta-k">الصف / الشعبة</span><span class="af-meta-v">${afEsc(className)}</span></div>
            <div class="af-meta-cell"><span class="af-meta-k">الاختبار</span><span class="af-meta-v">${afEsc(testName)}</span></div>
            <div class="af-meta-cell"><span class="af-meta-k">الدرجة النهائية</span><span class="af-meta-v">${afEsc(fullMark)}</span></div>
            <div class="af-meta-cell row2"><span class="af-meta-k">معلم المادة</span><span class="af-meta-v">${afEsc(teacherName)}</span></div>
            <div class="af-meta-cell row2"><span class="af-meta-k">تاريخ الاختبار</span><span class="af-meta-v">${afEsc(testDate || "-")}</span></div>
            <div class="af-meta-cell row2"><span class="af-meta-k">عدد الطلاب</span><span class="af-meta-v">${rows.length} طالب</span></div>
            <div class="af-meta-cell row2"><span class="af-meta-k">نسبة الإنجاز</span><span class="af-meta-v">${afEsc(stats.completion || "—")}</span></div>
          </div>
          ${idx === 0 ? `<div class="af-stats">
            <div class="af-stat"><b>${afEsc(stats.total ?? rows.length)}</b><span>الإجمالي</span></div>
            <div class="af-stat"><b>${afEsc(stats.present ?? 0)}</b><span>حاضر</span></div>
            <div class="af-stat"><b>${afEsc(stats.absent ?? 0)}</b><span>غائب</span></div>
            <div class="af-stat"><b>${afEsc(stats.entered ?? 0)}</b><span>مرصود</span></div>
            <div class="af-stat"><b>${afEsc(stats.average ?? "—")}</b><span>المتوسط</span></div>
            <div class="af-stat"><b>${afEsc(stats.highest ?? "—")}</b><span>أعلى درجة</span></div>
            <div class="af-stat"><b>${afEsc(stats.lowest ?? "—")}</b><span>أقل درجة</span></div>
          </div>` : ""}
          <table class="af-table">
            <thead>
              <tr>
                <th style="width:5%">م</th>
                <th style="width:16%">رقم الطالب</th>
                <th style="width:37%">اسم الطالب</th>
                <th style="width:10%">الحضور</th>
                <th style="width:11%">الدرجة</th>
                <th style="width:9%">النسبة</th>
                <th style="width:12%">ملاحظات</th>
              </tr>
            </thead>
            <tbody>${tbody}</tbody>
          </table>
        </div>
        ${window.buildAlFalahSignatureFooterHtml({ teacherName, pageIndex: idx + 1, pageCount, includeSigs: isLast })}
      </section>`;
    }).join("");

    return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>كشف درجات - ${afEsc(subjectName)} - ${afEsc(className)}</title><style>${buildOfficialCss("portrait", colorMode)}</style></head><body>${pagesHtml}</body></html>`;
  };

  window.buildMessageLogHtml = function (payload, colorMode = false) {
    const { teacherName = "-", rows = [], logoUrl = "logo.jpeg" } = payload || {};
    const rowsPerPage = 16;
    const chunks = [];
    for (let i = 0; i < rows.length; i += rowsPerPage) chunks.push(rows.slice(i, i + rowsPerPage));
    if (!chunks.length) chunks.push([]);
    const pageCount = chunks.length;

    const pagesHtml = chunks.map((batch, idx) => {
      const startIndex = idx * rowsPerPage;
      const isLast = idx === pageCount - 1;
      const tbody = batch.map((r, j) => `<tr style="font-size:8pt">
        <td class="af-num">${startIndex + j + 1}</td>
        <td style="font-size:7.6pt">${afEsc(r.date || "-")}</td>
        <td class="af-name" style="font-size:8pt">${afEsc(r.studentName || "-")}</td>
        <td>${afEsc(r.classLabel || "-")}</td>
        <td>${afEsc(r.subjectName || "-")}</td>
        <td>${afEsc(r.typeLabel || "-")}</td>
        <td style="direction:ltr;font-size:7.8pt">${afEsc(r.phone || "-")}</td>
        <td class="af-msg">${afEsc(r.message || "-")}</td>
      </tr>`).join("");

      return `<section class="af-sheet">
        <div class="af-sheet-inner">
          ${window.buildAlFalahPrintHeaderHtml({ title: "سجل رسائل أولياء الأمور", logoUrl })}
          <div class="af-meta-grid" style="grid-template-columns:repeat(3,1fr)">
            <div class="af-meta-cell row2"><span class="af-meta-k">معلم المادة</span><span class="af-meta-v">${afEsc(teacherName)}</span></div>
            <div class="af-meta-cell row2"><span class="af-meta-k">إجمالي الرسائل الموثقة</span><span class="af-meta-v">${rows.length} رسالة</span></div>
            <div class="af-meta-cell row2"><span class="af-meta-k">المصدر</span><span class="af-meta-v">نظام راصد — سجل التواصل</span></div>
          </div>
          <table class="af-table">
            <thead>
              <tr>
                <th style="width:3.5%">م</th>
                <th style="width:11.5%">التاريخ والوقت</th>
                <th style="width:14%">الطالب</th>
                <th style="width:8%">الفصل</th>
                <th style="width:9%">المادة</th>
                <th style="width:11%">الاختبار / النوع</th>
                <th style="width:10%">الجوال</th>
                <th style="width:33%">نص الرسالة</th>
              </tr>
            </thead>
            <tbody>${tbody}</tbody>
          </table>
        </div>
        ${window.buildAlFalahSignatureFooterHtml({ teacherName, pageIndex: idx + 1, pageCount, includeSigs: isLast })}
      </section>`;
    }).join("");

    return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><title>سجل رسائل المعلم - ${afEsc(teacherName)}</title><style>${buildOfficialCss("landscape", colorMode)}</style></head><body>${pagesHtml}</body></html>`;
  };

  window.openAlFalahPrintFrame = function (htmlDoc) {
    const old = document.getElementById("afPrintFrameTemp");
    if (old) old.remove();
    const frame = document.createElement("iframe");
    frame.id = "afPrintFrameTemp";
    frame.title = "معاينة طباعة التقرير";
    frame.style.cssText = "position:fixed;right:-9999px;bottom:0;width:210mm;height:297mm;opacity:0;pointer-events:none;border:0;";
    frame.addEventListener("load", async () => {
      try {
        const win = frame.contentWindow;
        const doc = win.document;
        if (doc.fonts?.ready) {
          await Promise.race([doc.fonts.ready, new Promise(r => setTimeout(r, 1500))]);
        }
        const imgs = Array.from(doc.images || []);
        await Promise.all(imgs.map(img => img.complete ? Promise.resolve() : new Promise(res => {
          img.onload = res; img.onerror = res; setTimeout(res, 1500);
        })));
        setTimeout(() => {
          win.addEventListener("afterprint", () => frame.remove(), { once: true });
          win.focus();
          win.print();
          setTimeout(() => { if (frame.parentNode) frame.remove(); }, 60000);
        }, 120);
      } catch (e) {
        console.error("[AlFalah PrintFrame]", e);
        frame.remove();
        alert("تعذر فتح معاينة الطباعة.");
      }
    }, { once: true });
    frame.srcdoc = htmlDoc;
    document.body.appendChild(frame);
  };

  window.exportAlFalahHtmlColorPdf = async function (htmlDoc, filename, orientation = "portrait", btn = null) {
    const oldTxt = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "⏳ جاري إنشاء PDF..."; }
    let frame = null;
    try {
      await ensurePdfLibs();
      frame = document.createElement("iframe");
      frame.style.cssText = `position:fixed;left:-10000px;top:0;width:${orientation === "landscape" ? "1123px" : "794px"};height:1200px;border:0;opacity:1;pointer-events:none;background:#fff;`;
      await new Promise(resolve => {
        frame.addEventListener("load", resolve, { once: true });
        frame.srcdoc = htmlDoc;
        document.body.appendChild(frame);
      });
      const doc = frame.contentDocument;
      if (doc.fonts?.ready) {
        await Promise.race([doc.fonts.ready, new Promise(r => setTimeout(r, 2000))]);
      }
      await Promise.all(Array.from(doc.images || []).map(img => img.complete ? Promise.resolve() : new Promise(res => {
        img.onload = res; img.onerror = res; setTimeout(res, 1500);
      })));
      await new Promise(r => setTimeout(r, 150));

      const sheets = Array.from(doc.querySelectorAll(".af-sheet"));
      if (!sheets.length) throw new Error("No printable sheets found");
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation, unit: "mm", format: "a4" });
      const pw = orientation === "landscape" ? 297 : 210;
      const ph = orientation === "landscape" ? 210 : 297;

      for (let i = 0; i < sheets.length; i++) {
        const canvas = await window.html2canvas(sheets[i], {
          scale: 2,
          backgroundColor: "#ffffff",
          useCORS: true,
          logging: false
        });
        if (i > 0) pdf.addPage();
        pdf.addImage(canvas.toDataURL("image/jpeg", 0.94), "JPEG", 0, 0, pw, ph);
      }
      const cleanName = String(filename || "تقرير-راصد").replace(/[\\/:*?"<>|]/g, "-").trim();
      pdf.save(cleanName.endsWith(".pdf") ? cleanName : cleanName + ".pdf");
    } catch (e) {
      console.error("[AlFalah ColorPDF]", e);
      alert("تعذر حفظ PDF الآن — استخدم زر الطباعة (أبيض وأسود).");
    } finally {
      if (frame) frame.remove();
      if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
    }
  };

  function boot() {
  if (!window.__RASED_MAINT_LOADED && !document.querySelector('script[src*="rased-maintenance.js"]')) {
    const ms = document.createElement("script");
    ms.src = "rased-maintenance.js?v=20261224-v2";
    ms.defer = true;
    document.head.appendChild(ms);
  }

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
