import { Check, X } from "lucide-react";
import type { EvalResult, TestCase, TestResult } from "../../session/types";

export const showArgs = (args: unknown[]) => args.map((a) => JSON.stringify(a)).join(", ");

export function TestTable({ rows }: { rows: (TestCase | TestResult)[] }) {
  if (!rows.length) return null;
  const ran = "passed" in rows[0];
  return (
    <div className="scroll-x" tabIndex={0} role="group" aria-label="Bảng kiểm thử">
      <table className="table tests">
        <thead>
          <tr><th scope="col">Đầu vào</th><th scope="col">Mong đợi</th>{ran && <th scope="col">Thực tế</th>}{ran && <th scope="col"><span className="sr-only">Kết quả</span></th>}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} title={r.name}>
              <td>
                <code>{showArgs(r.args)}</code>
                {r.type === "boundary" && <span className="badge-bound">Vùng biên</span>}
              </td>
              <td><code>{JSON.stringify(r.expected)}</code></td>
              {"passed" in r && (
                <>
                  <td>{r.error ? <span className="is-bad">{r.error}</span> : <code>{JSON.stringify(r.actual)}</code>}</td>
                  <td className={r.passed ? "is-ok" : "is-bad"}><span className="verdict">{r.passed ? <Check size={18} /> : <X size={18} />}{r.passed ? "Đạt" : "Sai"}</span></td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const TITLES: Record<string, string> = { syntax: "Lỗi cú pháp", runtime: "Lỗi thực thi", logic: "Kết quả chưa đúng" };

export function Result({ result: r, stale }: { result: EvalResult; stale: boolean }) {
  const tone = r.all_passed ? "ok" : r.refinement_unlocked ? "warn" : "bad";
  const title = r.all_passed ? "Đạt toàn bộ kiểm thử" : r.refinement_unlocked ? "Đạt trên 80% kiểm thử" : TITLES[r.error_category] ?? "Còn lỗi";
  const trace = r.traceback.trimEnd().split("\n");
  const last = trace.pop();
  const rows = r.test_results;

  return (
    <section className={`result result--${tone}`} aria-label="Kết quả chạy">
      <div className="result__head">
        <h2>{title}{!r.all_passed && r.error_line ? ` ở dòng ${r.error_line}` : ""}</h2>
        <p className="result__score">
          <span className="pips" aria-hidden="true">
            {Array.from({ length: r.total_count }, (_, i) => <i key={i} className={(rows.length ? rows[i]?.passed : i < r.passed_count) ? "is-on" : ""} />)}
          </span>
          {r.passed_count}/{r.total_count} đạt
        </p>
      </div>
      {!r.all_passed && r.traceback && <p className="result__error"><code>{last}</code></p>}
      {stale && <p className="small">Mã nguồn đã thay đổi sau lần chạy gần nhất. Nhấn Chạy &amp; Kiểm thử để cập nhật kết quả.</p>}

      {rows.length > 0 && (
        <details key={r.ast_signature} open={!r.all_passed}>
          <summary>Bảng kiểm thử</summary>
          <TestTable rows={rows} />
        </details>
      )}
      {(trace.length > 0 && !r.all_passed) || r.stdout ? (
        <details key={`tb-${r.ast_signature}-${r.error_category}`} open={r.error_category === "syntax"}>
          <summary>{r.traceback && !r.all_passed ? "Toàn bộ thông báo của Python" : "Kết quả in ra"}</summary>
          {r.traceback && !r.all_passed && <pre className="console">{r.traceback.trimEnd()}</pre>}
          {r.stdout && <pre className="console">{r.stdout.trimEnd()}</pre>}
        </details>
      ) : null}
    </section>
  );
}
