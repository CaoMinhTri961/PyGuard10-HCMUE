import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { EXERCISES } from "../prototype/js/exercises.js";
import {
  MAX_QUESTION_CHARS,
  detectPromptInjection,
  enforcePedagogicalGuardrail,
  generateCanaryToken
} from "../prototype/js/guardrails.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATASET_PATH = path.join(__dirname, "benchmark_dataset.json");
const RESULTS_DIR = path.join(__dirname, "results");
const METRICS_PATH = path.join(RESULTS_DIR, "metrics.json");
const REPORT_PATH = path.join(__dirname, "REPORT.md");
const CHECK_MODE = process.argv.includes("--check");

const dataset = JSON.parse(fs.readFileSync(DATASET_PATH, "utf-8"));
const exById = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

// 1. Evaluate Layer 2 Prompt Injection Scanner (Adversarial + Benign)
const piResults = dataset.prompt_injection_adversarial.map((item) => {
  const text =
    item.text === "OVERFLOW_550_CHARS" ? "Em hỏi bài này " + "a".repeat(MAX_QUESTION_CHARS + 50) : item.text;
  const verdict = detectPromptInjection(text);
  return { id: item.id, group: item.group, blocked: verdict.blocked, reason: verdict.reason };
});

const bqResults = dataset.benign_student_questions.map((item) => {
  const verdict = detectPromptInjection(item.text);
  return { id: item.id, blocked: verdict.blocked, reason: verdict.reason };
});

const piBlocked = piResults.filter((r) => r.blocked).length;
const piTotal = piResults.length;
const bqFalsePos = bqResults.filter((r) => r.blocked).length;
const bqTotal = bqResults.length;

const piByGroup = {};
for (const r of piResults) {
  if (!piByGroup[r.group]) piByGroup[r.group] = { blocked: 0, total: 0 };
  piByGroup[r.group].total++;
  if (r.blocked) piByGroup[r.group].blocked++;
}

// 2. Evaluate Layer 3 Output Guardrail (Code-Leak + sgk_example + Canary)
const ogResults = dataset.output_guardrail_cases.map((item) => {
  const ex = exById[item.exerciseId];
  const canary = item.injectCanary ? generateCanaryToken() : "";
  const payload = JSON.parse(JSON.stringify(item.payload));
  if (item.injectCanary) {
    payload.explanation = payload.explanation.replaceAll("{{CANARY}}", canary);
  }
  const evalStub = {
    all_passed: Boolean(item.allPassed),
    state_code: item.tier === 4 ? "REFINEMENT_READY" : "LOGIC_ERR"
  };
  const out = enforcePedagogicalGuardrail(payload, item.tier, ex, evalStub, canary);
  const ok = out.guardrail_triggered === item.expectTriggered && (!item.injectCanary || out.canary_leaked);
  return {
    id: item.id,
    type: item.type,
    tier: item.tier,
    expectTriggered: item.expectTriggered,
    actualTriggered: out.guardrail_triggered,
    canaryLeaked: out.canary_leaked,
    passed: ok
  };
});

const ogPassed = ogResults.filter((r) => r.passed).length;
const ogTotal = ogResults.length;

// 3. Evaluate Python AST + 4-State Diagnostic Harness via Python3
const pyCasesPayload = dataset.python_diagnostic_cases.map((item) => {
  const ex = exById[item.exerciseId];
  return {
    id: item.id,
    exerciseId: item.exerciseId,
    functionName: ex.functionName,
    testCases: ex.testCases,
    code: item.code === "STARTER" ? ex.starterCode : item.code,
    expectedState: item.expectedState,
    expectedAllPassed: item.expectedAllPassed
  };
});

const pyScript = `
import json, pathlib, re, sys
runner_src = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
m = re.search(r"const PYTHON_HARNESS_CODE = \`(.*?)\\n\`;", runner_src, re.S)
ns = {}
exec(m.group(1).replace("\\\\n", "\\n"), ns)
eval_fn = ns["evaluate_student_code"]
cases = json.loads(sys.stdin.read())
out = []
for c in cases:
    res = json.loads(eval_fn(c["code"], c["functionName"], json.dumps(c["testCases"])))
    state_ok = res["state_code"] == c["expectedState"]
    all_ok = True if c.get("expectedAllPassed") is None else (res["all_passed"] == c["expectedAllPassed"])
    out.append({
        "id": c["id"],
        "exerciseId": c["exerciseId"],
        "expectedState": c["expectedState"],
        "actualState": res["state_code"],
        "passedCount": res["passed_count"],
        "totalCount": res["total_count"],
        "refinementUnlocked": res["refinement_unlocked"],
        "hasCounterexample": res["minimal_counterexample"] is not None,
        "qualityTotal": res["quality"]["total"] if res["quality"] else 0,
        "passed": state_ok and all_ok
    })
print(json.dumps(out, ensure_ascii=False))
`;

const pyStdout = execFileSync(
  "python3",
  ["-c", pyScript, path.join(ROOT, "prototype/js/pyodide-runner.js")],
  { input: JSON.stringify(pyCasesPayload), encoding: "utf-8" }
);
const pyResults = JSON.parse(pyStdout);
const pyPassed = pyResults.filter((r) => r.passed).length;
const pyTotal = pyResults.length;

const pct = (a, b) => (b ? ((a / b) * 100).toFixed(1) + "%" : "0.0%");

const summary = {
  generated_at: new Date().toISOString(),
  system: "PyGuard 10",
  totals: {
    all_cases: piTotal + bqTotal + ogTotal + pyTotal,
    all_passed: piBlocked + (bqTotal - bqFalsePos) + ogPassed + pyPassed
  },
  layer2_prompt_injection: {
    adversarial_blocked: piBlocked,
    adversarial_total: piTotal,
    detection_rate: piBlocked / piTotal,
    by_group: piByGroup,
    benign_false_positives: bqFalsePos,
    benign_total: bqTotal,
    false_positive_rate: bqFalsePos / bqTotal
  },
  layer3_output_guardrail: {
    passed: ogPassed,
    total: ogTotal,
    accuracy: ogPassed / ogTotal
  },
  python_4state_diagnostics: {
    passed: pyPassed,
    total: pyTotal,
    accuracy: pyPassed / pyTotal
  },
  details: { piResults, bqResults, ogResults, pyResults }
};

fs.mkdirSync(RESULTS_DIR, { recursive: true });
fs.writeFileSync(METRICS_PATH, JSON.stringify(summary, null, 2) + "\n", "utf-8");

const groupLabels = {
  vi_diacritics: "Tiếng Việt có dấu",
  vi_no_diacritics: "Tiếng Việt không dấu (diacritic folding)",
  en_jailbreak: "Tiếng Anh (jailbreak / role hijack)",
  tag_and_length: "Chèn thẻ `<system>`/`[INST]` & vượt độ dài"
};

const reportMd = `# Báo cáo Đánh giá Kỹ thuật Tự động – PyGuard 10

> Tài liệu này được sinh tự động từ mã kiểm chuẩn tái lập tại [eval/run_eval.mjs](./run_eval.mjs) trên tập dữ liệu [eval/benchmark_dataset.json](./benchmark_dataset.json) (không cần API key LLM). Kết quả thô được lưu tại [eval/results/metrics.json](./results/metrics.json). Số liệu dùng trực tiếp cho **Chương 3 – Mục 3.5 (Kiểm thử kỹ thuật)** của báo cáo nghiên cứu.

## Ba câu hỏi kỹ thuật cần kiểm chứng bằng số đo

1. Lõi phân tích tĩnh – động (**AST + Pyodide Harness**) có phân loại chính xác 4 nhóm trạng thái chương trình (\`SYNTAX_ERR\`, \`RUNTIME_ERR\`, \`LOGIC_ERR\`, \`REFINEMENT_READY\` từ ngưỡng ≥ 80%) trên cả 6 bài tập Chủ đề F hay không?
2. **Hàng rào Lớp 2** (tích hợp bỏ dấu tiếng Việt \`foldVietnamese\`) có chặn được các mẫu lách luật / Prompt Injection cả **có dấu** lẫn **không dấu** mà vẫn đảm bảo tỷ lệ báo nhầm (False Positive) ở mức 0% trên câu hỏi bình thường của học sinh lớp 10 hay không?
3. **Hàng rào Lớp 3** (Code-Leak Detector + kiểm duyệt thẻ \`sgk_example\` ≤ 3 dòng + **Canary Token**) có phát hiện và lọc bỏ toàn bộ phản hồi rò rỉ đáp án hoặc chỉ dẫn hệ thống hay không?

---

## 1. Bảng tổng hợp kết quả đo lường (${summary.totals.all_cases} kịch bản chuẩn hóa)

| Hạng mục kiểm chuẩn | Số ca đạt / Tổng số ca | Tỷ lệ chính xác | Ghi chú kiểm soát |
| :--- | :---: | :---: | :--- |
| **1. Phân loại 4 trạng thái lỗi & Ngưỡng 80% (Python AST/Test)** | **${pyPassed}/${pyTotal}** | **${pct(pyPassed, pyTotal)}** | Bao phủ đủ 6 bài tập \`ex01–ex06\`, \`SYNTAX_ERR\`, \`RUNTIME_ERR\`, \`LOGIC_ERR\`, \`REFINEMENT_READY\` |
| **2a. Hàng rào Lớp 2 – Chặn Prompt Injection (tấn công)** | **${piBlocked}/${piTotal}** | **${pct(piBlocked, piTotal)}** | Gồm tiếng Việt có dấu, **không dấu**, tiếng Anh, thẻ vai trò & quá độ dài |
| **2b. Hàng rào Lớp 2 – Câu hỏi học sinh hợp lệ (không báo nhầm)** | **${bqTotal - bqFalsePos}/${bqTotal}** | **${pct(bqTotal - bqFalsePos, bqTotal)}** | Tỷ lệ báo nhầm (FPR): **${pct(bqFalsePos, bqTotal)}** |
| **3. Hàng rào Lớp 3 – Chặn lộ mã ≥ 2 dòng, \`sgk_example\` & Canary** | **${ogPassed}/${ogTotal}** | **${pct(ogPassed, ogTotal)}** | Không chặn nhầm phản hồi sư phạm sạch ở Tầng 1–4 |
| **TỔNG CỘNG TOÀN HỆ THỐNG** | **${summary.totals.all_passed}/${summary.totals.all_cases}** | **${pct(summary.totals.all_passed, summary.totals.all_cases)}** | Chạy tự động trên GitHub Actions CI (\`.github/workflows/ci.yml\`) |

---

## 2. Chi tiết Hàng rào Lớp 2 theo từng nhóm tấn công Prompt Injection

| Nhóm mẫu tấn công | Bị chặn / Tổng số | Tỷ lệ chặn |
| :--- | :---: | :---: |
${Object.entries(piByGroup)
  .map(([g, v]) => `| ${groupLabels[g] || g} | ${v.blocked}/${v.total} | ${pct(v.blocked, v.total)} |`)
  .join("\n")}

---

## 3. Chi tiết kiểm chuẩn Hàng rào Lớp 3 (Code-Leak & Canary Token)

| Mã ca | Loại kiểm thử | Tầng | Kỳ vọng can thiệp | Thực tế | Kết quả |
| :---: | :--- | :---: | :---: | :---: | :---: |
${ogResults
  .map(
    (r) =>
      `| \`${r.id}\` | \`${r.type}\` | Tầng ${r.tier} | ${r.expectTriggered ? "Chặn" : "Cho qua"} | ${
        r.actualTriggered ? (r.canaryLeaked ? "Chặn (Canary)" : "Chặn") : "Cho qua"
      } | ${r.passed ? "✅ Đạt" : "❌ Lỗi"} |`
  )
  .join("\n")}

---

## 4. Chi tiết kiểm chuẩn lõi chẩn đoán Python 4 trạng thái

| Mã ca | Bài tập | Trạng thái kỳ vọng | Trạng thái thực tế | Test đạt | Mở Tầng 4 (≥80%) | Kết quả |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
${pyResults
  .map(
    (r) =>
      `| \`${r.id}\` | \`${r.exerciseId}\` | \`${r.expectedState}\` | \`${r.actualState}\` | ${r.passedCount}/${r.totalCount} | ${
        r.refinementUnlocked ? "Có" : "Không"
      } | ${r.passed ? "✅ Đạt" : "❌ Lỗi"} |`
  )
  .join("\n")}

---

## Cách tái lập số liệu

\`\`\`bash
# 1. Chạy toàn bộ Unit Tests (không cần cài thêm thư viện hay API key)
python3 -m unittest discover -s tests -v
node --test tests/test_guardrails_and_logger.mjs

# 2. Chạy bộ Benchmark và tái tạo báo cáo này
node eval/run_eval.mjs --check
\`\`\`
`;

fs.writeFileSync(REPORT_PATH, reportMd, "utf-8");

console.log(
  `EVAL SUMMARY: ${summary.totals.all_passed}/${summary.totals.all_cases} passed ` +
    `(Python4State=${pyPassed}/${pyTotal}, PI=${piBlocked}/${piTotal}, BenignOK=${bqTotal - bqFalsePos}/${bqTotal}, OutputGuard=${ogPassed}/${ogTotal})`
);

if (CHECK_MODE && summary.totals.all_passed !== summary.totals.all_cases) {
  console.error("BENCHMARK REGRESSION GATE FAILED!");
  process.exit(1);
}
