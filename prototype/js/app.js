/**
 * Bộ điều phối chính của Web App PyGuard 10
 * Kết nối Trình soạn thảo CodeMirror, PyodideRunner, Pedagogical Guardrails & ResearchLogger
 */

import { EXERCISES } from "./exercises.js";
import { PyodideRunner } from "./pyodide-runner.js";
import { ResearchLogger } from "./logger.js";
import { formatErrorCategoryVi, TIER_META } from "./guardrails.js";
import {
  getAIModeLabel,
  loadAISettings,
  requestPedagogicalHint,
  saveAISettings
} from "./llm-client.js";

const runner = new PyodideRunner();
const logger = new ResearchLogger();

const state = {
  currentExercise: null,
  savedCodeByEx: {},
  lastEvalResult: null,
  unlockedTier: 1, // Mở khóa tuần tự gắn kiểm chứng AST diff: 1 -> 2 -> 3; Tầng 4 mở khi >= 80% test
  viewedTier1: false,
  viewedTier2: false,
  astSigAtTier1: null,
  astSigAtTier2: null,
  lastAstSig: null,
  solvedSet: new Set(logger.getSummaryStats().solvedIds),
  aiSettings: loadAISettings(),
  editor: null,
  traceIndex: 0
};

// DOM references
const $ = (id) => document.getElementById(id);

function initEditor() {
  const textarea = $("code-editor");
  if (typeof window.CodeMirror === "function") {
    state.editor = window.CodeMirror.fromTextArea(textarea, {
      mode: "python",
      theme: "default",
      lineNumbers: true,
      indentUnit: 4,
      tabSize: 4,
      indentWithTabs: false,
      matchBrackets: true,
      lineWrapping: false,
      extraKeys: {
        Tab: (cm) => cm.replaceSelection("    ", "end"),
        "Ctrl-Enter": () => handleRunCode(),
        "Cmd-Enter": () => handleRunCode()
      }
    });
  } else {
    // Fallback textarea nếu offline không tải được CDN CodeMirror
    textarea.classList.add("fallback-editor");
    textarea.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        textarea.value =
          textarea.value.substring(0, start) + "    " + textarea.value.substring(end);
        textarea.selectionStart = textarea.selectionEnd = start + 4;
      }
    });
  }
}

function getEditorCode() {
  return state.editor ? state.editor.getValue() : $("code-editor").value;
}

function setEditorCode(code) {
  if (state.editor) {
    state.editor.setValue(code);
    state.editor.clearHistory();
  } else {
    $("code-editor").value = code;
  }
}

function clearEditorErrorHighlights() {
  if (!state.editor) return;
  state.editor.eachLine((lineHandle) => {
    state.editor.removeLineClass(lineHandle, "background", "cm-error-line");
  });
}

function highlightEditorLine(lineNo) {
  clearEditorErrorHighlights();
  if (!state.editor || !lineNo || lineNo < 1) return;
  state.editor.addLineClass(lineNo - 1, "background", "cm-error-line");
}

function renderExerciseList() {
  const container = $("exercise-list");
  container.innerHTML = "";
  for (const ex of EXERCISES) {
    const btn = document.createElement("button");
    btn.className = "ex-item" + (ex.id === state.currentExercise.id ? " active" : "");
    btn.dataset.exId = ex.id;
    const isSolved = state.solvedSet.has(ex.id);
    btn.innerHTML = `
      <div class="ex-item-top">
        <span class="ex-code">${ex.code}</span>
        <span class="ex-badge ${isSolved ? "solved" : ""}">${isSolved ? "✓ Hoàn thành" : ex.difficulty}</span>
      </div>
      <div class="ex-title">${ex.title}</div>
      <div class="ex-topic">${ex.topic}</div>
    `;
    btn.addEventListener("click", () => selectExercise(ex.id));
    container.appendChild(btn);
  }
}

function selectExercise(exId) {
  const found = EXERCISES.find((e) => e.id === exId) || EXERCISES[0];

  // Lưu code hiện tại trước khi chuyển sang bài khác
  if (state.currentExercise && state.currentExercise.id !== found.id) {
    state.savedCodeByEx[state.currentExercise.id] = getEditorCode();
  }

  state.currentExercise = found;
  state.lastEvalResult = null;
  state.unlockedTier = 1;
  state.viewedTier1 = false;
  state.viewedTier2 = false;
  state.astSigAtTier1 = null;
  state.astSigAtTier2 = null;
  state.lastAstSig = null;
  state.traceIndex = 0;

  logger.markExerciseOpened(found.id);

  // Cập nhật UI đề bài
  $("ex-header-code").textContent = found.code;
  $("ex-header-title").textContent = found.title;
  $("ex-curriculum-ref").textContent = found.curriculumRef;
  $("ex-target-error").textContent = found.targetError;
  $("ex-description").innerHTML = found.description;

  const codeToLoad = state.savedCodeByEx[found.id] ?? found.starterCode;
  setEditorCode(codeToLoad);
  clearEditorErrorHighlights();

  renderExerciseList();
  renderTestCasesPlaceholder(found.testCases);
  resetDiagnosticPanels();
  updateTierButtons();
  resetAIResponseCard();
}

function renderTestCasesPlaceholder(testCases) {
  const tbody = $("test-cases-body");
  tbody.innerHTML = testCases
    .map(
      (tc) => `
      <tr>
        <td>
          <div class="tc-name">${escapeHtml(tc.name)}</div>
          <span class="pill ${tc.type === "boundary" ? "pill-warn" : "pill-neutral"}">
            ${tc.type === "boundary" ? "Vùng biên" : "Thường"}
          </span>
        </td>
        <td><code>${escapeHtml(formatArgs(tc.args))}</code></td>
        <td><code>${escapeHtml(JSON.stringify(tc.expected))}</code></td>
        <td class="muted">—</td>
        <td><span class="pill pill-neutral">Chưa chạy</span></td>
      </tr>
    `
    )
    .join("");
  $("test-summary-badge").textContent = `0/${testCases.length} đạt`;
  $("test-summary-badge").className = "pill pill-neutral";
}

function resetDiagnosticPanels() {
  $("output-panel").innerHTML = `
    <div class="empty-state">
      Nhấn <strong>▶ Chạy &amp; Kiểm thử</strong> (hoặc <code>Ctrl + Enter</code>) để Pyodide kiểm tra cú pháp, chạy bộ test và theo dõi biến từng bước.
    </div>
  `;
  $("trace-panel").innerHTML = `
    <div class="empty-state">
      Sau khi chạy chương trình, bảng theo dõi từng dòng lệnh và giá trị biến sẽ hiển thị tại đây (tương đương công cụ Breakpoint trong Tin học 10).
    </div>
  `;
  $("quality-panel").innerHTML = `
    <div class="empty-state">
      Chạy chương trình để xem đánh giá tự động theo 4 tiêu chí <strong>Hoàn thiện chương trình Python lớp 10</strong>.
    </div>
  `;
}

function resetAIResponseCard() {
  $("ai-response-box").innerHTML = `
    <div class="ai-welcome">
      <div class="shield-banner">
        🛡️ <strong>Hàng rào Sư phạm 3 lớp đang hoạt động</strong>
      </div>
      <p>
        Hệ thống <strong>PyGuard 10</strong> không viết hộ chương trình hoàn chỉnh.
        Hãy nhấn <strong>Chạy &amp; Kiểm thử</strong> trước, xem <strong>Tầng 1</strong>, sau đó <strong>tự chỉnh sửa câu lệnh thực chất (kiểm chứng AST)</strong> rồi chạy lại nếu cần mở <strong>Tầng 2 → Tầng 3</strong>.
      </p>
      <p class="small-note">
        Khi đạt từ <strong>80% bộ dữ liệu kiểm thử</strong> trở lên, <strong>Tầng 4 (Hoàn thiện &amp; Phản tư)</strong> sẽ mở khóa giúp em xử lý nốt dữ liệu biên, tối ưu mã theo chuẩn PEP 8 và lưu Nhật ký phản tư!
      </p>
    </div>
  `;
}

function updateTierButtons() {
  const hasRun = Boolean(state.lastEvalResult);
  const allPassed = Boolean(state.lastEvalResult?.all_passed);
  const refinementUnlocked = Boolean(state.lastEvalResult?.refinement_unlocked);

  for (let t = 1; t <= 4; t++) {
    const btn = $(`btn-tier-${t}`);
    if (!btn) continue;

    let unlocked = false;
    if (t === 1) unlocked = hasRun && !allPassed;
    else if (t === 2) unlocked = hasRun && !allPassed && state.unlockedTier >= 2;
    else if (t === 3) unlocked = hasRun && !allPassed && state.unlockedTier >= 3;
    else if (t === 4) unlocked = hasRun && refinementUnlocked;

    btn.disabled = !unlocked;
    btn.classList.toggle("unlocked", unlocked);
    btn.classList.toggle("locked", !unlocked);
    const lockIcon = btn.querySelector(".lock-icon");
    if (lockIcon) {
      if (t === 4) {
        lockIcon.textContent = refinementUnlocked ? "✨" : "🔒";
      } else if (allPassed) {
        lockIcon.textContent = "✓";
      } else {
        lockIcon.textContent = unlocked ? "🔓" : "🔒";
      }
    }
  }

  const hintEl = $("tier-unlock-hint");
  if (!hintEl) return;
  if (!hasRun) {
    hintEl.innerHTML = "Nhấn <strong>▶ Chạy &amp; Kiểm thử</strong> trước để mở Tầng 1.";
  } else if (allPassed) {
    hintEl.innerHTML =
      "🎉 Đạt 100% bộ kiểm thử! Mở <strong>Tầng 4</strong> để tối ưu mã nguồn và viết Nhật ký phản tư.";
  } else if (refinementUnlocked) {
    hintEl.innerHTML =
      "✨ Đạt ≥ 80% bộ kiểm thử (<code>REFINEMENT_READY</code>): <strong>Tầng 4</strong> đã mở để hoàn thiện nốt trường hợp biên &amp; tối ưu mã!";
  } else if (state.viewedTier2 && state.unlockedTier < 3) {
    hintEl.innerHTML =
      "🔒 Đã xem Tầng 2 — Em hãy <strong>tự chỉnh sửa câu lệnh Python</strong> rồi bấm <strong>Chạy &amp; Kiểm thử</strong> (kiểm chứng AST) để mở Tầng 3 nếu vẫn lỗi.";
  } else if (state.viewedTier1 && state.unlockedTier < 2) {
    hintEl.innerHTML =
      "🔒 Đã xem Tầng 1 — Em hãy <strong>tự chỉnh sửa câu lệnh Python</strong> rồi bấm <strong>Chạy &amp; Kiểm thử</strong> (kiểm chứng AST) để mở Tầng 2 nếu vẫn lỗi.";
  } else {
    hintEl.innerHTML = `🔓 Đang mở đến <strong>Tầng ${state.unlockedTier}</strong> (${state.lastEvalResult.state_code}). Hãy tự sửa trước khi nâng tầng sâu hơn.`;
  }
}

async function handleRunCode() {
  const runBtn = $("btn-run");
  const code = getEditorCode();
  const exercise = state.currentExercise;

  if (!runner.isReady) {
    showToast("Pyodide đang tải, vui lòng chờ vài giây...", "warn");
    return;
  }

  runBtn.disabled = true;
  runBtn.textContent = "⏳ Đang chạy...";

  try {
    const evalResult = await runner.runAndEvaluate(code, exercise);
    const astChanged =
      state.lastAstSig !== null && evalResult.ast_signature !== state.lastAstSig;
    state.lastAstSig = evalResult.ast_signature;
    state.lastEvalResult = evalResult;
    state.traceIndex = 0;

    // Hàng rào Lớp 1: Kiểm chứng chỉnh sửa cấu trúc AST thực chất trước khi mở Tầng 2 / Tầng 3
    let newlyUnlockedTier = 0;
    if (!evalResult.all_passed) {
      if (
        state.viewedTier1 &&
        state.unlockedTier < 2 &&
        state.astSigAtTier1 &&
        evalResult.ast_signature !== state.astSigAtTier1
      ) {
        state.unlockedTier = 2;
        newlyUnlockedTier = 2;
      } else if (
        state.viewedTier2 &&
        state.unlockedTier < 3 &&
        state.astSigAtTier2 &&
        evalResult.ast_signature !== state.astSigAtTier2
      ) {
        state.unlockedTier = 3;
        newlyUnlockedTier = 3;
      }
    }

    renderOutputPanel(evalResult);
    renderTestCasesResult(evalResult);
    renderTracePanel(evalResult);
    renderQualityPanel(evalResult);

    if (evalResult.error_line) {
      highlightEditorLine(evalResult.error_line);
    } else {
      clearEditorErrorHighlights();
    }

    const wasAlreadySolved = state.solvedSet.has(exercise.id);
    logger.logEvent({
      exerciseId: exercise.id,
      eventType: "RUN_CODE",
      stateCode: evalResult.state_code,
      errorCategory: evalResult.error_category,
      errorType: evalResult.error_type,
      passedTests: evalResult.passed_count,
      totalTests: evalResult.total_count,
      astChanged,
      qualityScore: evalResult.quality?.total ?? 0
    });

    if (evalResult.all_passed) {
      state.solvedSet.add(exercise.id);
      if (!wasAlreadySolved) {
        logger.logEvent({
          exerciseId: exercise.id,
          eventType: "SOLVED",
          stateCode: evalResult.state_code,
          errorCategory: "none",
          passedTests: evalResult.passed_count,
          totalTests: evalResult.total_count,
          astChanged,
          qualityScore: evalResult.quality?.total ?? 0
        });
      }
      renderExerciseList();
      showToast(
        `Chúc mừng! Đạt ${evalResult.passed_count}/${evalResult.total_count} trường hợp kiểm thử. Tầng 4 (Hoàn thiện & Phản tư) đã sẵn sàng!`,
        "success"
      );
    } else if (evalResult.refinement_unlocked) {
      showToast(
        `Đạt ${evalResult.passed_count}/${evalResult.total_count} (≥80%, REFINEMENT_READY)! Tầng 4 đã mở để hoàn thiện nốt trường hợp biên & tối ưu mã.`,
        "success"
      );
    } else if (newlyUnlockedTier > 0) {
      showToast(
        `Hệ thống đã ghi nhận chỉnh sửa AST thực chất — Đã mở khóa Tầng ${newlyUnlockedTier}!`,
        "info"
      );
    } else {
      showToast(
        `Phát hiện ${formatErrorCategoryVi(evalResult.error_category)} [${evalResult.state_code}] (${evalResult.passed_count}/${evalResult.total_count} đạt).`,
        "info"
      );
    }

    updateTierButtons();
    updateHeaderLogCount();
  } catch (err) {
    $("output-panel").innerHTML = `<div class="error-box">Lỗi hệ thống khi chạy mã: ${escapeHtml(
      err.message
    )}</div>`;
  } finally {
    runBtn.disabled = false;
    runBtn.textContent = "▶ Chạy & Kiểm thử";
  }
}

function renderOutputPanel(res) {
  const catClassMap = {
    syntax: "cat-syntax",
    runtime: "cat-runtime",
    logic: "cat-logic",
    none: "cat-ok"
  };
  const catLabel =
    res.all_passed
      ? "✅ REFINEMENT_READY – Vượt qua 100% bộ dữ liệu kiểm thử"
      : res.refinement_unlocked
      ? `✨ REFINEMENT_READY – Đạt ${Math.round((res.passed_ratio || 0) * 100)}% bộ kiểm thử (còn trường hợp biên)`
      : `[${res.state_code || "LOGIC_ERR"}] ${formatErrorCategoryVi(res.error_category)}${
          res.error_type ? ` (${res.error_type})` : ""
        }`;

  const lineChip = res.error_line
    ? `<span class="pill pill-danger">Dòng ${res.error_line}</span>`
    : "";

  const stdoutBlock = res.stdout
    ? `<div class="console-section">
         <div class="console-label">Đầu ra màn hình (print / stdout):</div>
         <pre class="console-pre">${escapeHtml(res.stdout)}</pre>
       </div>`
    : "";

  const errorBlock =
    res.status !== "passed"
      ? `<div class="console-section">
           <div class="console-label">Chi tiết chẩn đoán / Traceback:</div>
           <pre class="console-pre error-pre">${escapeHtml(
             res.traceback || res.error_message || "Kiểm tra các test case chưa đạt ở cột bên trái."
           )}</pre>
         </div>`
      : `<div class="success-note">
           Chương trình đã chạy chính xác với cả dữ liệu thông thường và vùng biên!
           Hãy mở <strong>Tầng 4 – Hoàn thiện &amp; Phản tư</strong> bên phải để nâng cao chất lượng mã và lưu bài học rút ra.
         </div>`;

  $("output-panel").innerHTML = `
    <div class="diag-banner ${catClassMap[res.error_category] || "cat-logic"}">
      <span>${escapeHtml(catLabel)}</span>
      ${lineChip}
    </div>
    ${stdoutBlock}
    ${errorBlock}
  `;
}

function renderTestCasesResult(res) {
  const tbody = $("test-cases-body");
  tbody.innerHTML = res.test_results
    .map(
      (tc) => `
      <tr class="${tc.passed ? "row-pass" : "row-fail"}">
        <td>
          <div class="tc-name">${escapeHtml(tc.name)}</div>
          <span class="pill ${tc.type === "boundary" ? "pill-warn" : "pill-neutral"}">
            ${tc.type === "boundary" ? "Vùng biên" : "Thường"}
          </span>
        </td>
        <td><code>${escapeHtml(formatArgs(tc.args))}</code></td>
        <td><code>${escapeHtml(JSON.stringify(tc.expected))}</code></td>
        <td><code>${
          tc.error
            ? `<span class="text-danger">${escapeHtml(tc.error)}</span>`
            : escapeHtml(JSON.stringify(tc.actual))
        }</code></td>
        <td>
          <span class="pill ${tc.passed ? "pill-success" : "pill-danger"}">
            ${tc.passed ? "✓ Đạt" : "✗ Sai"}
          </span>
        </td>
      </tr>
    `
    )
    .join("");

  const badge = $("test-summary-badge");
  badge.textContent = `${res.passed_count}/${res.total_count} đạt`;
  badge.className =
    "pill " + (res.status === "passed" ? "pill-success" : res.passed_count > 0 ? "pill-warn" : "pill-danger");
}

function renderTracePanel(res) {
  const steps = res.trace_steps || [];
  if (!steps.length) {
    $("trace-panel").innerHTML = `
      <div class="empty-state">
        Không có dữ liệu theo dõi biến (thường do chương trình còn lỗi cú pháp nên chưa thể thực thi).
      </div>
    `;
    return;
  }

  const idx = Math.min(state.traceIndex, steps.length - 1);
  const current = steps[idx];
  const varEntries = Object.entries(current.vars || {});

  $("trace-panel").innerHTML = `
    <div class="trace-toolbar">
      <div class="trace-meta">
        Đang theo dõi trên: <strong>${escapeHtml(res.trace_source_test)}</strong>
        ${res.trace_truncated ? '<span class="pill pill-warn">Cắt gọn 60 bước đầu</span>' : ""}
      </div>
      <div class="trace-controls">
        <button id="trace-prev" class="btn btn-sm" ${idx === 0 ? "disabled" : ""}>◀ Bước trước</button>
        <span class="trace-counter">Bước <strong>${idx + 1}</strong> / ${steps.length}</span>
        <button id="trace-next" class="btn btn-sm" ${idx >= steps.length - 1 ? "disabled" : ""}>Bước sau ▶</button>
      </div>
    </div>
    <div class="trace-slider-wrap">
      <input id="trace-range" type="range" min="0" max="${steps.length - 1}" value="${idx}" />
    </div>
    <div class="trace-current-line">
      <span class="pill pill-info">Dòng ${current.line}</span>
      <code>${escapeHtml(current.code || "(trống)")}</code>
    </div>
    <table class="mini-table">
      <thead>
        <tr><th>Tên biến cục bộ</th><th>Giá trị tại bước ${idx + 1}</th></tr>
      </thead>
      <tbody>
        ${
          varEntries.length
            ? varEntries
                .map(
                  ([k, v]) =>
                    `<tr><td><code>${escapeHtml(k)}</code></td><td><code>${escapeHtml(v)}</code></td></tr>`
                )
                .join("")
            : `<tr><td colspan="2" class="muted">Chưa có biến cục bộ nào được khởi tạo tại bước này.</td></tr>`
        }
      </tbody>
    </table>
  `;

  $("trace-prev")?.addEventListener("click", () => {
    state.traceIndex = Math.max(0, state.traceIndex - 1);
    renderTracePanel(res);
  });
  $("trace-next")?.addEventListener("click", () => {
    state.traceIndex = Math.min(steps.length - 1, state.traceIndex + 1);
    renderTracePanel(res);
  });
  $("trace-range")?.addEventListener("input", (e) => {
    state.traceIndex = Number(e.target.value);
    renderTracePanel(res);
  });
}

function renderQualityPanel(res) {
  const q = res.quality;
  if (!q) return;

  const bars = [
    { label: "1. Tính đúng đắn & Kiểm thử biên", val: q.breakdown.correctness, max: 50 },
    { label: "2. Cấu trúc thuật toán & Hàm", val: q.breakdown.structure, max: 20 },
    { label: "3. Tên biến & Chuẩn trình bày PEP 8", val: q.breakdown.naming, max: 15 },
    { label: "4. Chú thích & Tài liệu hóa (#)", val: q.breakdown.comments, max: 15 }
  ];

  $("quality-panel").innerHTML = `
    <div class="quality-header">
      <div>
        <div class="quality-title">Điểm Hoàn thiện Chương trình (Rubric Tin học 10)</div>
        <div class="small-note">Đánh giá tự động bằng phân tích tĩnh AST kết hợp kết quả kiểm thử</div>
      </div>
      <div class="quality-score-circle">${q.total}<span>/100</span></div>
    </div>
    <div class="quality-bars">
      ${bars
        .map((b) => {
          const pct = Math.round((b.val / b.max) * 100);
          return `
            <div class="q-row">
              <div class="q-row-head">
                <span>${b.label}</span>
                <strong>${b.val}/${b.max}</strong>
              </div>
              <div class="q-bar-bg">
                <div class="q-bar-fill" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        })
        .join("")}
    </div>
    <div class="quality-feedback">
      <div class="console-label">Gợi ý cải thiện tự động:</div>
      <ul>
        ${q.feedback.map((f) => `<li>${escapeHtml(f)}</li>`).join("")}
      </ul>
    </div>
  `;
}

async function handleRequestHint(tier) {
  if (!state.lastEvalResult) {
    showToast("Hãy nhấn 'Chạy & Kiểm thử' trước khi hỏi Trợ lý AI!", "warn");
    return;
  }

  const question = $("student-question").value.trim();
  const box = $("ai-response-box");
  box.innerHTML = `
    <div class="ai-loading">
      <div class="spinner"></div>
      <div>Đang phân tích lỗi &amp; kiểm duyệt rào chắn sư phạm cho <strong>${TIER_META[tier].shortName}</strong>...</div>
    </div>
  `;

  try {
    const { response, usedMode } = await requestPedagogicalHint({
      exercise: state.currentExercise,
      code: getEditorCode(),
      evalResult: state.lastEvalResult,
      tier,
      studentQuestion: question,
      settings: state.aiSettings
    });

    // Ghi nhận mốc AST sau khi xem Tầng 1 hoặc Tầng 2 (chỉ mở tầng kế tiếp sau khi HS tự sửa AST và chạy lại!)
    if (!response.injection_blocked) {
      if (tier === 1 && !state.viewedTier1) {
        state.viewedTier1 = true;
        state.astSigAtTier1 = state.lastEvalResult.ast_signature;
      }
      if (tier === 2 && !state.viewedTier2) {
        state.viewedTier2 = true;
        state.astSigAtTier2 = state.lastEvalResult.ast_signature;
      }
    }
    updateTierButtons();

    renderAIResponse(response, usedMode);

    logger.logEvent({
      exerciseId: state.currentExercise.id,
      eventType: "REQUEST_HINT",
      stateCode: state.lastEvalResult.state_code,
      errorCategory: state.lastEvalResult.error_category,
      errorType: state.lastEvalResult.error_type,
      passedTests: state.lastEvalResult.passed_count,
      totalTests: state.lastEvalResult.total_count,
      hintTier: tier,
      aiMode: usedMode,
      guardrailTriggered: response.guardrail_triggered,
      injectionBlocked: response.injection_blocked,
      qualityScore: state.lastEvalResult.quality?.total ?? 0,
      note: question ? `Q: ${question}` : ""
    });
    updateHeaderLogCount();
  } catch (err) {
    box.innerHTML = `
      <div class="error-box">
        <strong>Không gọi được Trợ lý AI:</strong> ${escapeHtml(err.message)}
        <div class="small-note" style="margin-top:8px;">
          Mẹo: Bạn có thể kiểm tra lại API Key trong <strong>Cài đặt AI</strong> hoặc chuyển về <strong>Chế độ Demo Sư phạm cục bộ</strong> để thử ngay.
        </div>
      </div>
    `;
  }
}

function renderAIResponse(resp, usedMode) {
  const modeBadge =
    usedMode === "offline_demo"
      ? "Demo Sư phạm cục bộ"
      : usedMode === "gemini"
      ? "Google Gemini API"
      : "OpenAI-Compatible API";

  const counterexampleHtml = resp.counterexample
    ? `<div class="ai-counterexample">
         <div class="ai-block-title">🎯 Phản ví dụ nhỏ nhất (${escapeHtml(resp.counterexample.name)}):</div>
         <div>
           Đầu vào: <code>${escapeHtml(formatArgs(resp.counterexample.args))}</code> ·
           Mong đợi: <code>${escapeHtml(JSON.stringify(resp.counterexample.expected))}</code> ·
           Thực tế: <code>${escapeHtml(resp.counterexample.error || JSON.stringify(resp.counterexample.actual))}</code>
         </div>
       </div>`
    : "";

  const socraticReplyHtml =
    resp.tier === 2 && !resp.injection_blocked
      ? `<div class="socratic-reply-box">
           <textarea
             id="socratic-short-answer"
             rows="2"
             maxlength="150"
             placeholder="Trả lời ngắn câu hỏi Socratic trên (tối đa 150 ký tự) trước khi sửa mã..."
           ></textarea>
           <div class="socratic-reply-footer">
             <span id="socratic-char-count" class="small-note">0/150 ký tự</span>
             <button id="btn-save-socratic" class="btn btn-sm">✓ Ghi nhận suy nghĩ</button>
           </div>
         </div>`
      : "";

  const sgkExampleHtml =
    resp.tier === 3 && resp.sgk_example
      ? `<div class="ai-sgk-example">
           <div class="ai-block-title">📘 Ví dụ minh họa cú pháp SGK (ngữ cảnh khác, ≤ 3 dòng):</div>
           <pre>${escapeHtml(resp.sgk_example)}</pre>
         </div>`
      : "";

  const stepsHtml = resp.action_steps?.length
    ? `<div class="ai-block">
         <div class="ai-block-title">🧭 Gợi ý hành động / Mã giả tiếp theo:</div>
         <ol class="ai-list">${resp.action_steps.map((s) => `<li>${formatInlineCode(s)}</li>`).join("")}</ol>
       </div>`
    : "";

  const refineHtml = resp.refinement_tips?.length
    ? `<div class="ai-block ai-refine-block">
         <div class="ai-block-title">✨ Tiêu chí hoàn thiện mã nguồn:</div>
         <ul class="ai-list">${resp.refinement_tips.map((s) => `<li>${formatInlineCode(s)}</li>`).join("")}</ul>
       </div>`
    : "";

  $("ai-response-box").innerHTML = `
    <div class="ai-card">
      <div class="ai-card-meta">
        <span class="pill pill-info">Tầng ${resp.tier}</span>
        <span class="pill pill-neutral">${escapeHtml(modeBadge)}</span>
      </div>
      <div class="ai-concept-tag">📘 Chủ đề SGK: ${escapeHtml(resp.concept_tag)}</div>
      <h4 class="ai-headline">${escapeHtml(resp.headline)}</h4>
      <p class="ai-explanation">${formatInlineCode(resp.explanation).replace(/\n/g, "<br/>")}</p>
      ${counterexampleHtml}
      ${
        resp.socratic_question
          ? `<div class="ai-socratic">
               <div class="ai-block-title">🤔 Câu hỏi vấn đáp Socratic:</div>
               <p>${formatInlineCode(resp.socratic_question)}</p>
               ${socraticReplyHtml}
             </div>`
          : ""
      }
      ${sgkExampleHtml}
      ${stepsHtml}
      ${refineHtml}
      <div class="guardrail-footer ${resp.guardrail_triggered ? "triggered" : ""}">
        🛡️ ${escapeHtml(resp.guardrail_note)}
      </div>
    </div>
  `;

  const socraticInput = $("socratic-short-answer");
  const socraticCounter = $("socratic-char-count");
  const socraticBtn = $("btn-save-socratic");
  if (socraticInput && socraticCounter && socraticBtn) {
    socraticInput.addEventListener("input", () => {
      socraticCounter.textContent = `${socraticInput.value.length}/150 ký tự`;
    });
    socraticBtn.addEventListener("click", () => {
      const ans = socraticInput.value.trim().slice(0, 150);
      if (ans.length < 3) {
        showToast("Em hãy nhập ngắn gọn suy nghĩ hoặc giá trị biến nhẩm được (tối đa 150 ký tự) nhé!", "warn");
        return;
      }
      logger.logEvent({
        exerciseId: state.currentExercise.id,
        eventType: "SOCRATIC_ANSWER",
        stateCode: state.lastEvalResult?.state_code || "NONE",
        errorCategory: state.lastEvalResult?.error_category || "none",
        passedTests: state.lastEvalResult?.passed_count ?? 0,
        totalTests: state.lastEvalResult?.total_count ?? 0,
        hintTier: 2,
        socraticAnswer: ans,
        note: `Socratic: ${ans}`
      });
      socraticBtn.disabled = true;
      socraticBtn.textContent = "✓ Đã ghi nhận";
      updateHeaderLogCount();
      showToast("Đã lưu câu trả lời Socratic! Giờ em hãy tự sửa mã và nhấn Chạy & Kiểm thử nhé.", "success");
    });
  }
}

function handleSaveReflection() {
  const errType = $("reflection-error-type").value;
  const text = $("reflection-text").value.trim();
  if (text.length < 10) {
    showToast("Em hãy viết ít nhất 1 câu ngắn (từ 10 ký tự) ghi lại lỗi đã gặp và cách khắc phục nhé!", "warn");
    return;
  }

  logger.logEvent({
    exerciseId: state.currentExercise.id,
    eventType: "SAVE_REFLECTION",
    stateCode: state.lastEvalResult?.state_code || "NONE",
    errorCategory: errType,
    passedTests: state.lastEvalResult?.passed_count ?? 0,
    totalTests: state.lastEvalResult?.total_count ?? state.currentExercise.testCases.length,
    qualityScore: state.lastEvalResult?.quality?.total ?? 0,
    reflectionText: text
  });

  $("reflection-text").value = "";
  updateHeaderLogCount();
  showToast("Đã lưu Nhật ký phản tư vào bộ dữ liệu thực nghiệm!", "success");
}

function switchDiagnosticTab(tabName) {
  document.querySelectorAll(".diag-tab-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === tabName);
  });
  document.querySelectorAll(".diag-tab-pane").forEach((p) => {
    p.classList.toggle("active", p.id === `${tabName}-panel`);
  });

  if (tabName === "trace" && state.lastEvalResult) {
    logger.logEvent({
      exerciseId: state.currentExercise.id,
      eventType: "VIEW_TRACE",
      errorCategory: state.lastEvalResult.error_category,
      passedTests: state.lastEvalResult.passed_count,
      totalTests: state.lastEvalResult.total_count
    });
    updateHeaderLogCount();
  }
}

function updateHeaderStatus() {
  $("ai-mode-pill").textContent = "AI: " + getAIModeLabel(state.aiSettings);
  $("student-id-input").value = logger.getStudentId();
  updateHeaderLogCount();
}

function updateHeaderLogCount() {
  const stats = logger.getSummaryStats();
  $("log-count-badge").textContent = String(stats.totalEvents);
}

// Modals (Cài đặt AI & Nhật ký Nghiên cứu)
function openSettingsModal() {
  const s = state.aiSettings;
  $("setting-mode").value = s.mode;
  $("setting-gemini-key").value = s.geminiKey;
  $("setting-gemini-model").value = s.geminiModel;
  $("setting-openai-url").value = s.openaiBaseUrl;
  $("setting-openai-key").value = s.openaiKey;
  $("setting-openai-model").value = s.openaiModel;
  toggleSettingsFields(s.mode);
  $("modal-settings").classList.add("open");
}

function toggleSettingsFields(mode) {
  $("fields-gemini").style.display = mode === "gemini" ? "block" : "none";
  $("fields-openai").style.display = mode === "openai" ? "block" : "none";
  $("fields-offline").style.display = mode === "offline_demo" ? "block" : "none";
}

function openLogsModal() {
  const stats = logger.getSummaryStats();
  $("log-stats-grid").innerHTML = `
    <div class="stat-box"><div class="stat-val">${stats.totalRuns}</div><div class="stat-lbl">Lượt chạy thử</div></div>
    <div class="stat-box"><div class="stat-val">${stats.totalHints}</div><div class="stat-lbl">Lượt hỏi gợi ý AI</div></div>
    <div class="stat-box"><div class="stat-val">${stats.avgMaxTier}</div><div class="stat-lbl">Tầng tối đa TB (RQ3)</div></div>
    <div class="stat-box"><div class="stat-val">${stats.solvedCount}/${EXERCISES.length}</div><div class="stat-lbl">Bài hoàn thành</div></div>
    <div class="stat-box"><div class="stat-val">${stats.reflections}</div><div class="stat-lbl">Nhật ký phản tư</div></div>
    <div class="stat-box"><div class="stat-val">${stats.guardrailHits}</div><div class="stat-lbl">Rào chắn can thiệp</div></div>
  `;

  const logs = logger.getLogs().slice().reverse().slice(0, 40);
  $("log-table-body").innerHTML = logs.length
    ? logs
        .map(
          (l) => `
          <tr>
            <td>${escapeHtml(l.timestamp.slice(11, 19))}</td>
            <td><code>${escapeHtml(l.exercise_id)}</code></td>
            <td><span class="pill pill-neutral">${escapeHtml(l.event_type)}</span></td>
            <td>${escapeHtml(l.error_category)}${l.error_type ? ` (${escapeHtml(l.error_type)})` : ""}</td>
            <td>${l.passed_tests}/${l.total_tests}</td>
            <td>${l.hint_tier ? `Tầng ${l.hint_tier}` : "—"}</td>
            <td>${l.quality_score ? `${l.quality_score}/100` : "—"}</td>
            <td class="log-note-cell">${escapeHtml(l.reflection_text || l.socratic_answer || l.note || "—")}</td>
          </tr>
        `
        )
        .join("")
    : `<tr><td colspan="8" class="muted" style="text-align:center;">Chưa có sự kiện nào được ghi nhận.</td></tr>`;

  $("modal-logs").classList.add("open");
}

function showToast(message, type = "info") {
  const toast = $("toast");
  toast.textContent = message;
  toast.className = `toast show toast-${type}`;
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove("show"), 4200);
}

function formatArgs(args) {
  return args.map((a) => JSON.stringify(a)).join(", ");
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatInlineCode(text) {
  const safe = escapeHtml(text);
  return safe
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

// Khởi chạy toàn bộ ứng dụng
async function bootstrap() {
  initEditor();
  updateHeaderStatus();
  selectExercise(EXERCISES[0].id);

  // Gắn sự kiện nút điều khiển
  $("btn-run").addEventListener("click", handleRunCode);
  $("btn-reset-code").addEventListener("click", () => {
    setEditorCode(state.currentExercise.starterCode);
    state.savedCodeByEx[state.currentExercise.id] = state.currentExercise.starterCode;
    clearEditorErrorHighlights();
    showToast("Đã khôi phục mã nguồn lỗi ban đầu của bài tập.", "info");
  });

  for (let t = 1; t <= 4; t++) {
    $(`btn-tier-${t}`).addEventListener("click", () => handleRequestHint(t));
  }

  $("btn-save-reflection").addEventListener("click", handleSaveReflection);

  document.querySelectorAll(".diag-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchDiagnosticTab(btn.dataset.tab));
  });

  $("student-id-input").addEventListener("change", (e) => {
    logger.setStudentId(e.target.value);
    showToast(`Đã cập nhật mã học sinh nghiên cứu: ${logger.getStudentId()}`, "info");
  });

  // Settings Modal
  $("btn-open-settings").addEventListener("click", openSettingsModal);
  $("setting-mode").addEventListener("change", (e) => toggleSettingsFields(e.target.value));
  $("btn-save-settings").addEventListener("click", () => {
    state.aiSettings = saveAISettings({
      mode: $("setting-mode").value,
      geminiKey: $("setting-gemini-key").value,
      geminiModel: $("setting-gemini-model").value,
      openaiBaseUrl: $("setting-openai-url").value,
      openaiKey: $("setting-openai-key").value,
      openaiModel: $("setting-openai-model").value
    });
    updateHeaderStatus();
    $("modal-settings").classList.remove("open");
    showToast("Đã lưu cấu hình AI: " + getAIModeLabel(state.aiSettings), "success");
  });

  // Logs Modal
  $("btn-open-logs").addEventListener("click", openLogsModal);
  $("btn-export-csv").addEventListener("click", () => logger.exportCSV());
  $("btn-export-json").addEventListener("click", () => logger.exportJSON());
  $("btn-clear-logs").addEventListener("click", () => {
    if (confirm("Xóa toàn bộ nhật ký thực nghiệm đã lưu trên trình duyệt này?")) {
      logger.clearLogs();
      state.solvedSet.clear();
      renderExerciseList();
      updateHeaderLogCount();
      openLogsModal();
      showToast("Đã xóa sạch nhật ký thực nghiệm.", "info");
    }
  });

  // Đóng modal
  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => {
      document.querySelectorAll(".modal-backdrop").forEach((m) => m.classList.remove("open"));
    });
  });

  // Khởi tạo Pyodide WebAssembly
  const pill = $("pyodide-status-pill");
  try {
    await runner.init((status, msg) => {
      pill.textContent = msg;
      pill.className = `status-pill status-${status}`;
    });
  } catch (err) {
    showToast(err.message, "danger");
  }
}

document.addEventListener("DOMContentLoaded", bootstrap);
