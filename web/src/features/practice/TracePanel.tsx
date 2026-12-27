import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { EvalResult } from "../../session/types";
import { Button } from "../../ui";

interface Props { result: EvalResult; step: number; onStep: (i: number) => void; onClose: () => void }

export function TracePanel({ result, step, onStep, onClose }: Props) {
  const steps = result.trace_steps;
  const now = steps[step];
  const before = steps[step - 1]?.vars ?? {};
  const vars = Object.entries(now.vars);
  const singleStep = steps.length <= 1;
  const isLastStep = step >= steps.length - 1;
  return (
    <section className="trace" aria-label="Theo dõi biến">
      <div className="trace__bar">
        <Button variant="chalk" disabled={step === 0} onClick={() => onStep(step - 1)}><ChevronLeft size={20} />Trước</Button>
        <input type="range" min={0} max={Math.max(0, steps.length - 1)} value={step} disabled={singleStep} aria-label="Bước thực hiện" aria-valuetext={`Bước ${step + 1}, dòng ${now.line}`} onChange={(e) => onStep(Number(e.target.value))} />
        <span className="trace__count">{step + 1}/{steps.length}</span>
        <Button variant="chalk" disabled={isLastStep} onClick={() => onStep(step + 1)}>Sau<ChevronRight size={20} /></Button>
        <Button variant="chalk" aria-label="Đóng Theo dõi biến" onClick={onClose}><X size={20} /></Button>
      </div>
      <p className="trace__line">
        {result.trace_source_test && <span className="trace__source">{result.trace_source_test} · </span>}
        {singleStep
          ? `Chương trình dừng ngay tại dòng ${now.line} (1 bước). Quan sát giá trị biến bên dưới.`
          : isLastStep
          ? `Đây là bước cuối cùng của lượt truy vết (dòng ${now.line}). Quan sát giá trị biến bên dưới và đối chiếu với Bảng kiểm thử.`
          : `Sắp thực hiện dòng ${now.line}. Dự đoán giá trị biến tiếp theo rồi nhấn Sau.`}
        {result.trace_truncated && " Chỉ hiển thị 60 bước đầu."}
      </p>
      <dl className="trace__vars">
        {vars.map(([name, value]) => {
          const changed = step > 0 && before[name] !== value;
          return (
            <div key={name} className={changed ? "is-changed" : ""}>
              <dt>{name}</dt>
              <dd>{value}{changed && <small>{name in before ? `trước: ${before[name]}` : "mới tạo"}</small>}</dd>
            </div>
          );
        })}
        {!vars.length && <p>Chưa có biến nào.</p>}
      </dl>
    </section>
  );
}
