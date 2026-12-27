import test from "node:test";
import assert from "node:assert/strict";
import { EXERCISES } from "../web/src/core/exercises.js";
import {
  enforcePedagogicalGuardrail,
  buildPedagogicalPrompts,
  generateOfflinePedagogicalResponse
} from "../web/src/core/guardrails.js";
import {
  createProgress,
  currentPhase,
  nextStep,
  recordHint,
  recordRun,
  recordSocraticAnswer,
  tierAccess,
  validateReflection
} from "../web/src/core/scaffold.js";

const store = {};
globalThis.localStorage = {
  getItem: (k) => (k in store ? store[k] : null),
  setItem: (k, v) => {
    store[k] = String(v);
  }
};
const { ResearchLogger } = await import("../web/src/core/logger.js");

const fail = (sig, extra = {}) => ({
  ast_signature: sig,
  all_passed: false,
  refinement_unlocked: false,
  error_category: "logic",
  ...extra
});
const pass = (sig) => ({
  ast_signature: sig,
  all_passed: true,
  refinement_unlocked: true,
  error_category: "none"
});
const hint = { injection_blocked: false, canary_leaked: false };
const openTiers = (p) => Object.entries(tierAccess(p)).filter(([, v]) => v.open).map(([t]) => Number(t));

test("tiers open one at a time, each after a substantive edit that still fails", () => {
  const p = createProgress();
  assert.deepEqual(openTiers(p), []);
  recordRun(p, fail("A"), "a");
  assert.deepEqual(openTiers(p), [1]);

  recordRun(p, fail("B"), "b");
  assert.deepEqual(openTiers(p), [1], "editing before Tier 1 is viewed must not open Tier 2");

  recordHint(p, 1, hint, "offline_demo");
  recordRun(p, fail("B"), "b # comment");
  assert.deepEqual(openTiers(p), [1], "comment-only edits keep the signature");

  assert.deepEqual(recordRun(p, fail("C"), "c").newlyUnlocked, [2]);
  recordHint(p, 2, hint, "offline_demo");
  recordRun(p, fail("D"), "d");
  assert.deepEqual(openTiers(p), [1, 2], "Tier 3 needs the Socratic answer");
  assert.equal(nextStep(p).focus, "socratic");

  assert.equal(recordSocraticAnswer(p, "  "), false);
  assert.equal(recordSocraticAnswer(p, "i dừng ở 5"), true);
  assert.deepEqual(openTiers(p), [1, 2, 3]);
});

test("going back to earlier code is not a substantive edit", () => {
  const p = createProgress();
  recordRun(p, fail("START"), "start");
  recordRun(p, fail("B"), "b");
  recordHint(p, 1, hint, "offline_demo");
  recordRun(p, fail("START"), "start");
  assert.deepEqual(openTiers(p), [1]);
});

test("a response withheld by a guardrail does not count as viewing the tier", () => {
  const p = createProgress();
  recordRun(p, fail("A"), "a");
  recordHint(p, 1, { injection_blocked: true }, "offline_demo");
  recordHint(p, 1, { canary_leaked: true }, "gemini");
  assert.equal(p.viewedTier1, false);
});

test("an exercise is done only after 100% and a reflection", () => {
  const p = createProgress();
  assert.equal(currentPhase(p), "run");
  recordRun(p, fail("A"), "a");
  assert.equal(currentPhase(p), "fix");
  recordRun(p, fail("B", { refinement_unlocked: true }), "b");
  assert.equal(currentPhase(p), "refine");
  assert.ok(tierAccess(p)[4].open);
  recordRun(p, pass("C"), "c");
  assert.equal(currentPhase(p), "reflect");
  assert.deepEqual(openTiers(p), [4]);
  p.reflections.push("x");
  assert.equal(currentPhase(p), "done");
  assert.deepEqual(Object.keys(validateReflection("ngắn", "Em sẽ thử giá trị biên trước")), ["cause"]);
});

test("offline Tier 1 and 2 hints never reveal the fix", () => {
  const forbidden = {
    ex01: [/\(tx/, /ngoặc (đơn|tròn)/i],
    ex02: [/>=/, /<=/, /dtb < 0/],
    ex03: [/n\s*\+\s*1/, /dừng trước/i],
    ex04: [/abs\(/, /n - m/, /n - n/, /nhánh `?else/i],
    ex05: [/range\(len\(ds_diem\)\)/, /if not/, /== 0/, /for diem in/],
    ex06: [/split\(\)/, /capitalize/, /join/, /lower\(/, /không kèm đối số/]
  };
  const errorTypes = ["SyntaxError", "IndentationError", "NameError", "TypeError", "ZeroDivisionError", "IndexError", "InfiniteLoopError", "WrongAnswer", "ValueError"];
  for (const ex of EXERCISES) {
    for (const errType of errorTypes) {
      const isSyntax = /Syntax|Indent/.test(errType);
      const seen = [];
      for (const tier of [1, 2]) {
        const r = generateOfflinePedagogicalResponse({
          exercise: ex,
          tier,
          studentQuestion: "",
          evalResult: { state_code: isSyntax ? "SYNTAX_ERR" : "LOGIC_ERR", error_category: "logic", error_type: errType, error_line: 3, error_message: "m" }
        });
        const text = [r.headline, r.explanation, r.socratic_question, ...r.action_steps].join("\n");
        for (const re of forbidden[ex.id]) assert.doesNotMatch(text, re, `${ex.id} T${tier} ${errType}`);
        assert.doesNotMatch(text, /\{at\}|\{msg\}|chuỗi|\bmảng\b/i);
        assert.equal(r.guardrail_triggered, false);
        seen.push(r.explanation);
      }
      assert.notEqual(seen[0], seen[1], `${ex.id} ${errType}: Tier 2 must add something new`);
    }
  }
});

test("Tier 4 keeps optimisation tips back until every test passes", () => {
  const ex = EXERCISES[2];
  const base = { state_code: "REFINEMENT_READY", refinement_unlocked: true, passed_count: 4, total_count: 5, passed_ratio: 0.8, test_results: [{ name: "n = 6", passed: false, args: [6] }], quality: { total: 80, feedback: [] } };
  const partial = generateOfflinePedagogicalResponse({ exercise: ex, tier: 4, studentQuestion: "", evalResult: { ...base, all_passed: false } });
  assert.ok(!partial.refinement_tips.some((t) => t.includes("range(")));
  const full = generateOfflinePedagogicalResponse({ exercise: ex, tier: 4, studentQuestion: "", evalResult: { ...base, all_passed: true, test_results: [] } });
  assert.ok(full.refinement_tips.some((t) => t.includes("range(")));
});

test("Layer 3 hides unfenced code, checks every Tier 4 field and ignores the model's own tier", () => {
  const ex = EXERCISES[2];
  const bare = enforcePedagogicalGuardrail(
    { tier: 4, explanation: "Em sửa thế này:\ntong = 0\nfor i in range(1, n + 1):\n    tong += i\nRồi chạy lại.", refinement_tips: ["x"] },
    2,
    ex
  );
  assert.equal(bare.guardrail_triggered, true);
  assert.equal(bare.tier, 2);
  assert.deepEqual(bare.refinement_tips, []);
  assert.doesNotMatch(bare.explanation, /range/);
  assert.match(bare.explanation, /Rồi chạy lại/);

  const prose = enforcePedagogicalGuardrail(
    { explanation: "Nếu n chẵn thì sao?\nVới n = 6, em nhẩm được bao nhiêu?\nHãy so với bảng." },
    1,
    ex
  );
  assert.equal(prose.guardrail_triggered, false);

  const t4 = enforcePedagogicalGuardrail(
    { explanation: "ok", action_steps: ["def tong_so_chan(n):\n    return sum(range(2, n + 1, 2))"] },
    4,
    ex,
    { all_passed: false }
  );
  assert.equal(t4.guardrail_triggered, true);
  assert.doesNotMatch(t4.action_steps[0], /sum/);
});

test("the Socratic answer reaches the Tier 3 prompt only", () => {
  const args = { exercise: EXERCISES[0], code: "", evalResult: {}, studentQuestion: "", socraticAnswer: "chia trước cộng" };
  assert.match(buildPedagogicalPrompts({ ...args, tier: 3 }).userPrompt, /<student_answer>\nchia trước cộng/);
  assert.doesNotMatch(buildPedagogicalPrompts({ ...args, tier: 2 }).userPrompt, /chia trước cộng/);
});

test("logger statistics belong to the current student on a shared computer", () => {
  const logger = new ResearchLogger();
  logger.clearLogs();
  logger.setStudentId("HS_A");
  logger.logEvent({ exerciseId: "ex01", eventType: "REQUEST_HINT", hintTier: 3 });
  logger.logEvent({ exerciseId: "ex01", eventType: "SOLVED" });
  logger.logEvent({ exerciseId: "ex01", eventType: "SAVE_REFLECTION" });
  assert.deepEqual(logger.getSummaryStats().completedIds, ["ex01"]);
  logger.setStudentId("HS_B");
  assert.equal(logger.logEvent({ exerciseId: "ex01", eventType: "RUN_CODE" }).max_tier_used, 0);
  assert.equal(logger.getSummaryStats().solvedCount, 0);
  assert.equal(logger.getLogs().length, 4);
});

test("all offline hints (Tiers 1-4) use formal written Vietnamese, single focus question, and never mention Theo dõi biến on SYNTAX_ERR", () => {
  const colloquial = /đóng vai|nhẩm|là mấy|thôi thay đổi|hai, ba|phần tử lạ|số 6 đang chia cho|soi lại|sạch sẽ|chốt bài|bạn ấy|xử lý nốt|tuyệt vời|ra sao|thế nào với nhau|nhật ký phản tư|bước phản tư|bấm nút|bấm sau|nhé\?|đang vướng|ô thắc mắc/i;
  const errorTypes = ["SyntaxError", "IndentationError", "NameError", "TypeError", "ZeroDivisionError", "IndexError", "InfiniteLoopError", "WrongAnswer"];
  for (const ex of EXERCISES) {
    for (const errType of errorTypes) {
      const isSyntax = /Syntax|Indent/.test(errType);
      for (const tier of [1, 2, 3]) {
        const r = generateOfflinePedagogicalResponse({
          exercise: ex,
          tier,
          studentQuestion: "Vì sao bị lỗi ở đây?",
          evalResult: { state_code: isSyntax ? "SYNTAX_ERR" : "LOGIC_ERR", error_category: isSyntax ? "syntax" : "logic", error_type: errType, error_line: 2, error_message: "m" }
        });
        const text = [r.headline, r.explanation, r.socratic_question, ...r.action_steps].join("\n");
        assert.doesNotMatch(text, colloquial, `Colloquial wording in ${ex.id} T${tier} ${errType}`);
        assert.doesNotMatch(text, /bảng Kiểm thử/, `Inconsistent capitalization in ${ex.id} T${tier} ${errType}`);
        const qMarks = (r.socratic_question.match(/\?/g) || []).length;
        assert.ok(qMarks <= 1, `Multiple crammed questions in ${ex.id} T${tier} ${errType}: ${r.socratic_question}`);
        if (isSyntax) {
          assert.doesNotMatch(text, /Theo dõi biến/i, `SYNTAX_ERR should not mention Theo dõi biến (${ex.id} T${tier} ${errType})`);
        }
      }
    }
    for (const allPassed of [false, true]) {
      const r4 = generateOfflinePedagogicalResponse({
        exercise: ex,
        tier: 4,
        studentQuestion: "",
        evalResult: {
          state_code: allPassed ? "ALL_PASSED" : "REFINEMENT_READY",
          all_passed: allPassed,
          refinement_unlocked: true,
          passed_count: allPassed ? 5 : 4,
          total_count: 5,
          passed_ratio: allPassed ? 1 : 0.8,
          test_results: allPassed ? [] : [{ name: "Test biên", type: "boundary", passed: false, args: [0] }],
          quality: { total: allPassed ? 10 : 8.6, feedback: [] }
        }
      });
      const text4 = [r4.headline, r4.explanation, r4.socratic_question, ...r4.action_steps, ...r4.refinement_tips].join("\n");
      assert.doesNotMatch(text4, colloquial, `Colloquial wording in ${ex.id} T4 allPassed=${allPassed}`);
      assert.ok((r4.socratic_question.match(/\?/g) || []).length <= 1, `Multiple questions in ${ex.id} T4`);
    }
  }
});

test("AI settings default to gemini-3.5-flash-lite and auto-upgrade deprecated Gemini models", async () => {
  const { DEFAULT_AI_SETTINGS, loadAISettings } = await import("../web/src/core/llm-client.js");
  assert.equal(DEFAULT_AI_SETTINGS.geminiModel, "gemini-3.5-flash-lite");
  store["pyguard10_ai_settings_v1"] = JSON.stringify({ mode: "gemini", geminiKey: "k", geminiModel: "gemini-2.5-flash" });
  assert.equal(loadAISettings().geminiModel, "gemini-3.5-flash-lite");
  store["pyguard10_ai_settings_v1"] = JSON.stringify({ mode: "gemini", geminiKey: "k", geminiModel: "gemini-2.5-pro" });
  assert.equal(loadAISettings().geminiModel, "gemini-2.5-pro");
  delete store["pyguard10_ai_settings_v1"];
});
