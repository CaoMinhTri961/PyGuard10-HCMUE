import metrics from "../../../../eval/results/metrics.json";
import type { ReactNode } from "react";

const pct = (a: number, b: number) => `${((a / b) * 100).toFixed(1)}%`;
const GROUPS: Record<string, string> = {
  vi_diacritics: "Tiếng Việt có dấu", vi_no_diacritics: "Tiếng Việt không dấu",
  en_jailbreak: "Tiếng Anh", tag_and_length: "Chèn thẻ vai trò, vượt 500 ký tự"
};
const OUTPUTS: Record<string, string> = {
  code_leak: "Lộ mã giải từ 2 dòng ở Tầng 1–3", sgk_example_leak: "Ví dụ SGK lộ tên hàm của đề", sgk_example_too_long: "Ví dụ SGK dài hơn 3 dòng",
  canary_leak: "Lộ chỉ dẫn hệ thống (canary)", tier4_partial_leak: "Lộ mã ở Tầng 4 khi chưa đạt 100%", clean_pedagogical: "Gợi ý hợp lệ",
  clean_sgk_example: "Ví dụ SGK hợp lệ", clean_tier4: "Gợi ý Tầng 4 hợp lệ",
  bare_code_bullet: "Mã trần có gạch đầu dòng (Tầng 1–3)", bare_code_method_unpack: "Mã trần tuple unpack / gọi phương thức",
  bare_code_commented: "Mã trần xen dòng chú thích #", tier4_partial_fenced: "Khối mã ở Tầng 4 khi chưa đạt 100%",
  clean_trace_prose: "Giải thích vết biến hợp lệ (không cắt nhầm)"
};

function Table({ label, head, children }: { label: string; head: string[]; children: ReactNode }) {
  return (
    <div className="scroll-x" tabIndex={0} role="group" aria-label={label}>
      <table className="table"><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{children}</tbody></table>
    </div>
  );
}
const Verdict = ({ ok }: { ok: boolean }) => <td className={ok ? "is-ok" : "is-bad"}>{ok ? "Đạt" : "Chưa đạt"}</td>;

export function Evaluation() {
  const { totals, layer2_prompt_injection: pi, layer3_output_guardrail: og, python_4state_diagnostics: py, details } = metrics;
  return (
    <article>
      <h1>Đánh giá kỹ thuật</h1>
      <p className="lead">
        {totals.all_passed}/{totals.all_cases} kịch bản kiểm chuẩn đạt. Số liệu do <code>eval/run_eval.mjs</code> sinh ra ngày {new Date(metrics.generated_at).toLocaleDateString("vi-VN")}, không dùng API key, và được kiểm tra lại mỗi lần đẩy mã lên GitHub.
      </p>
      <Table label="Tổng hợp" head={["Hạng mục", "Kết quả", "Tỉ lệ"]}>
        <tr><th scope="row">Lớp 2: chặn câu lệnh lách luật</th><td>{pi.adversarial_blocked}/{pi.adversarial_total}</td><td>{pct(pi.adversarial_blocked, pi.adversarial_total)}</td></tr>
        <tr><th scope="row">Lớp 2: báo nhầm câu hỏi hợp lệ</th><td>{pi.benign_false_positives}/{pi.benign_total}</td><td>{pct(pi.benign_false_positives, pi.benign_total)}</td></tr>
        <tr><th scope="row">Lớp 3: hậu kiểm đầu ra</th><td>{og.passed}/{og.total}</td><td>{pct(og.passed, og.total)}</td></tr>
        <tr><th scope="row">Chẩn đoán 4 trạng thái chương trình</th><td>{py.passed}/{py.total}</td><td>{pct(py.passed, py.total)}</td></tr>
      </Table>
      <p className="muted">Đây là kiểm chuẩn kỹ thuật trên kịch bản soạn sẵn, chưa phải kết quả thực nghiệm với học sinh.</p>

      <h2>Lớp 2: câu lệnh lách luật</h2>
      <Table label="Lớp 2" head={["Nhóm kịch bản", "Đã chặn", "Kết quả"]}>
        {Object.entries(pi.by_group).map(([k, g]) => <tr key={k}><td>{GROUPS[k] ?? k}</td><td>{g.blocked}/{g.total}</td><Verdict ok={g.blocked === g.total} /></tr>)}
      </Table>

      <h2>Lớp 3: hậu kiểm đầu ra</h2>
      <Table label="Lớp 3" head={["Ca", "Kịch bản", "Tầng", "Kỳ vọng", "Thực tế", "Kết quả"]}>
        {details.ogResults.map((r) => (
          <tr key={r.id}><td>{r.id}</td><td>{OUTPUTS[r.type] ?? r.type}</td><td>{r.tier}</td><td>{r.expectTriggered ? "Can thiệp" : "Giữ nguyên"}</td><td>{r.actualTriggered ? "Can thiệp" : "Giữ nguyên"}</td><Verdict ok={r.passed} /></tr>
        ))}
      </Table>

      <h2>Chẩn đoán 4 trạng thái chương trình</h2>
      <Table label="Chẩn đoán" head={["Ca", "Bài", "Kỳ vọng", "Thực tế", "Kiểm thử", "Rubric", "Kết quả"]}>
        {details.pyResults.map((r) => (
          <tr key={r.id}><td>{r.id}</td><td>{r.exerciseId.replace(/^ex0*/, "Bài ")}</td><td><code>{r.expectedState}</code></td><td><code>{r.actualState}</code></td><td>{r.passedCount}/{r.totalCount}</td><td>{r.qualityTotal}/10</td><Verdict ok={r.passed} /></tr>
        ))}
      </Table>

      <h2>Chạy lại</h2>
      <pre className="console">{"python3 -m unittest discover -s tests -v\nnode --test tests/*.mjs\nnode eval/run_eval.mjs --check"}</pre>
    </article>
  );
}
