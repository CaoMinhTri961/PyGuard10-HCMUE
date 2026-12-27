/**
 * Phiên làm bài: nơi duy nhất nối lõi nghiệp vụ (src/core) với giao diện.
 * Giao diện chỉ đọc state và gọi các hành động dưới đây; luật mở tầng nằm trong core/scaffold.js.
 */
import { useSyncExternalStore } from "react";
import { EXERCISES as RAW_EXERCISES } from "../core/exercises.js";
import { detectPromptInjection } from "../core/guardrails.js";
import { loadAISettings, requestPedagogicalHint, saveAISettings } from "../core/llm-client.js";
import { ResearchLogger } from "../core/logger.js";
import { PyodideRunner } from "../core/pyodide-runner.js";
import { createProgress, currentPhase, recordHint, recordRun, recordSocraticAnswer } from "../core/scaffold.js";
import type { AISettings, EvalResult, Exercise, HintResponse, Progress, SessionState, StudyGroup, Tier } from "./types";

export const EXERCISES = RAW_EXERCISES as unknown as Exercise[];
export const logger = new ResearchLogger();
const runner = new PyodideRunner();
const PROGRESS_KEY = "pyguard10_progress_v1:";

function readStudyGroup(): StudyGroup {
  try {
    const raw = new URLSearchParams(window.location.search).get("group")?.trim().toUpperCase();
    if (raw === "CG" || raw === "TEST") return raw;
  } catch {
    // Mặc định nhóm thực nghiệm EG
  }
  return "EG";
}

const initialStudyGroup = readStudyGroup();
logger.setStudyGroup(initialStudyGroup);

function loadProgress(studentId: string): Record<string, Progress> {
  let saved: Record<string, Progress> = {};
  try {
    saved = JSON.parse(localStorage.getItem(PROGRESS_KEY + studentId) ?? "{}") ?? {};
  } catch {
    // Dữ liệu hỏng thì bắt đầu lại từ mã gốc
  }
  return Object.fromEntries(
    EXERCISES.map((ex) => [ex.id, { ...createProgress(ex.starterCode as never), ...saved[ex.id] } as unknown as Progress])
  );
}

function firstUnfinished(progress: Record<string, Progress>, group: StudyGroup) {
  return (
    EXERCISES.find((ex) =>
      group === "TEST" ? !progress[ex.id].evalResult?.all_passed : currentPhase(progress[ex.id]) !== "done"
    ) ?? EXERCISES[0]
  ).id;
}

const initialProgress = loadProgress(logger.getStudentId());
let state: SessionState = {
  studentId: logger.getStudentId(),
  studyGroup: initialStudyGroup,
  exerciseId: firstUnfinished(initialProgress, initialStudyGroup),
  progress: initialProgress,
  python: { status: "loading", message: "" },
  running: false,
  pendingTier: null,
  notice: null,
  settings: loadAISettings() as AISettings,
  toast: "",
  logVersion: 0
};
logger.markExerciseOpened(state.exerciseId);

const listeners = new Set<() => void>();
function set(patch: Partial<SessionState>) {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => void listeners.delete(l);
};
export const useSession = () => useSyncExternalStore(subscribe, () => state);

let persistTimer = 0;
function persistNow() {
  clearTimeout(persistTimer);
  persistTimer = 0;
  try {
    localStorage.setItem(PROGRESS_KEY + state.studentId, JSON.stringify(state.progress));
  } catch (e) {
    console.warn("Không lưu được tiến trình:", e);
  }
}

function persistDebounced() {
  clearTimeout(persistTimer);
  persistTimer = window.setTimeout(persistNow, 350);
}

if (typeof window !== "undefined") {
  window.addEventListener("beforeunload", persistNow);
}

/**
 * scaffold.js sửa trực tiếp đối tượng, nên đưa cho nó một bản sao.
 * Giữ nguyên tham chiếu evalResult: giao diện dựa vào đó để biết có lần chạy mới.
 */
function updateProgress<T>(exerciseId: string, change: (draft: Progress) => T): T {
  const old = state.progress[exerciseId];
  const draft: Progress = { ...old, seenSigs: [...old.seenSigs], hints: { ...old.hints }, reflections: [...old.reflections] };
  const result = change(draft);
  set({ progress: { ...state.progress, [exerciseId]: draft }, logVersion: state.logVersion + 1 });
  persistNow();
  return result;
}

let toastTimer = 0;
export function showToast(message: string) {
  clearTimeout(toastTimer);
  set({ toast: message });
  toastTimer = window.setTimeout(() => set({ toast: "" }), 4000);
}

const resultFields = (r: EvalResult | null) => ({
  stateCode: r?.state_code ?? "NONE",
  errorCategory: r?.error_category ?? "none",
  errorType: r?.error_type ?? "",
  passedTests: r?.passed_count ?? 0,
  totalTests: r?.total_count ?? 0,
  qualityScore: r?.quality?.total ?? 0
});

let pythonBooted = false;
export async function startPython() {
  if (pythonBooted) return;
  pythonBooted = true;
  if (document.readyState !== "complete") {
    await new Promise<void>((resolve) => window.addEventListener("load", () => resolve(), { once: true }));
  }
  try {
    await runner.init((status: SessionState["python"]["status"], message: string) => set({ python: { status, message } }));
  } catch (e) {
    pythonBooted = false;
    set({ python: { status: "error", message: (e as Error).message } });
  }
}

export function selectExercise(id: string) {
  persistNow();
  logger.markExerciseOpened(id);
  set({ exerciseId: id, notice: null, pendingTier: null });
}

export function editCode(code: string) {
  const id = state.exerciseId;
  if (state.progress[id].code === code) return;
  set({ progress: { ...state.progress, [id]: { ...state.progress[id], code } } });
  persistDebounced();
}

export async function runCode() {
  if (state.running || state.python.status !== "ready") return;
  const exercise = EXERCISES.find((e) => e.id === state.exerciseId)!;
  const code = state.progress[exercise.id].code;
  set({ running: true, notice: null });
  await new Promise((r) => setTimeout(r, 30)); // Pyodide chạy đồng bộ: nhường một khung hình cho trạng thái "Đang chạy"
  try {
    const result = (await runner.runAndEvaluate(code, exercise)) as EvalResult;
    updateProgress(exercise.id, (draft) => {
      const { astChanged } = recordRun(draft, result, code);
      logger.logEvent({ exerciseId: exercise.id, eventType: "RUN_CODE", ...resultFields(result), astChanged });
      if (result.all_passed && !logger.getSummaryStats().solvedIds.includes(exercise.id)) {
        logger.logEvent({ exerciseId: exercise.id, eventType: "SOLVED", ...resultFields(result), astChanged });
      }
    });
  } catch (e) {
    showToast(`Không chạy được chương trình: ${(e as Error).message}`);
  } finally {
    set({ running: false });
  }
}

export async function requestHint(tier: Tier, question: string) {
  if (state.pendingTier || state.studyGroup !== "EG") return;
  const exercise = EXERCISES.find((e) => e.id === state.exerciseId)!;
  const { evalResult, lastRunCode, socraticAnswer } = state.progress[exercise.id];
  const studentQuestion = question.trim();
  set({ pendingTier: tier, notice: null });
  try {
    const { response, usedMode } = (await requestPedagogicalHint({
      exercise,
      code: lastRunCode, // gợi ý phải khớp kết quả đã chạy, không phải mã đang sửa dở
      evalResult,
      tier,
      studentQuestion,
      socraticAnswer,
      settings: state.settings
    })) as { response: HintResponse; usedMode: string };

    updateProgress(exercise.id, (draft) => {
      const counted = recordHint(draft, tier, response, usedMode);
      logger.logEvent({
        exerciseId: exercise.id,
        eventType: "REQUEST_HINT",
        ...resultFields(evalResult),
        hintTier: counted ? tier : 0,
        aiMode: usedMode,
        guardrailTriggered: response.guardrail_triggered,
        injectionBlocked: response.injection_blocked,
        note: [counted ? "" : `Tầng ${tier} bị hàng rào giữ lại`, studentQuestion && `Q: ${studentQuestion}`].filter(Boolean).join(" | ")
      });
      if (!counted && state.exerciseId === exercise.id) {
        set({
          notice: {
            tier,
            title: response.headline,
            body: response.explanation,
            recovery: response.injection_blocked ? "Sửa hoặc xóa câu hỏi rồi mở lại gợi ý." : "Nhấn Mở gợi ý để nhận gợi ý khác."
          }
        });
      }
    });
  } catch (e) {
    if (state.exerciseId === exercise.id) {
      set({ notice: { tier, title: "Không kết nối được với nguồn AI", body: (e as Error).message, recovery: "Báo giáo viên kiểm tra mục Nguồn AI, hoặc chuyển sang gợi ý soạn sẵn." } });
    }
  } finally {
    if (state.exerciseId === exercise.id) set({ pendingTier: null });
  }
}

/** Trả về thông báo lỗi để hiện cạnh ô nhập, hoặc chuỗi rỗng khi đã ghi nhận. */
export function answerSocratic(raw: string): string {
  const id = state.exerciseId;
  const answer = raw.trim();
  const blocked = detectPromptInjection(answer).blocked;
  if (!blocked && answer.length < 3) return "Nhập ít nhất 3 ký tự, ví dụ giá trị biến hoặc kết quả tính tay.";
  logger.logEvent({
    exerciseId: id,
    eventType: "SOCRATIC_ANSWER",
    ...resultFields(state.progress[id].evalResult),
    hintTier: 2,
    socraticAnswer: answer,
    guardrailTriggered: blocked,
    injectionBlocked: blocked
  });
  if (blocked) return "Nội dung này đang yêu cầu giải hộ. Hãy ghi lại kết quả em tự tính tay hoặc quan sát được.";
  updateProgress(id, (draft) => recordSocraticAnswer(draft, answer));
  return "";
}

export function saveReflection(errorCategory: string, cause: string, prevention: string) {
  const id = state.exerciseId;
  const text = `Nguyên nhân: ${cause.trim()} | Lần sau: ${prevention.trim()}`;
  logger.logEvent({
    exerciseId: id,
    eventType: "SAVE_REFLECTION",
    ...resultFields(state.progress[id].evalResult),
    errorCategory,
    reflectionText: text
  });
  updateProgress(id, (draft) => draft.reflections.push(text));
}

export function logTraceView() {
  logger.logEvent({ exerciseId: state.exerciseId, eventType: "VIEW_TRACE", ...resultFields(state.progress[state.exerciseId].evalResult) });
  set({ logVersion: state.logVersion + 1 });
}

export function changeStudent(id: string) {
  persistNow();
  logger.setStudentId(id);
  const studentId = logger.getStudentId();
  const progress = loadProgress(studentId);
  const exerciseId = firstUnfinished(progress, state.studyGroup);
  logger.markExerciseOpened(exerciseId);
  set({ studentId, progress, exerciseId, notice: null, pendingTier: null });
}

/** Xóa nhật ký của mọi học sinh và khóa lại các tầng; giữ mã học sinh hiện tại đã viết. */
export function clearResearchData() {
  logger.clearLogs();
  Object.keys(localStorage).filter((k) => k.startsWith(PROGRESS_KEY)).forEach((k) => localStorage.removeItem(k));
  const progress = Object.fromEntries(
    Object.entries(state.progress).map(([id, p]) => [id, createProgress(p.code as never) as unknown as Progress])
  );
  set({ progress, notice: null, logVersion: state.logVersion + 1 });
  persistNow();
}

export function updateSettings(settings: AISettings) {
  set({ settings: saveAISettings(settings) as AISettings });
}
