import { Check, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { nextStep, tierAccess } from "../../core/scaffold.js";
import { EXERCISES, selectExercise } from "../../session/store";
import type { Exercise, Progress, Tier } from "../../session/types";
import { Button, moveTabFocus } from "../../ui";
import { Reflection } from "./Reflection";
import { Result, TestTable } from "./Result";
import { TierPanel } from "./TierPanel";

type Step = Tier | 5;
const STEPS: { id: Step; label: string }[] = [
  { id: 1, label: "Hiểu lỗi" },
  { id: 2, label: "Truy vết" },
  { id: 3, label: "Khái niệm" },
  { id: 4, label: "Hoàn thiện" },
  { id: 5, label: "Phản tư" }
];

/** Bước hỗ trợ ứng với việc nên làm tiếp theo. */
function stepFor(progress: Progress): Step {
  const { focus } = nextStep(progress) as { focus: string };
  const tier = /^tier(\d)$/.exec(focus);
  if (tier) return Number(tier[1]) as Tier;
  if (focus === "reflection" || focus === "next") return 5;
  if (focus === "socratic") return 2;
  return Math.max(1, ...Object.keys(progress.hints).map(Number)) as Tier;
}

interface Props { exercise: Exercise; progress: Progress; stale: boolean; onTrace: (() => void) | null }

export function Coach({ exercise, progress, stale, onTrace }: Props) {
  const recommended = stepFor(progress);
  const [step, setStep] = useState<Step>(recommended);
  // Chỉ tự chuyển bước sau một lần chạy mới. Gợi ý vừa mở phải ở yên cho học sinh đọc.
  useEffect(() => setStep(stepFor(progress)), [progress.evalResult]);

  const next = nextStep(progress) as { title: string; body: string; focus: string };
  const result = progress.evalResult;

  if (!result) {
    return (
      <>
        <div className="next" aria-live="polite">
          <h2>{next.title}</h2>
          <p>{next.body}</p>
        </div>
        <section>
          <h3>Chương trình đúng sẽ cho kết quả</h3>
          <TestTable rows={exercise.testCases} />
        </section>
        <p className="muted">Nếu chưa tự tìm ra lỗi, em sẽ có các gợi ý mở dần từng bước. Gợi ý không đưa sẵn đáp án.</p>
      </>
    );
  }

  const access = tierAccess(progress) as Record<Tier, { open: boolean; requirements: { label: string; met: boolean }[] }>;
  const isOpen = (s: Step) => (s === 5 ? result.refinement_unlocked || progress.reflections.length > 0 : access[s].open || Boolean(progress.hints[s]));
  const isDone = (s: Step) => (s === 5 ? progress.reflections.length > 0 : Boolean(progress.hints[s]));
  const nextExercise = EXERCISES[EXERCISES.indexOf(exercise) + 1];

  return (
    <>
      <Result result={result} stale={stale} />

      <div className="next" aria-live="polite">
        <h2>{next.title}</h2>
        <p>{next.body}</p>
        {recommended !== step && /tier|socratic|reflection/.test(next.focus) && (
          <Button variant="primary" onClick={() => setStep(recommended)}>Tới bước {STEPS[recommended - 1].label}</Button>
        )}
        {next.focus === "next" && nextExercise && (
          <Button variant="primary" onClick={() => selectExercise(nextExercise.id)}>Sang {nextExercise.code}: {nextExercise.shortTitle}</Button>
        )}
      </div>

      <section className="support">
        <div className="steps" role="tablist" aria-label="Các bước hỗ trợ" onKeyDown={moveTabFocus}>
          {STEPS.map(({ id, label }) => (
            <button
              key={id}
              id={`step-${id}`}
              type="button"
              role="tab"
              className={`step ${isDone(id) ? "is-done" : isOpen(id) ? "is-open" : "is-locked"}`}
              aria-selected={step === id}
              aria-controls="step-panel"
              tabIndex={step === id ? 0 : -1}
              onClick={() => setStep(id)}
            >
              <span className="step__dot">{isDone(id) ? <Check size={18} strokeWidth={2.5} /> : isOpen(id) ? id : <Lock size={15} />}</span>
              {label}
              <span className="sr-only">{isDone(id) ? " (đã xem)" : isOpen(id) ? " (mở được)" : " (khóa)"}</span>
            </button>
          ))}
        </div>
        <div id="step-panel" className="panel" role="tabpanel" aria-labelledby={`step-${step}`} tabIndex={-1}>
          {step === 5 ? (
            <Reflection progress={progress} open={isOpen(5)} />
          ) : (
            <TierPanel key={step} tier={step} progress={progress} access={access[step]} onTrace={onTrace} />
          )}
        </div>
      </section>
    </>
  );
}
