/* =====================================================================
   exam-json-import.js — استيراد الاختبارات الإلكترونية بصيغة JSON
   Self-contained, zero-breaking plugin for Rased & Madaresedu exam-admin.html
   Supports: mcq, truefalse, matching, fill, short, reading
   Supports: question & option images, pair images, points, order, sections
   Includes: validation report, live preview/edit, downloadable JSON template
   ===================================================================== */
(function () {
  "use strict";

  const VERSION = "20261229-1";
  let parsedQuestions = [];
  let validationIssues = [];
  let examMeta = null;

  const TYPE_LABELS = {
    mcq: "اختيار من متعدد",
    truefalse: "صح وخطأ",
    matching: "توصيل",
    fill: "أكمل الفراغ",
    short: "إجابة قصيرة",
    order: "ترتيب",
    reading: "فهم مقروء"
  };

  const TYPE_ALIASES = {
    mcq: "mcq",
    multiple_choice: "mcq",
    "multiple-choice": "mcq",
    choice: "mcq",
    single_choice: "mcq",
    tf: "truefalse",
    true_false: "truefalse",
    "true-false": "truefalse",
    truefalse: "truefalse",
    boolean: "truefalse",
    fill: "fill",
    fill_blank: "fill",
    fill_in_blank: "fill",
    fill_in_the_blank: "fill",
    blank: "fill",
    complete: "fill",
    matching: "matching",
    match: "matching",
    pairs: "matching",
    short: "short",
    short_answer: "short",
    essay: "short",
    order: "order",
    reading: "reading"
  };

  const TEMPLATE_JSON = {
    title: "اختبار تجريبي - نموذج استيراد JSON",
    description: "نموذج جاهز يوضح جميع أنواع الأسئلة المدعومة في النظام",
    durationMinutes: 20,
    sections: [
      { id: "sec1", title: "القسم الأول: الاختيار من متعدد والصح والخطأ" },
      { id: "sec2", title: "القسم الثاني: التوصيل وإكمال الفراغات" }
    ],
    questions: [
      {
        order: 1,
        section: "القسم الأول: الاختيار من متعدد والصح والخطأ",
        type: "mcq",
        text: "ما ناتج 5 × 6 ؟",
        imageUrl: "",
        points: 2,
        options: ["25", "30", "35", "40"],
        optionImages: ["", "", "", ""],
        correctIndex: 1
      },
      {
        order: 2,
        section: "القسم الأول: الاختيار من متعدد والصح والخطأ",
        type: "truefalse",
        text: "الرياض هي عاصمة المملكة العربية السعودية.",
        imageUrl: "",
        points: 1,
        correctIndex: 0
      },
      {
        order: 3,
        section: "القسم الثاني: التوصيل وإكمال الفراغات",
        type: "matching",
        text: "صِل كل دولة بعاصمتها الصحيحة:",
        imageUrl: "",
        points: 3,
        pairs: [
          { left: "السعودية", right: "الرياض", leftImageUrl: "", rightImageUrl: "" },
          { left: "مصر", right: "القاهرة", leftImageUrl: "", rightImageUrl: "" },
          { left: "الأردن", right: "عمّان", leftImageUrl: "", rightImageUrl: "" }
        ]
      },
      {
        order: 4,
        section: "القسم الثاني: التوصيل وإكمال الفراغات",
        type: "fill",
        text: "عدد أركان الإسلام _____ أركان.",
        imageUrl: "",
        points: 2,
        correctText: "خمسة"
      }
    ]
  };

  function esc(v) {
    return String(v ?? "").replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function normText(v) {
    return String(v ?? "").replace(/\s+/g, " ").trim();
  }

  function isValidImageRef(u) {
    const s = String(u || "").trim();
    if (!s) return true;
    return /^(https?:\/\/|data:image\/)/i.test(s);
  }

  function answerTokenToIndex(ans) {
    const s = normText(ans).toLowerCase();
    if (!s) return null;
    if (["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"].includes(s)) return Number(s);
    if (["true", "صح", "صحيح", "صواب", "t"].includes(s)) return 0;
    if (["false", "خطأ", "خطا", "f"].includes(s)) return 1;
    const letters = { a: 0, b: 1, c: 2, d: 3, e: 4, f: 5, "أ": 0, "ا": 0, "ب": 1, "ج": 2, "د": 3, "هـ": 4, "ه": 4 };
    if (letters[s] !== undefined) return letters[s];
    return null;
  }

  function parseJsonInput(rawText) {
    let s = String(rawText || "").trim();
    if (!s) throw new Error("الصق كود JSON أو اختر ملف .json أولًا.");

    // Strip markdown ```json ... ``` fences (handy when copied from ChatGPT/Gemini)
    const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fence) s = fence[1].trim();

    if (!s.startsWith("{") && !s.startsWith("[")) {
      const objStart = s.indexOf("{");
      const arrStart = s.indexOf("[");
      const start = objStart >= 0 && (arrStart < 0 || objStart < arrStart) ? objStart : arrStart;
      if (start >= 0) {
        const end = start === objStart ? s.lastIndexOf("}") : s.lastIndexOf("]");
        if (end > start) s = s.slice(start, end + 1);
      }
    }

    let data;
    try {
      data = JSON.parse(s);
    } catch (e) {
      throw new Error("صيغة JSON غير صالحة: " + e.message);
    }

    const list = Array.isArray(data)
      ? data
      : Array.isArray(data?.questions)
        ? data.questions
        : null;

    if (!list || !list.length) {
      throw new Error("لم يتم العثور على مصفوفة questions صالحة داخل ملف JSON.");
    }

    examMeta = Array.isArray(data) ? null : {
      title: normText(data.title || ""),
      description: normText(data.description || ""),
      durationMinutes: Number(data.durationMinutes || data.duration || 0) || 0,
      sections: Array.isArray(data.sections) ? data.sections : []
    };

    const issues = [];
    const defaultPts = Math.max(0.25, Number(document.getElementById("pdfDefaultPoints")?.value || 1) || 1);

    const out = list.map((raw, idx) => {
      const num = idx + 1;
      if (!raw || typeof raw !== "object") {
        issues.push({ level: "error", index: idx, msg: `السؤال #${num}: عنصر غير صالح.` });
        return null;
      }

      const rawType = String(raw.type || "").toLowerCase().trim();
      let type = TYPE_ALIASES[rawType] || "";

      // Normalize options + optionImages
      const rawOpts = Array.isArray(raw.options) ? raw.options : (Array.isArray(raw.choices) ? raw.choices : []);
      const options = [];
      const optionImages = [];
      const rawOptImgs = Array.isArray(raw.optionImages) ? raw.optionImages : [];

      rawOpts.forEach((o, j) => {
        if (o && typeof o === "object") {
          options.push(normText(o.text || o.label || ""));
          optionImages.push(String(o.imageUrl || o.image || rawOptImgs[j] || "").trim());
        } else {
          options.push(normText(o));
          optionImages.push(String(rawOptImgs[j] || "").trim());
        }
      });

      const pairs = Array.isArray(raw.pairs)
        ? raw.pairs.map((p) => ({
            left: normText(p?.left || ""),
            right: normText(p?.right || ""),
            leftImageUrl: String(p?.leftImageUrl || p?.leftImage || "").trim(),
            rightImageUrl: String(p?.rightImageUrl || p?.rightImage || "").trim()
          })).filter((p) => p.left || p.right || p.leftImageUrl || p.rightImageUrl)
        : [];

      if (!type) {
        if (pairs.length >= 2) type = "matching";
        else if (raw.passage) type = "reading";
        else if (options.length >= 2) type = "mcq";
        else type = "fill";
      }

      const text = normText(raw.text || raw.question || raw.stem || "");
      const section = normText(raw.section || raw.sectionTitle || "");
      const orderVal = Number(raw.order);
      const order = Number.isFinite(orderVal) && orderVal > 0 ? orderVal : num;
      const ptsRaw = Number(raw.points ?? raw.marks ?? raw.degree ?? defaultPts);
      const points = Number.isFinite(ptsRaw) && ptsRaw > 0 ? ptsRaw : defaultPts;
      const imageUrl = String(raw.imageUrl || raw.image || "").trim();

      let correctIndex = null;
      let correctText = normText(raw.correctText || raw.modelAnswer || "");
      const ansRaw = raw.correctIndex !== undefined
        ? raw.correctIndex
        : (raw.correctAnswer !== undefined ? raw.correctAnswer : raw.answer);

      if (type === "truefalse") {
        options.splice(0, options.length, "صح", "خطأ");
        optionImages.splice(0, optionImages.length);
        if (typeof ansRaw === "boolean") correctIndex = ansRaw ? 0 : 1;
        else if (typeof ansRaw === "number" && (ansRaw === 0 || ansRaw === 1)) correctIndex = ansRaw;
        else correctIndex = answerTokenToIndex(ansRaw);
        if (correctIndex !== 0 && correctIndex !== 1) correctIndex = null;
      } else if (type === "mcq" || type === "reading") {
        if (typeof ansRaw === "number" && Number.isFinite(ansRaw)) correctIndex = ansRaw;
        else if (ansRaw !== undefined && ansRaw !== null && String(ansRaw).trim() !== "") {
          const matchIdx = options.findIndex((o) => o && o.toLowerCase() === normText(ansRaw).toLowerCase());
          correctIndex = matchIdx >= 0 ? matchIdx : answerTokenToIndex(ansRaw);
        }
        if (correctIndex !== null && (correctIndex < 0 || correctIndex >= options.length)) {
          correctIndex = null;
        }
      } else if (!correctText && ansRaw !== undefined && ansRaw !== null) {
        correctText = normText(ansRaw);
      }

      if (imageUrl && !isValidImageRef(imageUrl)) {
        issues.push({ level: "warn", index: idx, msg: `السؤال #${num}: رابط الصورة يجب أن يبدأ بـ https:// أو data:image/.` });
      }
      optionImages.forEach((img, j) => {
        if (img && !isValidImageRef(img)) {
          issues.push({ level: "warn", index: idx, msg: `السؤال #${num}: صورة الاختيار ${j + 1} غير صالحة.` });
        }
      });

      return {
        include: true,
        order,
        section,
        type,
        text,
        imageUrl,
        points,
        options: ["mcq", "reading", "truefalse"].includes(type) ? options : [],
        optionImages: ["mcq", "reading"].includes(type) ? optionImages : [],
        correctIndex: ["mcq", "reading", "truefalse"].includes(type) ? correctIndex : null,
        correctText: ["fill", "short", "order"].includes(type) ? correctText : "",
        allowAnswerImage: raw.allowAnswerImage === true,
        pairs: type === "matching" ? pairs : [],
        passageTitle: type === "reading" ? normText(raw.passageTitle || "") : "",
        passage: type === "reading" ? String(raw.passage || "").trim() : ""
      };
    }).filter(Boolean);

    out.sort((a, b) => (a.order || 9999) - (b.order || 9999));
    return { questions: out, issues };
  }

  function validateQuestion(q, idx) {
    const errs = [];
    const n = idx + 1;
    if (!q.text) errs.push(`السؤال #${n}: نص السؤال فارغ.`);
    if (!q.points || q.points <= 0) errs.push(`السؤال #${n}: الدرجة غير صحيحة.`);
    if (q.type === "mcq" || q.type === "reading") {
      if (!q.options || q.options.length < 2) errs.push(`السؤال #${n}: يحتاج اختيارين على الأقل.`);
      if (q.options.some((o, j) => !o && !q.optionImages?.[j])) errs.push(`السؤال #${n}: يوجد اختيار فارغ بدون نص أو صورة.`);
      if (q.correctIndex === null || q.correctIndex < 0 || q.correctIndex >= q.options.length) {
        errs.push(`السؤال #${n}: لم يتم تحديد الإجابة الصحيحة.`);
      }
      if (q.type === "reading" && !q.passage) errs.push(`السؤال #${n}: قطعة الفهم المقروء فارغة.`);
    } else if (q.type === "truefalse") {
      if (q.correctIndex !== 0 && q.correctIndex !== 1) errs.push(`السؤال #${n}: حدد صح أو خطأ.`);
    } else if (q.type === "fill" || q.type === "short" || q.type === "order") {
      if (!q.correctText && !q.allowAnswerImage) errs.push(`السؤال #${n}: الإجابة النموذجية مطلوبة.`);
    } else if (q.type === "matching") {
      if (!q.pairs || q.pairs.length < 2) errs.push(`السؤال #${n}: التوصيل يحتاج زوجين على الأقل.`);
      else if (q.pairs.some((p) => (!p.left && !p.leftImageUrl) || (!p.right && !p.rightImageUrl))) {
        errs.push(`السؤال #${n}: يوجد زوج توصيل ناقص.`);
      }
    }
    return errs;
  }

  function injectStyles() {
    if (document.getElementById("ejiStyles")) return;
    const style = document.createElement("style");
    style.id = "ejiStyles";
    style.textContent = `
      .eji-trigger-btn{background:linear-gradient(135deg,#0f766e,#0891b2)!important;color:#fff!important;border:0!important}
      .eji-backdrop{position:fixed;inset:0;background:rgba(9,26,42,.66);z-index:2147481000;display:flex;align-items:center;justify-content:center;padding:14px;backdrop-filter:blur(3px);font-family:Cairo,Tahoma,Arial,sans-serif;direction:rtl}
      .eji-backdrop.hidden{display:none!important}
      .eji-modal{background:#fff;border-radius:18px;width:min(1040px,100%);max-height:92vh;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,.32)}
      .eji-head{background:linear-gradient(115deg,#083b64,#0f766e);color:#fff;padding:14px 20px;display:flex;justify-content:space-between;align-items:center;gap:12px}
      .eji-head h3{margin:0;font-size:17px;font-weight:900}
      .eji-body{padding:16px 20px;overflow:auto;flex:1;background:#f4f8fb}
      .eji-foot{padding:12px 20px;background:#fff;border-top:1px solid #dbe7ee;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px}
      .eji-top-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:12px}
      .eji-card{background:#fff;border:1px solid #d7e4ec;border-radius:13px;padding:14px;margin-bottom:12px}
      .eji-card label{display:block;font-weight:800;font-size:12.5px;color:#083b64;margin-bottom:6px}
      .eji-textarea{width:100%;min-height:130px;font-family:ui-monospace,Consolas,monospace;font-size:12px;direction:ltr;text-align:left;border:1.5px solid #c5d7e2;border-radius:10px;padding:10px;box-sizing:border-box}
      .eji-btn{border:0;border-radius:9px;padding:9px 15px;font:800 12.5px Cairo,Tahoma,sans-serif;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
      .eji-btn.primary{background:#083b64;color:#fff}
      .eji-btn.green{background:#0f766e;color:#fff}
      .eji-btn.gold{background:#b7791f;color:#fff}
      .eji-btn.alt{background:#e6eff4;color:#143d52}
      .eji-btn.danger{background:#fee2e6;color:#9b1c2e}
      .eji-btn:disabled{opacity:.55;cursor:not-allowed}
      .eji-status{padding:10px 14px;border-radius:10px;font-size:12.5px;font-weight:700;margin-bottom:12px;background:#e8f4fb;color:#0c4a6e;border:1px solid #bae6fd}
      .eji-status.ok{background:#e6f7f1;color:#0f5132;border-color:#a7e0cb}
      .eji-status.err{background:#fff0f2;color:#9b1c2e;border-color:#f5c2c9}
      .eji-q{background:#fff;border:1.5px solid #d5e3ec;border-radius:12px;padding:12px;margin-bottom:10px}
      .eji-q.invalid{border-color:#e05260;background:#fff8f9}
      .eji-q-head{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;padding-bottom:6px;border-bottom:1px solid #edf2f7}
      .eji-q-grid{display:grid;grid-template-columns:100px 150px 1fr 90px;gap:8px;margin-bottom:8px}
      .eji-q input[type=text],.eji-q input[type=number],.eji-q select,.eji-q textarea{width:100%;border:1px solid #c5d7e2;border-radius:8px;padding:7px 9px;font:600 12.5px Cairo,Tahoma,sans-serif;box-sizing:border-box}
      .eji-opt-row{display:flex;align-items:center;gap:8px;margin-bottom:6px}
      .eji-opt-row input[type=radio]{width:18px;height:18px;margin:0;flex-shrink:0}
      .eji-badge{border-radius:999px;padding:2px 9px;font-size:11px;font-weight:800;background:#e6eff4;color:#083b64}
      .eji-img-thumb{max-height:70px;border-radius:7px;border:1px solid #cbd5e1;margin-top:5px}
      .eji-stats{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px}
      @media(max-width:720px){.eji-top-grid,.eji-q-grid{grid-template-columns:1fr}}
    `;
    document.head.appendChild(style);
  }

  function ensureModal() {
    if (document.getElementById("ejiBackdrop")) return;
    injectStyles();
    const wrap = document.createElement("div");
    wrap.id = "ejiBackdrop";
    wrap.className = "eji-backdrop hidden";
    wrap.innerHTML = `
      <div class="eji-modal" role="dialog" aria-modal="true">
        <div class="eji-head">
          <h3>🧩 استيراد اختبار إلكتروني بصيغة JSON</h3>
          <button type="button" class="eji-btn alt" id="ejiCloseBtn">✕ إغلاق</button>
        </div>
        <div class="eji-body">
          <div class="eji-top-grid">
            <div class="eji-card">
              <label>1️⃣ ارفع ملف JSON من جهازك</label>
              <input id="ejiFileInput" type="file" accept=".json,application/json" style="width:100%;margin-bottom:10px">
              <button type="button" class="eji-btn gold" id="ejiDownloadTemplateBtn">⬇ تحميل نموذج JSON جاهز</button>
            </div>
            <div class="eji-card">
              <label>📋 أنواع الأسئلة المدعومة</label>
              <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
                <span class="eji-badge">اختيار من متعدد</span>
                <span class="eji-badge">صح وخطأ</span>
                <span class="eji-badge">توصيل</span>
                <span class="eji-badge">أكمل الفراغ</span>
                <span class="eji-badge">صور الأسئلة والخيارات</span>
                <span class="eji-badge">الأقسام والترتيب</span>
              </div>
              <p style="font-size:11.5px;color:#556b7a;margin:8px 0 0">لا يتم المساس بأي أسئلة أو اختبارات سابقة أو محاولات طلاب.</p>
            </div>
          </div>

          <div class="eji-card">
            <label>2️⃣ أو الصق كود JSON مباشرة هنا (يقبل أيضًا كود منسوخ من ChatGPT / Gemini)</label>
            <textarea id="ejiRawInput" class="eji-textarea" placeholder='{"questions":[{"type":"mcq","text":"...","options":["أ","ب"],"correctIndex":0,"points":1}]}'></textarea>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
              <button type="button" class="eji-btn primary" id="ejiParseBtn">🔍 تحليل وفحص JSON ومعاينة الأسئلة</button>
              <button type="button" class="eji-btn alt" id="ejiClearBtn">مسح</button>
            </div>
          </div>

          <div id="ejiStatus" class="eji-status">ارفع ملف JSON أو الصق الكود ثم اضغط «تحليل وفحص JSON».</div>
          <div id="ejiStats" class="eji-stats"></div>
          <div id="ejiPreview"></div>
        </div>
        <div class="eji-foot">
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="eji-btn alt" id="ejiSelectAllBtn">✅ تحديد الكل</button>
            <button type="button" class="eji-btn alt" id="ejiUnselectAllBtn">⬜ إلغاء التحديد</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="eji-btn green" id="ejiSaveBtn" disabled>💾 حفظ الأسئلة المحددة في الاختبار</button>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(wrap);

    wrap.addEventListener("click", (e) => { if (e.target === wrap) closeModal(); });
    document.getElementById("ejiCloseBtn").addEventListener("click", closeModal);
    document.getElementById("ejiDownloadTemplateBtn").addEventListener("click", downloadTemplate);
    document.getElementById("ejiParseBtn").addEventListener("click", handleParse);
    document.getElementById("ejiClearBtn").addEventListener("click", clearAll);
    document.getElementById("ejiFileInput").addEventListener("change", handleFilePick);
    document.getElementById("ejiSelectAllBtn").addEventListener("click", () => toggleAll(true));
    document.getElementById("ejiUnselectAllBtn").addEventListener("click", () => toggleAll(false));
    document.getElementById("ejiSaveBtn").addEventListener("click", handleSave);
  }

  function setStatus(msg, kind) {
    const el = document.getElementById("ejiStatus");
    if (!el) return;
    el.textContent = msg;
    el.className = "eji-status" + (kind ? " " + kind : "");
  }

  function openModal() {
    ensureModal();
    if (!window.selectedExamId && typeof selectedExamId !== "undefined" && !selectedExamId) {
      alert("افتح اختبارًا أولًا أو احفظ بيانات الاختبار قبل استيراد الأسئلة.");
      return;
    }
    document.getElementById("ejiBackdrop").classList.remove("hidden");
  }

  function closeModal() {
    document.getElementById("ejiBackdrop")?.classList.add("hidden");
  }

  function downloadTemplate() {
    const blob = new Blob([JSON.stringify(TEMPLATE_JSON, null, 2)], { type: "application/json;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "madares-exam-template.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    setStatus("تم تحميل نموذج JSON الجاهز بنجاح ✅", "ok");
  }

  async function handleFilePick(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      const txt = await f.text();
      document.getElementById("ejiRawInput").value = txt;
      handleParse();
    } catch (err) {
      setStatus("تعذر قراءة الملف: " + err.message, "err");
    }
  }

  function clearAll() {
    parsedQuestions = [];
    validationIssues = [];
    examMeta = null;
    document.getElementById("ejiRawInput").value = "";
    document.getElementById("ejiFileInput").value = "";
    document.getElementById("ejiPreview").innerHTML = "";
    document.getElementById("ejiStats").innerHTML = "";
    document.getElementById("ejiSaveBtn").disabled = true;
    setStatus("تم المسح. ارفع ملف JSON جديدًا أو الصق الكود.", "");
  }

  function handleParse() {
    const raw = document.getElementById("ejiRawInput").value;
    try {
      const res = parseJsonInput(raw);
      parsedQuestions = res.questions;
      validationIssues = res.issues;
      renderPreview();
    } catch (e) {
      parsedQuestions = [];
      document.getElementById("ejiPreview").innerHTML = "";
      document.getElementById("ejiStats").innerHTML = "";
      document.getElementById("ejiSaveBtn").disabled = true;
      setStatus("❌ " + e.message, "err");
    }
  }

  function toggleAll(checked) {
    parsedQuestions.forEach((q) => { q.include = checked; });
    renderPreview();
  }

  function renderPreview() {
    const box = document.getElementById("ejiPreview");
    const stats = document.getElementById("ejiStats");
    if (!parsedQuestions.length) {
      box.innerHTML = "";
      stats.innerHTML = "";
      document.getElementById("ejiSaveBtn").disabled = true;
      return;
    }

    const totalErrs = [];
    parsedQuestions.forEach((q, i) => {
      if (q.include !== false) totalErrs.push(...validateQuestion(q, i));
    });
    const selected = parsedQuestions.filter((q) => q.include !== false);
    const totalPts = selected.reduce((s, q) => s + Number(q.points || 0), 0);

    const counts = {};
    selected.forEach((q) => { counts[q.type] = (counts[q.type] || 0) + 1; });
    stats.innerHTML = [
      `<span class="eji-badge">المحدد: ${selected.length} / ${parsedQuestions.length}</span>`,
      `<span class="eji-badge">مجموع الدرجات: ${totalPts}</span>`,
      ...Object.entries(counts).map(([t, c]) => `<span class="eji-badge">${esc(TYPE_LABELS[t] || t)}: ${c}</span>`)
    ].join("");

    if (totalErrs.length) {
      setStatus(`⚠️ يوجد ${totalErrs.length} ملاحظة تحتاج مراجعة قبل الحفظ:\n• ` + totalErrs.slice(0, 6).join("\n• "), "err");
    } else if (validationIssues.length) {
      setStatus(`تم تحليل ${parsedQuestions.length} سؤالًا بنجاح ✅ (${validationIssues.length} تحذير بسيط في الصور). راجع الأسئلة ثم اضغط حفظ.`, "ok");
    } else {
      setStatus(`تم التحقق من ${parsedQuestions.length} سؤالًا بنجاح ✅ جاهزة للحفظ داخل الاختبار.`, "ok");
    }

    document.getElementById("ejiSaveBtn").disabled = selected.length === 0;

    box.innerHTML = parsedQuestions.map((q, i) => {
      const qErrs = validateQuestion(q, i);
      let bodyHtml = "";
      if (q.type === "mcq" || q.type === "reading") {
        bodyHtml = (q.options || []).map((o, j) => `
          <div class="eji-opt-row">
            <input type="radio" name="eji_ans_${i}" ${Number(q.correctIndex) === j ? "checked" : ""} onchange="window.__ejiSetCorrect(${i},${j})">
            <input type="text" value="${esc(o)}" placeholder="نص الاختيار ${j + 1}" oninput="window.__ejiSetOpt(${i},${j},this.value)">
            ${q.optionImages?.[j] ? `<img class="eji-img-thumb" src="${esc(q.optionImages[j])}" alt="">` : ""}
          </div>`).join("");
      } else if (q.type === "truefalse") {
        bodyHtml = ["صح", "خطأ"].map((lbl, j) => `
          <label style="display:inline-flex;align-items:center;gap:6px;margin-left:16px;font-weight:700">
            <input type="radio" name="eji_ans_${i}" ${Number(q.correctIndex) === j ? "checked" : ""} onchange="window.__ejiSetCorrect(${i},${j})"> ${lbl}
          </label>`).join("");
      } else if (q.type === "fill" || q.type === "short" || q.type === "order") {
        bodyHtml = `<label>الإجابة الصحيحة:</label><input type="text" value="${esc(q.correctText || "")}" oninput="window.__ejiSetField(${i},'correctText',this.value)">`;
      } else if (q.type === "matching") {
        bodyHtml = (q.pairs || []).map((p, j) => `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px">
            <input type="text" value="${esc(p.left)}" placeholder="الطرف الأول" oninput="window.__ejiSetPair(${i},${j},'left',this.value)">
            <input type="text" value="${esc(p.right)}" placeholder="المطابقة الصحيحة" oninput="window.__ejiSetPair(${i},${j},'right',this.value)">
          </div>`).join("");
      }

      return `
        <div class="eji-q ${qErrs.length ? "invalid" : ""}">
          <div class="eji-q-head">
            <label style="display:inline-flex;align-items:center;gap:7px;margin:0;cursor:pointer">
              <input type="checkbox" ${q.include !== false ? "checked" : ""} onchange="window.__ejiToggle(${i},this.checked)">
              <b>سؤال #${i + 1}</b>
              <span class="eji-badge">${esc(TYPE_LABELS[q.type] || q.type)}</span>
            </label>
            <button type="button" class="eji-btn danger" style="padding:4px 9px;font-size:11px" onclick="window.__ejiRemove(${i})">🗑 حذف</button>
          </div>
          <div class="eji-q-grid">
            <div><label>الترتيب</label><input type="number" min="1" value="${esc(q.order)}" onchange="window.__ejiSetField(${i},'order',Number(this.value)||1)"></div>
            <div><label>النوع</label>
              <select onchange="window.__ejiChangeType(${i},this.value)">
                ${Object.entries(TYPE_LABELS).map(([k, lbl]) => `<option value="${k}" ${q.type === k ? "selected" : ""}>${lbl}</option>`).join("")}
              </select>
            </div>
            <div><label>القسم (اختياري)</label><input type="text" value="${esc(q.section || "")}" placeholder="مثال: القسم الأول" oninput="window.__ejiSetField(${i},'section',this.value)"></div>
            <div><label>الدرجة</label><input type="number" min="0.25" step="0.25" value="${esc(q.points)}" onchange="window.__ejiSetField(${i},'points',Number(this.value)||1)"></div>
          </div>
          <div style="margin-bottom:8px">
            <label>نص السؤال</label>
            <textarea style="min-height:54px" oninput="window.__ejiSetField(${i},'text',this.value)">${esc(q.text)}</textarea>
            ${q.imageUrl ? `<img class="eji-img-thumb" src="${esc(q.imageUrl)}" alt="صورة السؤال">` : ""}
          </div>
          <div>${bodyHtml}</div>
          ${qErrs.length ? `<div style="margin-top:6px;color:#9b1c2e;font-size:11.5px;font-weight:700">⚠️ ${esc(qErrs.join(" | "))}</div>` : ""}
        </div>`;
    }).join("");
  }

  async function handleSave() {
    const examId = typeof selectedExamId !== "undefined" ? selectedExamId : window.selectedExamId;
    if (!examId) { alert("لا يوجد اختبار مفتوح حاليًا."); return; }

    const selected = parsedQuestions.filter((q) => q.include !== false);
    if (!selected.length) { alert("حدد سؤالًا واحدًا على الأقل."); return; }

    const errs = [];
    selected.forEach((q, i) => errs.push(...validateQuestion(q, i)));
    if (errs.length) {
      setStatus("❌ صحح الملاحظات التالية قبل الحفظ:\n• " + errs.slice(0, 8).join("\n• "), "err");
      return;
    }

    if (!confirm(`هل تريد إضافة ${selected.length} سؤالًا إلى الاختبار الحالي؟`)) return;

    const btn = document.getElementById("ejiSaveBtn");
    btn.disabled = true;
    btn.textContent = "⏳ جاري الحفظ في Firebase...";

    try {
      const existingSnap = await db.collection("onlineExams").doc(examId).collection("questions").get();
      let baseOrder = existingSnap.size;
      const ordered = [...selected].sort((a, b) => (a.order || 9999) - (b.order || 9999));

      for (let start = 0; start < ordered.length; start += 400) {
        const batch = db.batch();
        const chunk = ordered.slice(start, start + 400);

        chunk.forEach((q, idx) => {
          const ref = db.collection("onlineExams").doc(examId).collection("questions").doc();
          const data = {
            type: q.type,
            text: String(q.text || "").trim(),
            points: Number(q.points || 1),
            textDirection: /[\u0600-\u06FF]/.test(String(q.text || "")) ? "rtl" : "ltr",
            order: baseOrder + start + idx + 1,
            section: String(q.section || "").trim(),
            imageUrl: String(q.imageUrl || "").trim(),
            imagePath: "",
            importedFrom: "json",
            createdBy: (typeof currentUser !== "undefined" ? currentUser : "") || "",
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
          };

          if (q.type === "mcq" || q.type === "reading") {
            data.options = (q.options || []).map((x) => String(x || "").trim());
            data.optionImages = (q.optionImages || []).map((x) => String(x || "").trim());
            data.correctIndex = Number(q.correctIndex);
            if (q.type === "reading") {
              data.passage = String(q.passage || "").trim();
              data.passageTitle = String(q.passageTitle || "").trim();
              data.passageGroupId = "reading_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
            }
          } else if (q.type === "truefalse") {
            data.options = ["صح", "خطأ"];
            data.optionImages = [];
            data.correctIndex = Number(q.correctIndex);
          } else if (["fill", "short", "order"].includes(q.type)) {
            data.correctText = String(q.correctText || "").trim();
            data.allowAnswerImage = q.allowAnswerImage === true;
          } else if (q.type === "matching") {
            data.pairs = (q.pairs || []).map((p) => ({
              left: String(p?.left || "").trim(),
              right: String(p?.right || "").trim(),
              leftImageUrl: String(p?.leftImageUrl || "").trim(),
              rightImageUrl: String(p?.rightImageUrl || "").trim()
            }));
          }

          batch.set(ref, data);
        });

        await batch.commit();
      }

      if (typeof loadQuestions === "function") await loadQuestions();
      if (typeof loadExams === "function") await loadExams();

      setStatus(`✅ تم استيراد وحفظ ${selected.length} سؤالًا بنجاح داخل الاختبار!`, "ok");
      setTimeout(() => { closeModal(); }, 900);
    } catch (e) {
      console.error("JSON EXAM IMPORT ERROR:", e);
      setStatus("❌ تعذر الحفظ: " + (e.message || e), "err");
    } finally {
      btn.disabled = false;
      btn.textContent = "💾 حفظ الأسئلة المحددة في الاختبار";
    }
  }

  // Global tiny handlers for inline preview edits
  window.__ejiToggle = (i, v) => { if (parsedQuestions[i]) { parsedQuestions[i].include = v; renderPreview(); } };
  window.__ejiRemove = (i) => { parsedQuestions.splice(i, 1); renderPreview(); };
  window.__ejiSetField = (i, k, v) => { if (parsedQuestions[i]) parsedQuestions[i][k] = v; };
  window.__ejiSetCorrect = (i, j) => { if (parsedQuestions[i]) parsedQuestions[i].correctIndex = Number(j); };
  window.__ejiSetOpt = (i, j, v) => { if (parsedQuestions[i]?.options) parsedQuestions[i].options[j] = v; };
  window.__ejiSetPair = (i, j, side, v) => { if (parsedQuestions[i]?.pairs?.[j]) parsedQuestions[i].pairs[j][side] = v; };
  window.__ejiChangeType = (i, newType) => {
    const q = parsedQuestions[i];
    if (!q) return;
    q.type = newType;
    if (newType === "truefalse") { q.options = ["صح", "خطأ"]; q.optionImages = []; q.correctIndex = null; }
    else if (newType === "mcq" && (!q.options || q.options.length < 2)) { q.options = ["", "", "", ""]; q.optionImages = ["", "", "", ""]; }
    else if (newType === "matching" && (!q.pairs || q.pairs.length < 2)) { q.pairs = [{ left: "", right: "", leftImageUrl: "", rightImageUrl: "" }, { left: "", right: "", leftImageUrl: "", rightImageUrl: "" }]; }
    renderPreview();
  };

  function injectButton() {
    if (document.getElementById("ejiOpenBtn")) return;
    injectStyles();
    const actionsRow = document.querySelector(".pdf-import-actions");
    if (!actionsRow) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "ejiOpenBtn";
    btn.className = "eji-trigger-btn";
    btn.textContent = "🧩 استيراد اختبار JSON";
    btn.addEventListener("click", openModal);

    const pdfBtn = actionsRow.querySelector("button");
    if (pdfBtn && pdfBtn.nextSibling) actionsRow.insertBefore(btn, pdfBtn.nextSibling);
    else actionsRow.appendChild(btn);
  }

  window.openExamJsonImport = openModal;
  window.EXAM_JSON_IMPORT_VERSION = VERSION;

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", injectButton);
  else injectButton();
})();
