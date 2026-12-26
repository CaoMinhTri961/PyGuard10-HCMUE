import { Bug, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { EXERCISES, editCode, logTraceView, runCode, startPython, useSession } from "../../session/store";
import { Button } from "../../ui";
import { Coach } from "./Coach";
import { CodeEditor } from "./CodeEditor";
import type { LineMark } from "./CodeEditor";
import { TracePanel } from "./TracePanel";
import "./practice.css";

export function Practice() {
  const { exerciseId, studyGroup, progress, python, running } = useSession();
  const exercise = EXERCISES.find((e) => e.id === exerciseId)!;
  const p = progress[exerciseId];
  const result = p.evalResult;
  const stale = result !== null && p.lastRunCode !== p.code;
  const [traceStep, setTraceStep] = useState<number | null>(null);
  const runButton = useRef<HTMLButtonElement>(null);
  const side = useRef<HTMLElement>(null);

  // Chỉ tải Pyodide khi học sinh thực sự vào màn hình thực hành (không tải thừa ở trang Giáo viên)
  useEffect(() => {
    void startPython();
  }, []);

  // Kết quả mới hoặc bài khác: đóng theo dõi biến, đưa cột kết quả về đầu
  useEffect(() => {
    setTraceStep(null);
    side.current?.scrollTo({ top: 0 });
  }, [exerciseId, result]);

  const canTrace = studyGroup !== "TEST" && Boolean(result?.trace_steps.length) && !stale;
  const tracing = canTrace && traceStep !== null;
  const mark: LineMark | null = stale || !result ? null
    : tracing ? { line: result.trace_steps[traceStep].line, kind: "trace" }
    : result.error_line && !result.all_passed ? { line: result.error_line, kind: "error" } : null;

  const openTrace = () => {
    setTraceStep(0);
    logTraceView();
  };
  const run = async () => {
    await runCode();
    if (matchMedia("(max-width: 1023px)").matches) side.current?.scrollIntoView({ block: "start" });
  };

  return (
    <main className="practice">
      <div className="work">
        <section className="problem" aria-labelledby="problem-title">
          <h1 id="problem-title">{exercise.title}</h1>
          {/* Đề bài là nội dung tĩnh trong core/exercises.js */}
          <p dangerouslySetInnerHTML={{ __html: exercise.description }} />
        </section>

        <section className="board on-board" aria-label="Bài làm">
          <CodeEditor key={exerciseId} value={p.code} mark={mark} onChange={editCode} onRun={run} onLeave={() => runButton.current?.focus()} />
          {tracing && <TracePanel result={result!} step={traceStep} onStep={setTraceStep} onClose={() => setTraceStep(null)} />}
          <div className="board__bar">
            <Button variant="chalk" disabled={p.code === exercise.starterCode} onClick={() => editCode(exercise.starterCode)}>
              <RotateCcw size={18} />Mã gốc
            </Button>
            {canTrace && (
              <Button variant="chalk" aria-expanded={tracing} onClick={() => (tracing ? setTraceStep(null) : openTrace())}>
                <Bug size={18} />Theo dõi biến
              </Button>
            )}
            <span className="board__status" role="status">
              {python.status === "loading" ? "Đang tải Python…" : python.status === "error" ? python.message : ""}
            </span>
            <Button ref={runButton} variant="run" title="Ctrl + Enter" disabled={python.status !== "ready"} aria-busy={running} onClick={run}>
              <Play size={20} fill="currentColor" />{running ? "Đang chạy…" : "Chạy & Kiểm thử"}
            </Button>
          </div>
        </section>
      </div>

      <aside ref={side} className="side" aria-label="Kết quả và gợi ý">
        <Coach key={exerciseId} exercise={exercise} progress={p} stale={stale} onTrace={canTrace ? openTrace : null} />
      </aside>
    </main>
  );
}
