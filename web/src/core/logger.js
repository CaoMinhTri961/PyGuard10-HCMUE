/**
 * Mô-đun Nhật ký Nghiên cứu Thực nghiệm (Research Interaction Logger)
 * Ghi nhận đầy đủ hành vi sửa lỗi, tầng gợi ý đã dùng, rào chắn & phản tư của học sinh
 * Hỗ trợ xuất trực tiếp CSV (UTF-8 BOM cho Excel/SPSS) và JSON phục vụ Chương 4.
 */

const STORAGE_KEY = "pyguard10_research_logs_v1";
const STUDENT_KEY = "pyguard10_student_id_v1";

export class ResearchLogger {
  constructor() {
    this.logs = this._loadLogs();
    this.studentId = localStorage.getItem(STUDENT_KEY) || "HS_10A1_01";
    this.exerciseStartTimes = {};
  }

  _loadLogs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  _saveLogs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.logs));
    } catch (e) {
      console.warn("Không thể lưu localStorage:", e);
    }
  }

  setStudentId(id) {
    const clean = (id || "").trim() || "HS_10A1_01";
    if (clean !== this.studentId) this.exerciseStartTimes = {};
    this.studentId = clean;
    localStorage.setItem(STUDENT_KEY, clean);
  }

  getStudentId() {
    return this.studentId;
  }

  markExerciseOpened(exerciseId) {
    if (!this.exerciseStartTimes[exerciseId]) {
      this.exerciseStartTimes[exerciseId] = Date.now();
    }
  }

  getElapsedSeconds(exerciseId) {
    const start = this.exerciseStartTimes[exerciseId] || Date.now();
    return Math.max(0, Math.round((Date.now() - start) / 1000));
  }

  /** Máy phòng thực hành dùng chung: mọi chỉ số phải tính riêng cho học sinh hiện tại. */
  _currentStudentLogs() {
    return this.logs.filter((l) => l.student_id === this.studentId);
  }

  getMaxTierForExercise(exerciseId) {
    let maxTier = 0;
    for (const l of this._currentStudentLogs()) {
      if (l.exercise_id === exerciseId && l.event_type === "REQUEST_HINT" && Number(l.hint_tier) > maxTier) {
        maxTier = Number(l.hint_tier);
      }
    }
    return maxTier;
  }

  logEvent({
    exerciseId,
    eventType,
    stateCode = "NONE",
    errorCategory = "none",
    errorType = "",
    passedTests = 0,
    totalTests = 0,
    hintTier = 0,
    aiMode = "none",
    astChanged = false,
    guardrailTriggered = false,
    injectionBlocked = false,
    qualityScore = 0,
    socraticAnswer = "",
    reflectionText = "",
    note = ""
  }) {
    const prevMax = this.getMaxTierForExercise(exerciseId);
    const currentMaxTier =
      eventType === "REQUEST_HINT" ? Math.max(prevMax, Number(hintTier || 0)) : prevMax;

    const entry = {
      id: this.logs.length + 1,
      timestamp: new Date().toISOString(),
      student_id: this.studentId,
      exercise_id: exerciseId,
      event_type: eventType,
      state_code: stateCode,
      error_category: errorCategory,
      error_type: errorType,
      passed_tests: passedTests,
      total_tests: totalTests,
      hint_tier: hintTier,
      max_tier_used: currentMaxTier,
      ai_mode: aiMode,
      ast_changed: Boolean(astChanged),
      guardrail_triggered: Boolean(guardrailTriggered),
      injection_blocked: Boolean(injectionBlocked),
      quality_score: qualityScore,
      elapsed_seconds: this.getElapsedSeconds(exerciseId),
      socratic_answer: socraticAnswer,
      reflection_text: reflectionText,
      note
    };
    this.logs.push(entry);
    this._saveLogs();
    return entry;
  }

  getLogs() {
    return this.logs;
  }

  getSummaryStats() {
    const logs = this._currentStudentLogs();
    const totalRuns = logs.filter((l) => l.event_type === "RUN_CODE").length;
    const totalHints = logs.filter((l) => l.event_type === "REQUEST_HINT").length;
    const guardrailHits = logs.filter((l) => l.guardrail_triggered).length;
    const injectionBlocks = logs.filter((l) => l.injection_blocked).length;
    const socraticAnswers = logs.filter((l) => l.event_type === "SOCRATIC_ANSWER" && !l.injection_blocked).length;
    const reflections = logs.filter((l) => l.event_type === "SAVE_REFLECTION").length;
    const solvedSet = new Set(
      logs.filter((l) => l.event_type === "SOLVED").map((l) => l.exercise_id)
    );
    const reflectedSet = new Set(
      logs.filter((l) => l.event_type === "SAVE_REFLECTION").map((l) => l.exercise_id)
    );
    const completedIds = Array.from(solvedSet).filter((id) => reflectedSet.has(id));
    const tierCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
    const maxTierByExercise = {};
    for (const l of logs) {
      if (l.exercise_id && maxTierByExercise[l.exercise_id] === undefined) {
        maxTierByExercise[l.exercise_id] = 0;
      }
      if (l.event_type === "REQUEST_HINT" && tierCounts[l.hint_tier] !== undefined) {
        tierCounts[l.hint_tier]++;
        if (l.exercise_id) {
          maxTierByExercise[l.exercise_id] = Math.max(
            maxTierByExercise[l.exercise_id] || 0,
            Number(l.hint_tier)
          );
        }
      }
    }
    const exMaxValues = Object.values(maxTierByExercise);
    const avgMaxTier = exMaxValues.length
      ? Number((exMaxValues.reduce((a, b) => a + b, 0) / exMaxValues.length).toFixed(2))
      : 0;
    return {
      totalEvents: logs.length,
      totalRuns,
      totalHints,
      guardrailHits,
      injectionBlocks,
      socraticAnswers,
      reflections,
      solvedCount: solvedSet.size,
      solvedIds: Array.from(solvedSet),
      completedIds,
      tierCounts,
      maxTierByExercise,
      avgMaxTier
    };
  }

  clearLogs() {
    this.logs = [];
    this._saveLogs();
  }

  exportCSV() {
    const headers = [
      "id",
      "timestamp",
      "student_id",
      "exercise_id",
      "event_type",
      "state_code",
      "error_category",
      "error_type",
      "passed_tests",
      "total_tests",
      "hint_tier",
      "max_tier_used",
      "ai_mode",
      "ast_changed",
      "guardrail_triggered",
      "injection_blocked",
      "quality_score",
      "elapsed_seconds",
      "socratic_answer",
      "reflection_text",
      "note"
    ];

    const escapeCell = (val) => {
      const str = String(val ?? "");
      if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const rows = [
      headers.join(","),
      ...this.logs.map((row) => headers.map((h) => escapeCell(row[h])).join(","))
    ];

    // Thêm UTF-8 BOM để Microsoft Excel đọc đúng tiếng Việt có dấu
    const csvContent = "\uFEFF" + rows.join("\r\n");
    this._triggerDownload(
      csvContent,
      `pyguard10_log_${this.studentId}_${new Date().toISOString().slice(0, 10)}.csv`,
      "text/csv;charset=utf-8;"
    );
  }

  exportJSON() {
    const payload = {
      exported_at: new Date().toISOString(),
      system: "PyGuard 10 - HCMUE Research Prototype",
      student_id: this.studentId,
      summary: this.getSummaryStats(),
      events: this.logs
    };
    this._triggerDownload(
      JSON.stringify(payload, null, 2),
      `pyguard10_log_${this.studentId}_${new Date().toISOString().slice(0, 10)}.json`,
      "application/json;charset=utf-8;"
    );
  }

  _triggerDownload(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
