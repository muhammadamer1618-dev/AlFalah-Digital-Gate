/* استوديو جداول الاختبارات بالصور (النظام الجديد المتكامل) — مدارس الفلاح الأهلية */
(function () {
  const PRIMARY_SCHOOL = "مدرسة الفلاح الأهلية الابتدائية بنين";
  const UPPER_SCHOOL = "متوسطة وثانوية الفلاح الأهلية بنين";
  const DEFAULT_PRINCIPAL = "الأستاذ عبد العزيز بن إبراهيم القحطاني";
  const BUILTIN_ID = "builtin-final-1448";

  const GRADE_CATALOG = [
    { id: "g1-primary", stage: "primary", stageLabel: "المرحلة الابتدائية", gradeNum: 1, gradeLabel: "الصف الأول الابتدائي", shortLabel: "أول ابتدائي", track: "", attendanceTime: "7:00 ص", busTime: "6:30 ص", examStartTime: "7:30 ص", schoolTitle: PRIMARY_SCHOOL },
    { id: "g2-primary", stage: "primary", stageLabel: "المرحلة الابتدائية", gradeNum: 2, gradeLabel: "الصف الثاني الابتدائي", shortLabel: "ثاني ابتدائي", track: "", attendanceTime: "7:00 ص", busTime: "6:30 ص", examStartTime: "7:30 ص", schoolTitle: PRIMARY_SCHOOL },
    { id: "g3-primary", stage: "primary", stageLabel: "المرحلة الابتدائية", gradeNum: 3, gradeLabel: "الصف الثالث الابتدائي", shortLabel: "ثالث ابتدائي", track: "", attendanceTime: "7:00 ص", busTime: "6:30 ص", examStartTime: "7:30 ص", schoolTitle: PRIMARY_SCHOOL },
    { id: "g4-primary", stage: "primary", stageLabel: "المرحلة الابتدائية", gradeNum: 4, gradeLabel: "الصف الرابع الابتدائي", shortLabel: "رابع ابتدائي", track: "", attendanceTime: "7:00 ص", busTime: "6:30 ص", examStartTime: "7:30 ص", schoolTitle: PRIMARY_SCHOOL },
    { id: "g5-primary", stage: "primary", stageLabel: "المرحلة الابتدائية", gradeNum: 5, gradeLabel: "الصف الخامس الابتدائي", shortLabel: "خامس ابتدائي", track: "", attendanceTime: "7:00 ص", busTime: "6:30 ص", examStartTime: "7:30 ص", schoolTitle: PRIMARY_SCHOOL },
    { id: "g6-primary", stage: "primary", stageLabel: "المرحلة الابتدائية", gradeNum: 6, gradeLabel: "الصف السادس الابتدائي", shortLabel: "سادس ابتدائي", track: "", attendanceTime: "7:00 ص", busTime: "6:30 ص", examStartTime: "7:30 ص", schoolTitle: PRIMARY_SCHOOL },
    { id: "g1-middle", stage: "middle", stageLabel: "المرحلة المتوسطة", gradeNum: 1, gradeLabel: "الصف الأول المتوسط", shortLabel: "أول متوسط", track: "", attendanceTime: "6:45 ص", busTime: "6:00 ص", examStartTime: "7:30 ص", schoolTitle: UPPER_SCHOOL },
    { id: "g2-middle", stage: "middle", stageLabel: "المرحلة المتوسطة", gradeNum: 2, gradeLabel: "الصف الثاني المتوسط", shortLabel: "ثاني متوسط", track: "", attendanceTime: "6:45 ص", busTime: "6:00 ص", examStartTime: "7:30 ص", schoolTitle: UPPER_SCHOOL },
    { id: "g3-middle", stage: "middle", stageLabel: "المرحلة المتوسطة", gradeNum: 3, gradeLabel: "الصف الثالث المتوسط", shortLabel: "ثالث متوسط", track: "", attendanceTime: "6:45 ص", busTime: "6:00 ص", examStartTime: "7:30 ص", schoolTitle: UPPER_SCHOOL },
    { id: "g1-secondary", stage: "secondary", stageLabel: "المرحلة الثانوية", gradeNum: 1, gradeLabel: "الصف الأول الثانوي", shortLabel: "أول ثانوي", track: "نظام المسارات - السنة الأولى المشتركة", attendanceTime: "6:45 ص", busTime: "6:00 ص", examStartTime: "7:15 ص", schoolTitle: UPPER_SCHOOL },
    { id: "g2-secondary", stage: "secondary", stageLabel: "المرحلة الثانوية", gradeNum: 2, gradeLabel: "الصف الثاني الثانوي", shortLabel: "ثاني ثانوي", track: "نظام المسارات - المسار العام", attendanceTime: "6:45 ص", busTime: "6:00 ص", examStartTime: "7:15 ص", schoolTitle: UPPER_SCHOOL },
    { id: "g3-secondary", stage: "secondary", stageLabel: "المرحلة الثانوية", gradeNum: 3, gradeLabel: "الصف الثالث الثانوي", shortLabel: "ثالث ثانوي", track: "نظام المسارات - المسار العام", attendanceTime: "6:45 ص", busTime: "6:00 ص", examStartTime: "7:15 ص", schoolTitle: UPPER_SCHOOL }
  ];

  const DEFAULT_INSTRUCTIONS = {
    primary: [
      "يجب إحضار أدوات الطالب كاملة من «قلم جاف أزرق - مسطرة - قلم رصاص».",
      "يبدأ الاختبار يوميًا الساعة 7:30 صباحًا."
    ],
    middle: [
      "يجب حضور الطالب الساعة 6:45 صباحًا.",
      "سوف تمر الحافلة على طلاب النقل المدرسي بدءًا من الساعة 6:00 صباحًا.",
      "يُمنع منعًا باتًا اصطحاب الجوال أو استخدام المزيل في ورقة الإجابة.",
      "القلم المستخدم في الاختبارات فقط (الجاف الأزرق)."
    ],
    secondary: [
      "يجب حضور الطالب الساعة 6:45 صباحًا، ويبدأ الاختبار الساعة 7:15 صباحًا.",
      "سوف تمر الحافلة على طلاب النقل المدرسي بدءًا من الساعة 6:00 صباحًا.",
      "يُمنع منعًا باتًا اصطحاب الجوال أو استخدام المزيل في ورقة الإجابة.",
      "القلم المستخدم في الاختبارات فقط (الجاف الأزرق)."
    ]
  };

  const WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const ARABIC_DAYS_MAP = { "الاحد": "الأحد", "أحد": "الأحد", "احد": "الأحد", "الاثنين": "الاثنين", "الإثنين": "الاثنين", "اثنين": "الاثنين", "الثلاثاء": "الثلاثاء", "ثلاثاء": "الثلاثاء", "الاربعاء": "الأربعاء", "الأربعاء": "الأربعاء", "اربعاء": "الأربعاء", "الخميس": "الخميس", "خميس": "الخميس" };

  let studioState = {
    activeSetId: BUILTIN_ID,
    sets: [],
    legacyDocs: [],
    editing: null, // { setId, title, termLabel, yearHijri, principalName, grades: { [gradeId]: {...} }, activeGradeId }
    ocrBusy: false,
    saving: false
  };

  function getDb() {
    return window.db || (window.firebase?.apps?.length ? firebase.firestore() : null);
  }
  function esc(v) {
    return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }
  function toAscii(v) {
    const a = "٠١٢٣٤٥٦٧٨٩", p = "۰۱۲۳۴۵۶۷۸۹";
    return String(v ?? "").replace(/[٠-٩۰-۹]/g, c => {
      const i = a.indexOf(c); if (i > -1) return i;
      const j = p.indexOf(c); return j > -1 ? j : c;
    });
  }
  function norm(v) {
    return toAscii(v).normalize("NFC").trim()
      .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
      .replace(/[_\-.()/،,]+/g, " ").replace(/\s+/g, " ").toLowerCase();
  }
  function setStatus(id, msg, type = "info") {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg || "";
    el.className = msg ? `es-status show ${type}` : "es-status";
  }
  function setProgress(pct) {
    const bar = document.getElementById("esProgressBar");
    const fill = document.getElementById("esProgressFill");
    if (!bar || !fill) return;
    if (pct === null) { bar.classList.remove("show"); fill.style.width = "0%"; return; }
    bar.classList.add("show");
    fill.style.width = Math.max(0, Math.min(100, pct)) + "%";
  }

  function detectGradeIdFromName(filename) {
    const t = norm(filename);
    // Exact ASCII ID check first
    for (const g of GRADE_CATALOG) {
      if (t.includes(g.id.replace("-", " "))) return g.id;
    }
    const stage = t.includes("ابتد") || t.includes("primary") ? "primary"
      : t.includes("متوسط") || t.includes("middle") ? "middle"
      : (t.includes("ثانوي") || t.includes("secondary") || t.includes("مسار")) ? "secondary" : "";
    const words = [
      ["اول", 1], ["الاول", 1], ["ثاني", 2], ["الثاني", 2], ["ثالث", 3], ["الثالث", 3],
      ["رابع", 4], ["الرابع", 4], ["خامس", 5], ["الخامس", 5], ["سادس", 6], ["السادس", 6]
    ];
    let num = null;
    for (const [w, n] of words) { if (t.includes(w)) { num = n; break; } }
    if (num === null) { const m = t.match(/\b([1-6])\b/); if (m) num = Number(m[1]); }
    if (stage && num !== null) {
      const hit = GRADE_CATALOG.find(g => g.stage === stage && g.gradeNum === num);
      if (hit) return hit.id;
    }
    if (num !== null && num >= 4 && num <= 6) {
      return `g${num}-primary`;
    }
    return null;
  }

  function dayFromIsoDate(iso) {
    const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!m) return "";
    const dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    return WEEKDAYS[dt.getDay()] || "";
  }

  function kbSizeOfDataUrl(dataUrl) {
    if (!dataUrl) return 0;
    const base64Len = dataUrl.length - (dataUrl.indexOf(",") + 1);
    return Math.round((base64Len * 3) / 4 / 1024);
  }

  function compressImageFile(file, maxWidth = 960, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("تعذر قراءة ملف الصورة."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("الملف ليس صورة صالحة."));
        img.onload = () => {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxWidth) {
            h = Math.round((h * maxWidth) / w);
            w = maxWidth;
          }
          const canvas = document.createElement("canvas");
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          let out = canvas.toDataURL("image/jpeg", quality);
          // Safety cap under Firestore 1MB doc limit
          if (kbSizeOfDataUrl(out) > 650) {
            out = canvas.toDataURL("image/jpeg", 0.58);
          }
          if (kbSizeOfDataUrl(out) > 750) {
            const sc = 0.75;
            const c2 = document.createElement("canvas");
            c2.width = Math.round(w * sc); c2.height = Math.round(h * sc);
            const ctx2 = c2.getContext("2d");
            ctx2.fillStyle = "#ffffff"; ctx2.fillRect(0, 0, c2.width, c2.height);
            ctx2.drawImage(canvas, 0, 0, c2.width, c2.height);
            out = c2.toDataURL("image/jpeg", 0.62);
          }
          resolve(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function formatTs(ts) {
    if (!ts) return "—";
    try {
      const d = ts.toDate ? ts.toDate() : new Date(ts);
      if (Number.isNaN(d.getTime())) return "—";
      return d.toLocaleDateString("ar-SA-u-nu-latn", { year: "numeric", month: "2-digit", day: "2-digit" });
    } catch { return "—"; }
  }

  function emptyGradeDraft(meta) {
    return {
      gradeId: meta.id,
      stage: meta.stage,
      stageLabel: meta.stageLabel,
      gradeNum: meta.gradeNum,
      gradeLabel: meta.gradeLabel,
      shortLabel: meta.shortLabel,
      track: meta.track || "",
      schoolTitle: meta.schoolTitle,
      attendanceTime: meta.attendanceTime,
      busTime: meta.busTime,
      examStartTime: meta.examStartTime,
      principalName: studioState.editing?.principalName || DEFAULT_PRINCIPAL,
      posterDataUrl: "",
      posterUrl: "",
      instructions: [...(DEFAULT_INSTRUCTIONS[meta.stage] || [])],
      exams: []
    };
  }

  function ensureDraftGrade(gradeId) {
    const meta = GRADE_CATALOG.find(g => g.id === gradeId);
    if (!meta || !studioState.editing) return null;
    if (!studioState.editing.grades[gradeId]) {
      studioState.editing.grades[gradeId] = emptyGradeDraft(meta);
    }
    return studioState.editing.grades[gradeId];
  }

  /* ==================== LOAD FROM FIRESTORE ==================== */
  async function loadStudioData() {
    const db = getDb();
    if (!db) return;
    try {
      const [cfgDoc, snap] = await Promise.all([
        db.collection("systemSettings").doc("examScheduleDisplay").get(),
        db.collection("examSchedules").get()
      ]);

      if (cfgDoc.exists) {
        const d = cfgDoc.data() || {};
        if (typeof d.activeSetId === "string" && d.activeSetId.trim()) {
          studioState.activeSetId = d.activeSetId.trim();
        } else if (d.showOfficialFinal === false && !d.showLegacyCustom) {
          studioState.activeSetId = "none";
        } else {
          studioState.activeSetId = BUILTIN_ID;
        }
      } else {
        studioState.activeSetId = BUILTIN_ID;
      }

      const sets = [];
      const gradesBySet = {};
      const legacy = [];
      snap.forEach(doc => {
        const data = doc.data() || {};
        if (data.schemaVersion === 2 && data.kind === "scheduleSet") {
          sets.push({ id: doc.id, ...data });
        } else if (data.schemaVersion === 2 && data.kind === "scheduleGrade") {
          const sid = data.setId || "";
          if (!gradesBySet[sid]) gradesBySet[sid] = [];
          gradesBySet[sid].push({ docId: doc.id, ...data });
        } else {
          legacy.push({ id: doc.id, ...data });
        }
      });

      sets.sort((a, b) => (b.updatedAt?.toMillis?.() || 0) - (a.updatedAt?.toMillis?.() || 0));
      sets.forEach(s => { s._grades = gradesBySet[s.id] || []; });
      studioState.sets = sets;
      studioState.legacyDocs = legacy;

      renderStudioHome();
    } catch (e) {
      console.error("[ScheduleStudio] Load error:", e);
      setStatus("esMainStatus", "تعذر تحميل قائمة الجداول: " + (e?.message || e), "error");
    }
  }

  /* ==================== RENDER HOME ==================== */
  function renderStudioHome() {
    const activeBadge = document.getElementById("esActiveBannerTitle");
    const activeSub = document.getElementById("esActiveBannerSub");
    const hideBtn = document.getElementById("esBannerHideBtn");
    const legacyBar = document.getElementById("esLegacyBar");
    const grid = document.getElementById("esSetsGrid");
    if (!grid) return;

    const builtinList = Array.isArray(window.FINAL_EXAM_SCHEDULES) ? window.FINAL_EXAM_SCHEDULES : [];
    const activeSet = studioState.activeSetId === BUILTIN_ID
      ? { title: "جدول اختبار نهاية الفصل الدراسي الأول 1448 هـ", sub: `النسخة الرسمية الجاهزة · ${builtinList.length} صفًا دراسيًا` }
      : studioState.activeSetId === "none"
        ? null
        : (() => {
            const found = studioState.sets.find(s => s.id === studioState.activeSetId);
            return found ? { title: found.title, sub: `${found.termLabel || ""} ${found.yearHijri || ""} · ${(found._grades || []).length} صفوف` } : null;
          })();

    if (activeSet) {
      if (activeBadge) activeBadge.textContent = "🟢 " + activeSet.title;
      if (activeSub) activeSub.textContent = "معروض حاليًا لولي الأمر والطالب · " + activeSet.sub;
      if (hideBtn) hideBtn.style.display = "";
    } else {
      if (activeBadge) activeBadge.textContent = "⚪ لا يوجد جدول معروض حاليًا";
      if (activeSub) activeSub.textContent = "اضغط «عرض لولي الأمر» على أي جدول أدناه لنشره فورًا.";
      if (hideBtn) hideBtn.style.display = "none";
    }

    if (legacyBar) {
      if (studioState.legacyDocs.length) {
        legacyBar.style.display = "flex";
        document.getElementById("esLegacyCount").textContent = studioState.legacyDocs.length;
      } else {
        legacyBar.style.display = "none";
      }
    }

    // Build cards: Built-in Official 1448 Set + User-created Sets
    const isBuiltinActive = studioState.activeSetId === BUILTIN_ID;
    let html = `
      <article class="es-set-card ${isBuiltinActive ? "is-active" : ""}">
        <div class="es-set-top">
          <div>
            <h4 class="es-set-title">جدول اختبار نهاية الفصل الدراسي الأول</h4>
            <div class="es-set-sub">العام الدراسي 1448 هـ · النسخة الرسمية المدمجة</div>
          </div>
          <span class="es-pill ${isBuiltinActive ? "es-pill-on" : "es-pill-builtin"}">${isBuiltinActive ? "🟢 معروض الآن" : "جاهز للعرض"}</span>
        </div>
        <div class="es-set-stats">
          <span class="es-mini-stat">📚 12 / 12 صفًا</span>
          <span class="es-mini-stat">🖼️ صور + جدول تفاعلي</span>
        </div>
        <div class="es-set-thumbs">
          ${builtinList.slice(0, 6).map(g => `<img class="es-set-thumb" src="${esc(g.posterUrl)}" alt="${esc(g.shortLabel)}">`).join("")}
        </div>
        <div class="es-set-actions">
          ${isBuiltinActive
            ? `<button type="button" class="es-btn es-btn-sm es-btn-warn" onclick="ExamStudio.hideActive()">🙈 إخفاء عن ولي الأمر</button>`
            : `<button type="button" class="es-btn es-btn-sm es-btn-green" onclick="ExamStudio.activateSet('${BUILTIN_ID}')">👁️ عرض لولي الأمر</button>`}
          <button type="button" class="es-btn es-btn-sm es-btn-outline" onclick="ExamStudio.cloneBuiltinSet()">📋 نسخ وتعديل</button>
          <a class="es-btn es-btn-sm es-btn-outline" href="exam-schedule.html?v=20261224-3" target="_blank" rel="noopener">🔗 معاينة</a>
        </div>
      </article>
    `;

    studioState.sets.forEach(s => {
      const isAct = studioState.activeSetId === s.id;
      const grades = s._grades || [];
      const withImg = grades.filter(g => g.posterDataUrl || g.posterUrl).length;
      const withRows = grades.filter(g => Array.isArray(g.exams) && g.exams.length).length;
      const thumbs = grades.filter(g => g.posterDataUrl || g.posterUrl).slice(0, 6)
        .map(g => `<img class="es-set-thumb" src="${esc(g.posterDataUrl || g.posterUrl)}" alt="${esc(g.shortLabel || "")}">`).join("");
      html += `
        <article class="es-set-card ${isAct ? "is-active" : ""}">
          <div class="es-set-top">
            <div>
              <h4 class="es-set-title">${esc(s.title || "جدول بدون اسم")}</h4>
              <div class="es-set-sub">${esc(s.termLabel || "")} ${esc(s.yearHijri || "")} · تحديث: ${formatTs(s.updatedAt || s.createdAt)}</div>
            </div>
            <span class="es-pill ${isAct ? "es-pill-on" : "es-pill-off"}">${isAct ? "🟢 معروض الآن" : "مخفي"}</span>
          </div>
          <div class="es-set-stats">
            <span class="es-mini-stat">📚 ${grades.length} صفوف</span>
            <span class="es-mini-stat">🖼️ ${withImg} صورة</span>
            <span class="es-mini-stat">🗓️ ${withRows} جدول نصي</span>
          </div>
          ${thumbs ? `<div class="es-set-thumbs">${thumbs}</div>` : ""}
          <div class="es-set-actions">
            ${isAct
              ? `<button type="button" class="es-btn es-btn-sm es-btn-warn" onclick="ExamStudio.hideActive()">🙈 إخفاء عن ولي الأمر</button>`
              : `<button type="button" class="es-btn es-btn-sm es-btn-green" onclick="ExamStudio.activateSet('${esc(s.id)}')">👁️ عرض لولي الأمر</button>`}
            <button type="button" class="es-btn es-btn-sm es-btn-outline" onclick="ExamStudio.editSet('${esc(s.id)}')">✏️ تعديل والصور</button>
            <button type="button" class="es-btn es-btn-sm es-btn-outline" onclick="ExamStudio.duplicateSet('${esc(s.id)}')">📋 نسخ</button>
            <button type="button" class="es-btn es-btn-sm es-btn-danger" onclick="ExamStudio.deleteSet('${esc(s.id)}')">🗑️ حذف</button>
          </div>
        </article>
      `;
    });

    grid.innerHTML = html;
  }

  /* ==================== ACTIVATE / HIDE / DELETE ==================== */
  async function activateSet(setId) {
    const db = getDb(); if (!db) return;
    try {
      await db.collection("systemSettings").doc("examScheduleDisplay").set({
        schemaVersion: 2,
        activeSetId: setId,
        showOfficialFinal: setId === BUILTIN_ID,
        showLegacyCustom: false,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
      studioState.activeSetId = setId;
      renderStudioHome();
      setStatus("esMainStatus", "✅ تم تفعيل الجدول وعرضه الآن لولي الأمر والطالب مباشرةً!", "success");
    } catch (e) {
      setStatus("esMainStatus", "تعذر تفعيل الجدول: " + e.message, "error");
    }
  }

  async function hideActive() {
    const db = getDb(); if (!db) return;
    try {
      await db.collection("systemSettings").doc("examScheduleDisplay").set({
        schemaVersion: 2,
        activeSetId: "none",
        showOfficialFinal: false,
        showLegacyCustom: false,
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
      studioState.activeSetId = "none";
      renderStudioHome();
      setStatus("esMainStatus", "تم إخفاء جدول الاختبارات عن ولي الأمر والطالب مؤقتًا ✅", "info");
    } catch (e) {
      setStatus("esMainStatus", "تعذر الإخفاء: " + e.message, "error");
    }
  }

  async function deleteLegacyDocs() {
    const db = getDb(); if (!db || !studioState.legacyDocs.length) return;
    if (!confirm(`هل تريد حذف (${studioState.legacyDocs.length}) جدول من النظام القديم نهائيًا؟\nلن يؤثر ذلك على الطلاب أو الدرجات أو الجداول الجديدة.`)) return;
    try {
      setStatus("esMainStatus", "جاري تنظيف الجداول القديمة...", "info");
      const batch = db.batch();
      studioState.legacyDocs.forEach(d => batch.delete(db.collection("examSchedules").doc(d.id)));
      await batch.commit();
      studioState.legacyDocs = [];
      renderStudioHome();
      setStatus("esMainStatus", "تم حذف جميع الجداول القديمة وتنظيف النظام بالكامل ✅", "success");
    } catch (e) {
      setStatus("esMainStatus", "تعذر الحذف: " + e.message, "error");
    }
  }

  async function deleteSet(setId) {
    const db = getDb();
    const s = studioState.sets.find(x => x.id === setId);
    if (!db || !s) return;
    if (!confirm(`هل تريد حذف جدول:\n«${s.title}» وجميع صوره؟`)) return;
    try {
      setStatus("esMainStatus", "جاري حذف الجدول...", "info");
      const batch = db.batch();
      batch.delete(db.collection("examSchedules").doc(setId));
      (s._grades || []).forEach(g => batch.delete(db.collection("examSchedules").doc(g.docId)));
      if (studioState.activeSetId === setId) {
        batch.set(db.collection("systemSettings").doc("examScheduleDisplay"), {
          schemaVersion: 2, activeSetId: "none", showOfficialFinal: false, showLegacyCustom: false,
          updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
      }
      await batch.commit();
      if (studioState.activeSetId === setId) studioState.activeSetId = "none";
      studioState.sets = studioState.sets.filter(x => x.id !== setId);
      if (studioState.editing?.setId === setId) closeEditor();
      renderStudioHome();
      setStatus("esMainStatus", "تم حذف الجدول بنجاح ✅", "success");
    } catch (e) {
      setStatus("esMainStatus", "تعذر الحذف: " + e.message, "error");
    }
  }

  /* ==================== EDITOR OPEN / CLONE / DUPLICATE ==================== */
  function openNewSet() {
    studioState.editing = {
      setId: "set_" + Date.now(),
      isNew: true,
      title: "",
      termLabel: "الفصل الدراسي الثاني",
      yearHijri: "1448 هـ",
      principalName: DEFAULT_PRINCIPAL,
      grades: {},
      activeGradeId: "g1-primary"
    };
    showEditor();
  }

  function cloneBuiltinSet() {
    const builtin = Array.isArray(window.FINAL_EXAM_SCHEDULES) ? window.FINAL_EXAM_SCHEDULES : [];
    const grades = {};
    builtin.forEach(g => {
      grades[g.id] = {
        ...JSON.parse(JSON.stringify(g)),
        gradeId: g.id,
        posterDataUrl: "",
        posterUrl: g.posterUrl || ""
      };
    });
    studioState.editing = {
      setId: "set_" + Date.now(),
      isNew: true,
      title: "نسخة معدّلة - اختبارات نهاية الفصل",
      termLabel: "الفصل الدراسي الأول",
      yearHijri: "1448 هـ",
      principalName: DEFAULT_PRINCIPAL,
      grades,
      activeGradeId: "g1-primary"
    };
    showEditor();
    setStatus("esEditorStatus", "تم نسخ الـ 12 صفًا الرسمية — عدّل المسمى أو ارفع صورًا جديدة أو عدّل المواد ثم احفظ.", "info");
  }

  function editSet(setId) {
    const s = studioState.sets.find(x => x.id === setId);
    if (!s) return;
    const grades = {};
    (s._grades || []).forEach(g => {
      grades[g.gradeId] = {
        ...JSON.parse(JSON.stringify(g)),
        gradeId: g.gradeId
      };
    });
    const firstId = Object.keys(grades)[0] || "g1-primary";
    studioState.editing = {
      setId: s.id,
      isNew: false,
      title: s.title || "",
      termLabel: s.termLabel || "الفصل الدراسي الأول",
      yearHijri: s.yearHijri || "1448 هـ",
      principalName: s.principalName || DEFAULT_PRINCIPAL,
      grades,
      activeGradeId: firstId
    };
    showEditor();
  }

  function duplicateSet(setId) {
    const s = studioState.sets.find(x => x.id === setId);
    if (!s) return;
    const grades = {};
    (s._grades || []).forEach(g => {
      grades[g.gradeId] = { ...JSON.parse(JSON.stringify(g)) };
    });
    studioState.editing = {
      setId: "set_" + Date.now(),
      isNew: true,
      title: (s.title || "جدول اختبارات") + " (نسخة جديدة)",
      termLabel: s.termLabel || "الفصل الدراسي الثاني",
      yearHijri: s.yearHijri || "1448 هـ",
      principalName: s.principalName || DEFAULT_PRINCIPAL,
      grades,
      activeGradeId: Object.keys(grades)[0] || "g1-primary"
    };
    showEditor();
    setStatus("esEditorStatus", "تم نسخ المجموعة — عدّل المسمى أو الصور والمواعيد ثم احفظ.", "info");
  }

  function showEditor() {
    const ed = document.getElementById("esEditor");
    if (!ed || !studioState.editing) return;
    document.getElementById("esEditTitle").value = studioState.editing.title;
    document.getElementById("esEditTerm").value = studioState.editing.termLabel;
    document.getElementById("esEditYear").value = studioState.editing.yearHijri;
    document.getElementById("esEditPrincipal").value = studioState.editing.principalName;
    document.getElementById("esEditorHeading").textContent = studioState.editing.isNew
      ? "✨ إنشاء جدول اختبارات جديد برفع الصور"
      : `✏️ تعديل جدول: ${studioState.editing.title}`;
    setStatus("esEditorStatus", "");
    setProgress(null);
    ed.classList.add("open");
    renderGradeTabs();
    renderActiveGradeWorkspace();
    setTimeout(() => ed.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
  }

  function closeEditor() {
    studioState.editing = null;
    document.getElementById("esEditor")?.classList.remove("open");
    setProgress(null);
  }

  /* ==================== GRADE TABS & WORKSPACE ==================== */
  function renderGradeTabs() {
    const wrap = document.getElementById("esGradeTabs");
    if (!wrap || !studioState.editing) return;
    const stages = [
      { key: "primary", label: "الابتدائية" },
      { key: "middle", label: "المتوسطة" },
      { key: "secondary", label: "الثانوية" }
    ];
    wrap.innerHTML = stages.map(st => {
      const items = GRADE_CATALOG.filter(g => g.stage === st.key);
      return `<div class="es-stage-row">
        <span class="es-stage-name">${st.label}:</span>
        ${items.map(g => {
          const gd = studioState.editing.grades[g.id];
          const has = !!(gd && ((gd.posterDataUrl || gd.posterUrl) || (gd.exams && gd.exams.length)));
          const active = studioState.editing.activeGradeId === g.id;
          return `<button type="button" class="es-gtab ${has ? "has-data" : ""} ${active ? "active" : ""}" onclick="ExamStudio.selectGrade('${g.id}')">
            ${has ? '<span class="es-dot"></span>' : ""}${g.shortLabel}
          </button>`;
        }).join("")}
      </div>`;
    }).join("");
  }

  function selectGrade(gradeId) {
    if (!studioState.editing) return;
    syncCurrentGradeInputs();
    studioState.editing.activeGradeId = gradeId;
    renderGradeTabs();
    renderActiveGradeWorkspace();
  }

  function syncCurrentGradeInputs() {
    if (!studioState.editing) return;
    const gid = studioState.editing.activeGradeId;
    const gd = studioState.editing.grades[gid];
    if (!gd) return;
    const att = document.getElementById("esGAtt");
    const bus = document.getElementById("esGBus");
    const st = document.getElementById("esGStart");
    const trk = document.getElementById("esGTrack");
    const inst = document.getElementById("esGInstructions");
    if (att) gd.attendanceTime = att.value.trim();
    if (bus) gd.busTime = bus.value.trim();
    if (st) gd.examStartTime = st.value.trim();
    if (trk) gd.track = trk.value.trim();
    if (inst) gd.instructions = inst.value.split("\n").map(x => x.trim()).filter(Boolean);
    const rows = document.querySelectorAll("#esRowsBody tr[data-ri]");
    if (rows.length) {
      gd.exams = Array.from(rows).map(tr => ({
        day: tr.querySelector(".es-r-day")?.value.trim() || "",
        hijriDate: tr.querySelector(".es-r-hijri")?.value.trim() || "",
        date: tr.querySelector(".es-r-date")?.value.trim() || "",
        subject: tr.querySelector(".es-r-sub")?.value.trim() || "",
        period: tr.querySelector(".es-r-period")?.value || "الأولى",
        from: tr.querySelector(".es-r-from")?.value.trim() || "",
        to: tr.querySelector(".es-r-to")?.value.trim() || "",
        duration: tr.querySelector(".es-r-dur")?.value.trim() || ""
      })).filter(r => r.subject || r.date || r.hijriDate);
    }
  }

  function renderActiveGradeWorkspace() {
    const pane = document.getElementById("esGradeWorkspace");
    if (!pane || !studioState.editing) return;
    const gid = studioState.editing.activeGradeId;
    const meta = GRADE_CATALOG.find(g => g.id === gid);
    if (!meta) return;
    const gd = studioState.editing.grades[gid] || emptyGradeDraft(meta);
    const imgSrc = gd.posterDataUrl || gd.posterUrl || "";
    const kb = gd.posterDataUrl ? kbSizeOfDataUrl(gd.posterDataUrl) : 0;

    const rows = (gd.exams || []).map((e, i) => `
      <tr data-ri="${i}">
        <td><input class="es-r-day" value="${esc(e.day || "")}" placeholder="الخميس"></td>
        <td><input class="es-r-date" type="date" value="${esc(e.date || "")}" onchange="ExamStudio.autoFillDay(this)"></td>
        <td><input class="es-r-hijri" value="${esc(e.hijriDate || "")}" placeholder="1448-07-22" dir="ltr"></td>
        <td><input class="es-r-sub" value="${esc(e.subject || "")}" placeholder="اسم المادة"></td>
        <td>
          <select class="es-r-period">
            <option value="الأولى" ${e.period !== "الثانية" ? "selected" : ""}>الأولى</option>
            <option value="الثانية" ${e.period === "الثانية" ? "selected" : ""}>الثانية</option>
          </select>
        </td>
        <td><input class="es-r-from" value="${esc(e.from || "")}" placeholder="7:30" dir="ltr"></td>
        <td><input class="es-r-to" value="${esc(e.to || "")}" placeholder="9:30" dir="ltr"></td>
        <td><input class="es-r-dur" value="${esc(e.duration || "")}" placeholder="ساعتان"></td>
        <td style="text-align:center"><button type="button" class="es-btn es-btn-sm es-btn-danger" onclick="ExamStudio.removeRow(${i})">✕</button></td>
      </tr>
    `).join("");

    pane.innerHTML = `
      <div class="es-poster-pane">
        <strong style="display:block;font-size:13.5px;color:#00332b;margin-bottom:8px">🖼️ صورة بوستر: ${esc(meta.shortLabel)}</strong>
        <div class="es-poster-preview">
          ${imgSrc
            ? `<img src="${esc(imgSrc)}" alt="بوستر ${esc(meta.gradeLabel)}">`
            : `<div class="es-poster-empty">لم تُرفع صورة لهذا الصف بعد.<br>يمكنك رفعها هنا أو سحب جميع الصور الـ 12 دفعة واحدة في الأعلى.</div>`}
        </div>
        ${kb ? `<div class="es-poster-size">حجم مضغوط جاهز للحفظ: <strong>${kb} KB ✅</strong></div>` : ""}
        <div class="es-poster-btns">
          <label class="es-btn es-btn-sm es-btn-green" style="cursor:pointer">
            📤 ${imgSrc ? "تغيير الصورة" : "رفع صورة لهذا الصف"}
            <input type="file" accept="image/*" style="display:none" onchange="ExamStudio.uploadSinglePoster(this.files[0])">
          </label>
          ${imgSrc ? `<button type="button" class="es-btn es-btn-sm es-btn-danger" onclick="ExamStudio.removeCurrentPoster()">حذف الصورة</button>` : ""}
        </div>
      </div>

      <div class="es-data-pane">
        <div class="es-data-head">
          <h4>🗓️ بيانات جدول: ${esc(meta.gradeLabel)}</h4>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="es-btn es-btn-sm es-btn-outline" onclick="ExamStudio.copyCurrentExamsToStage()">📋 نسخ لكل صفوف ${esc(meta.stageLabel.replace("المرحلة ", ""))}</button>
            <button type="button" class="es-btn es-btn-sm es-btn-green" onclick="ExamStudio.addRow()">➕ إضافة مادة</button>
          </div>
        </div>

        <div class="es-ocr-bar">
          <small>💡 يمكنك رفع الصورة فقط وستظهر لولي الأمر فورًا — أو استخراج المواد منها تلقائيًا ليعمل العدّاد التنازلي والـ PDF:</small>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="es-btn es-btn-sm es-btn-gold" onclick="ExamStudio.runOcrForCurrent()" ${!imgSrc || studioState.ocrBusy ? "disabled" : ""}>
              ${studioState.ocrBusy ? "⏳ جاري القراءة..." : "🤖 قراءة من الصورة (OCR)"}
            </button>
            <button type="button" class="es-btn es-btn-sm es-btn-outline" onclick="ExamStudio.togglePasteBox()">📋 لصق جدول سريع</button>
          </div>
        </div>

        <div id="esPasteBox" class="es-paste-box">
          <strong style="font-size:12px;color:#5a4107">الصق أسطر الجدول (من Excel أو WhatsApp أو OCR) — كل سطر: اليوم | التاريخ | المادة | الفترة | من | إلى | الزمن</strong>
          <textarea id="esPasteInput" placeholder="الخميس | 2026-12-31 | رياضيات | الأولى | 7:30 | 9:30 | ساعتان&#10;الأحد | 2027-01-03 | لغتي | الأولى | 7:30 | 9:30 | ساعتان"></textarea>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="es-btn es-btn-sm es-btn-green" onclick="ExamStudio.applyPasteRows()">✅ تحويل إلى صفوف</button>
            <button type="button" class="es-btn es-btn-sm es-btn-outline" onclick="ExamStudio.togglePasteBox()">إغلاق</button>
          </div>
        </div>

        <div class="es-timing-row">
          <div class="es-field"><label>حضور الطالب</label><input id="esGAtt" value="${esc(gd.attendanceTime || "")}"></div>
          <div class="es-field"><label>بداية الاختبار</label><input id="esGStart" value="${esc(gd.examStartTime || "")}"></div>
          <div class="es-field"><label>النقل المدرسي</label><input id="esGBus" value="${esc(gd.busTime || "")}"></div>
          <div class="es-field"><label>المسار (للثانوي)</label><input id="esGTrack" value="${esc(gd.track || "")}" placeholder="اختياري"></div>
        </div>

        <div class="es-rows-wrap">
          <table class="es-rows-table">
            <thead>
              <tr>
                <th style="width:82px">اليوم</th>
                <th style="width:128px">التاريخ م</th>
                <th style="width:100px">هجري</th>
                <th style="min-width:130px">المادة</th>
                <th style="width:74px">الفترة</th>
                <th style="width:62px">من</th>
                <th style="width:62px">إلى</th>
                <th style="width:90px">الزمن</th>
                <th style="width:36px">حذف</th>
              </tr>
            </thead>
            <tbody id="esRowsBody">
              ${rows || '<tr><td colspan="9" style="text-align:center;color:#6c817a;padding:16px;font-weight:700">لا توجد مواد مدخلة لهذا الصف بعد (الصورة وحدها كافية للعرض، أو أضف/استخرج المواد للجدول التفاعلي والعدّاد التنازلي).</td></tr>'}
            </tbody>
          </table>
        </div>

        <div class="es-field">
          <label>التعليمات العامة لهذا الصف (كل تعليمة في سطر)</label>
          <textarea id="esGInstructions" rows="3">${esc((gd.instructions || []).join("\n"))}</textarea>
        </div>
      </div>
    `;
  }

  /* ==================== UPLOAD HANDLERS ==================== */
  async function handleBulkImages(fileList) {
    if (!studioState.editing || !fileList || !fileList.length) return;
    syncCurrentGradeInputs();
    const files = Array.from(fileList).filter(f => f.type.startsWith("image/"));
    if (!files.length) { setStatus("esEditorStatus", "اختر ملفات صور صالحة (JPEG / PNG / WebP).", "error"); return; }

    let matched = 0, unmatched = [];
    setStatus("esEditorStatus", `جاري ضغط وتوزيع ${files.length} صورة...`, "info");
    setProgress(10);

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      try {
        const dataUrl = await compressImageFile(f);
        const gid = detectGradeIdFromName(f.name);
        if (gid) {
          const gd = ensureDraftGrade(gid);
          gd.posterDataUrl = dataUrl;
          gd.posterUrl = "";
          matched++;
        } else {
          unmatched.push(f.name);
        }
      } catch (e) {
        console.warn("Image compress failed:", f.name, e);
      }
      setProgress(Math.round(((i + 1) / files.length) * 100));
    }

    setTimeout(() => setProgress(null), 500);
    renderGradeTabs();
    renderActiveGradeWorkspace();
    if (unmatched.length) {
      setStatus("esEditorStatus", `تم توزيع ${matched} صورة تلقائيًا ✅ — تعذر معرفة الصف لـ (${unmatched.join("، ")}). اختر الصف يدويًا واضغط «رفع صورة لهذا الصف».`, "info");
    } else {
      setStatus("esEditorStatus", `تم رفع وضغط وتوزيع جميع الصور (${matched}) على الصفوف بنجاح ✅`, "success");
    }
  }

  async function uploadSinglePoster(file) {
    if (!file || !studioState.editing) return;
    syncCurrentGradeInputs();
    try {
      setStatus("esEditorStatus", "جاري ضغط الصورة...", "info");
      const dataUrl = await compressImageFile(file);
      const gd = ensureDraftGrade(studioState.editing.activeGradeId);
      gd.posterDataUrl = dataUrl;
      gd.posterUrl = "";
      renderGradeTabs();
      renderActiveGradeWorkspace();
      setStatus("esEditorStatus", `تم إرفاق صورة ${gd.shortLabel} بنجاح (${kbSizeOfDataUrl(dataUrl)} KB) ✅`, "success");
    } catch (e) {
      setStatus("esEditorStatus", "تعذر ضغط الصورة: " + e.message, "error");
    }
  }

  function removeCurrentPoster() {
    if (!studioState.editing) return;
    const gd = studioState.editing.grades[studioState.editing.activeGradeId];
    if (!gd) return;
    gd.posterDataUrl = "";
    gd.posterUrl = "";
    renderGradeTabs();
    renderActiveGradeWorkspace();
  }

  /* ==================== ROW EDITING & PASTE ==================== */
  function autoFillDay(input) {
    const tr = input.closest("tr");
    const dayInput = tr?.querySelector(".es-r-day");
    if (dayInput && input.value) {
      const d = dayFromIsoDate(input.value);
      if (d) dayInput.value = d;
    }
  }

  function addRow() {
    if (!studioState.editing) return;
    syncCurrentGradeInputs();
    const gd = ensureDraftGrade(studioState.editing.activeGradeId);
    const defTime = gd.stage === "secondary" ? { from: "7:15", to: "9:15", dur: "ساعتان" } : { from: "7:30", to: "9:30", dur: "ساعتان" };
    gd.exams.push({ day: "", date: "", hijriDate: "", subject: "", period: "الأولى", from: defTime.from, to: defTime.to, duration: defTime.dur });
    renderGradeTabs();
    renderActiveGradeWorkspace();
  }

  function removeRow(idx) {
    if (!studioState.editing) return;
    syncCurrentGradeInputs();
    const gd = studioState.editing.grades[studioState.editing.activeGradeId];
    if (!gd) return;
    gd.exams.splice(idx, 1);
    renderGradeTabs();
    renderActiveGradeWorkspace();
  }

  function copyCurrentExamsToStage() {
    if (!studioState.editing) return;
    syncCurrentGradeInputs();
    const cur = studioState.editing.grades[studioState.editing.activeGradeId];
    if (!cur || !cur.exams.length) {
      setStatus("esEditorStatus", "أضف موادًا أولاً في هذا الصف قبل النسخ لباقي المرحلة.", "info");
      return;
    }
    if (!confirm(`نسخ جدول المواد (${cur.exams.length} مواد) والتوقيتات والتعليمات إلى باقي صفوف ${cur.stageLabel}؟\n(لن تُستبدل صور الصفوف الأخرى!)`)) return;
    GRADE_CATALOG.filter(g => g.stage === cur.stage && g.id !== cur.gradeId).forEach(g => {
      const target = ensureDraftGrade(g.id);
      target.exams = cur.exams.map(e => ({ ...e }));
      target.attendanceTime = cur.attendanceTime;
      target.busTime = cur.busTime;
      target.examStartTime = cur.examStartTime;
      target.instructions = [...(cur.instructions || [])];
    });
    renderGradeTabs();
    setStatus("esEditorStatus", `تم نسخ المواد إلى جميع صفوف ${cur.stageLabel} بنجاح ✅`, "success");
  }

  function togglePasteBox() {
    document.getElementById("esPasteBox")?.classList.toggle("open");
  }

  function parseTextToExams(raw) {
    const lines = toAscii(raw).split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const out = [];
    for (const line of lines) {
      // Split by | or tab or multiple spaces
      const parts = line.includes("|") ? line.split("|").map(x => x.trim())
        : line.includes("\t") ? line.split("\t").map(x => x.trim())
        : line.split(/\s{2,}/).map(x => x.trim());
      if (parts.length < 2) {
        // Smart regex fallback for OCR lines
        const dateM = line.match(/(\d{4}[\/-]\d{1,2}[\/-]\d{1,2}|\d{1,2}[\/-]\d{1,2}[\/-]\d{4})/);
        const times = line.match(/\b\d{1,2}:\d{2}\b/g) || [];
        const dayKey = Object.keys(ARABIC_DAYS_MAP).find(k => line.includes(k));
        if (dateM || dayKey) {
          let iso = "", hijri = "";
          if (dateM) {
            const dStr = dateM[1].replace(/\//g, "-");
            const dp = dStr.split("-");
            if (dp[0].length === 4) {
              if (Number(dp[0]) < 1600) hijri = `${dp[0]}-${dp[1].padStart(2, "0")}-${dp[2].padStart(2, "0")}`;
              else iso = `${dp[0]}-${dp[1].padStart(2, "0")}-${dp[2].padStart(2, "0")}`;
            } else {
              if (Number(dp[2]) < 1600) hijri = `${dp[2]}-${dp[1].padStart(2, "0")}-${dp[0].padStart(2, "0")}`;
              else iso = `${dp[2]}-${dp[1].padStart(2, "0")}-${dp[0].padStart(2, "0")}`;
            }
          }
          const sub = line.replace(dateM?.[0] || "", "").replace(/\b\d{1,2}:\d{2}\b/g, "").replace(/الخميس|الأحد|الاحد|الاثنين|الإثنين|الثلاثاء|الأربعاء|الاربعاء|الأولى|الثانية|الفترة|صباحا|صباحًا|ساعتان|ونصف|ساعة/g, "").replace(/[|—–\-•]/g, " ").replace(/\s+/g, " ").trim();
          out.push({
            day: dayKey ? ARABIC_DAYS_MAP[dayKey] : dayFromIsoDate(iso),
            date: iso,
            hijriDate: hijri,
            subject: sub || "مادة",
            period: line.includes("الثانية") ? "الثانية" : "الأولى",
            from: times[0] || "7:30",
            to: times[1] || "9:30",
            duration: line.includes("ونصف") ? (line.includes("ساعتان") ? "ساعتان ونصف" : "ساعة ونصف") : "ساعتان"
          });
        }
        continue;
      }
      const [pDay, pDate, pSub, pPeriod, pFrom, pTo, pDur] = parts;
      let iso = "", hijri = "";
      if (pDate) {
        const clean = pDate.replace(/\//g, "-").trim();
        const m = clean.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
        if (m) {
          if (Number(m[1]) < 1600) hijri = `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
          else iso = `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
        }
      }
      out.push({
        day: ARABIC_DAYS_MAP[pDay] || pDay || dayFromIsoDate(iso),
        date: iso,
        hijriDate: hijri,
        subject: pSub || "",
        period: (pPeriod || "").includes("ثان") ? "الثانية" : "الأولى",
        from: pFrom || "7:30",
        to: pTo || "9:30",
        duration: pDur || "ساعتان"
      });
    }
    return out;
  }

  function applyPasteRows() {
    if (!studioState.editing) return;
    syncCurrentGradeInputs();
    const raw = document.getElementById("esPasteInput")?.value || "";
    const parsed = parseTextToExams(raw);
    if (!parsed.length) {
      setStatus("esEditorStatus", "لم يتم التعرف على صفوف — استخدم الصيغة: اليوم | التاريخ | المادة | الفترة | من | إلى | الزمن", "error");
      return;
    }
    const gd = ensureDraftGrade(studioState.editing.activeGradeId);
    gd.exams = [...(gd.exams || []), ...parsed];
    document.getElementById("esPasteInput").value = "";
    document.getElementById("esPasteBox")?.classList.remove("open");
    renderGradeTabs();
    renderActiveGradeWorkspace();
    setStatus("esEditorStatus", `تمت إضافة ${parsed.length} صفوف بنجاح ✅`, "success");
  }

  /* ==================== LAZY ON-DEVICE OCR (Tesseract.js CDN) ==================== */
  function loadTesseract() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = "https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";
      s.onload = () => resolve(window.Tesseract);
      s.onerror = () => reject(new Error("تعذر تحميل محرك القراءة (تحقق من الاتصال بالإنترنت)."));
      document.head.appendChild(s);
    });
  }

  async function runOcrForCurrent() {
    if (!studioState.editing || studioState.ocrBusy) return;
    syncCurrentGradeInputs();
    const gd = studioState.editing.grades[studioState.editing.activeGradeId];
    const src = gd?.posterDataUrl || gd?.posterUrl;
    if (!src) { setStatus("esEditorStatus", "ارفع صورة لهذا الصف أولاً.", "error"); return; }

    studioState.ocrBusy = true;
    renderActiveGradeWorkspace();
    setStatus("esEditorStatus", "جاري تشغيل محرك قراءة النص العربي من الصورة (قد يستغرق 15–30 ثانية لأول مرة)...", "info");
    setProgress(25);
    try {
      const Tesseract = await loadTesseract();
      const res = await Tesseract.recognize(src, "ara+eng", {
        logger: m => {
          if (m.status === "recognizing text" && typeof m.progress === "number") {
            setProgress(25 + Math.round(m.progress * 70));
          }
        }
      });
      const text = res?.data?.text || "";
      const parsed = parseTextToExams(text);
      const pasteBox = document.getElementById("esPasteBox");
      const pasteInput = document.getElementById("esPasteInput");
      if (parsed.length) {
        gd.exams = [...(gd.exams || []), ...parsed];
        renderGradeTabs();
        renderActiveGradeWorkspace();
        setStatus("esEditorStatus", `تم استخراج ${parsed.length} صفوف من الصورة تلقائيًا ✅ — راجع الأسماء والتواريخ وعدّل أي حرف غير دقيق.`, "success");
      } else {
        if (pasteInput) pasteInput.value = text.trim();
        if (pasteBox) pasteBox.classList.add("open");
        setStatus("esEditorStatus", "تم استخراج النص الخام ووضعه في مربع اللصق السريع للمراجعة والتعديل.", "info");
      }
    } catch (e) {
      setStatus("esEditorStatus", "تعذرت القراءة التلقائية: " + (e?.message || e) + " (تظل الصورة جاهزة للعرض مباشرة لولي الأمر).", "error");
    } finally {
      studioState.ocrBusy = false;
      setProgress(null);
      renderActiveGradeWorkspace();
    }
  }

  /* ==================== SAVE SET TO FIRESTORE ==================== */
  async function saveSet(publishImmediately) {
    if (!studioState.editing || studioState.saving) return;
    const db = getDb(); if (!db) return;
    syncCurrentGradeInputs();

    const title = (document.getElementById("esEditTitle")?.value || "").trim();
    const termLabel = (document.getElementById("esEditTerm")?.value || "").trim();
    const yearHijri = (document.getElementById("esEditYear")?.value || "").trim();
    const principalName = (document.getElementById("esEditPrincipal")?.value || "").trim() || DEFAULT_PRINCIPAL;

    if (!title) {
      setStatus("esEditorStatus", "أدخل مسمى جدول الاختبارات أولاً (مثال: اختبارات الفترة الثانية).", "error");
      document.getElementById("esEditTitle")?.focus();
      return;
    }

    const filledGrades = Object.values(studioState.editing.grades)
      .filter(g => (g.posterDataUrl || g.posterUrl) || (g.exams && g.exams.length));

    if (!filledGrades.length) {
      setStatus("esEditorStatus", "ارفع صورة واحدة على الأقل أو أضف مادة واحدة قبل الحفظ.", "error");
      return;
    }

    studioState.saving = true;
    const setId = studioState.editing.setId;
    const now = firebase.firestore.FieldValue.serverTimestamp();
    setProgress(5);
    setStatus("esEditorStatus", `جاري حفظ «${title}» (${filledGrades.length} صفوف)...`, "info");

    try {
      // Save metadata doc
      await db.collection("examSchedules").doc(setId).set({
        schemaVersion: 2,
        kind: "scheduleSet",
        setId,
        title,
        termLabel,
        yearHijri,
        principalName,
        gradeIds: filledGrades.map(g => g.gradeId),
        gradeCount: filledGrades.length,
        visibleToParent: !!publishImmediately,
        updatedAt: now,
        ...(studioState.editing.isNew ? { createdAt: now } : {})
      }, { merge: true });

      // Save each grade doc individually (safe for 1MB Firestore limit)
      for (let i = 0; i < filledGrades.length; i++) {
        const g = filledGrades[i];
        const meta = GRADE_CATALOG.find(m => m.id === g.gradeId) || g;
        await db.collection("examSchedules").doc(`${setId}__${g.gradeId}`).set({
          schemaVersion: 2,
          kind: "scheduleGrade",
          setId,
          gradeId: g.gradeId,
          stage: meta.stage || g.stage || "primary",
          stageLabel: meta.stageLabel || g.stageLabel || "",
          gradeNum: meta.gradeNum || g.gradeNum || 1,
          gradeLabel: meta.gradeLabel || g.gradeLabel || "",
          shortLabel: meta.shortLabel || g.shortLabel || "",
          track: g.track || "",
          schoolTitle: meta.schoolTitle || g.schoolTitle || PRIMARY_SCHOOL,
          attendanceTime: g.attendanceTime || "",
          busTime: g.busTime || "",
          examStartTime: g.examStartTime || "",
          principalName,
          posterDataUrl: g.posterDataUrl || "",
          posterUrl: g.posterUrl || "",
          instructions: Array.isArray(g.instructions) ? g.instructions : [],
          exams: Array.isArray(g.exams) ? g.exams : [],
          visibleToParent: true,
          updatedAt: now
        });
        setProgress(10 + Math.round(((i + 1) / filledGrades.length) * 85));
      }

      if (publishImmediately) {
        await db.collection("systemSettings").doc("examScheduleDisplay").set({
          schemaVersion: 2,
          activeSetId: setId,
          showOfficialFinal: false,
          showLegacyCustom: false,
          updatedAt: now
        }, { merge: true });
      }

      setProgress(100);
      await loadStudioData();
      closeEditor();
      setStatus("esMainStatus", publishImmediately
        ? `🚀 تم حفظ «${title}» وتفعيله فورًا لولي الأمر والطالب (${filledGrades.length} صفوف)!`
        : `💾 تم حفظ «${title}» بنجاح كمسودة مخفية (${filledGrades.length} صفوف). يمكنك إظهاره في أي وقت بضغطة زر.`, "success");
    } catch (e) {
      console.error("[ScheduleStudio] Save error:", e);
      setStatus("esEditorStatus", "تعذر الحفظ: " + (e?.message || e), "error");
    } finally {
      studioState.saving = false;
      setTimeout(() => setProgress(null), 500);
    }
  }

  /* ==================== INIT DROPZONE ==================== */
  function bindDropzone() {
    const dz = document.getElementById("esDropzone");
    if (!dz || dz.dataset.bound) return;
    dz.dataset.bound = "1";
    dz.addEventListener("dragover", e => { e.preventDefault(); dz.classList.add("dragover"); });
    dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
    dz.addEventListener("drop", e => {
      e.preventDefault();
      dz.classList.remove("dragover");
      if (e.dataTransfer?.files?.length) handleBulkImages(e.dataTransfer.files);
    });
  }

  window.ExamStudio = {
    load: loadStudioData,
    openNewSet,
    cloneBuiltinSet,
    editSet,
    duplicateSet,
    deleteSet,
    activateSet,
    hideActive,
    deleteLegacyDocs,
    closeEditor,
    selectGrade,
    handleBulkImages,
    uploadSinglePoster,
    removeCurrentPoster,
    addRow,
    removeRow,
    autoFillDay,
    copyCurrentExamsToStage,
    togglePasteBox,
    applyPasteRows,
    runOcrForCurrent,
    saveSet,
    init() { bindDropzone(); return loadStudioData(); }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindDropzone);
  } else {
    bindDropzone();
  }
})();
