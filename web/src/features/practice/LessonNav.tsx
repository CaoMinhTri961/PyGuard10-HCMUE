import { Check } from "lucide-react";
import { currentPhase } from "../../core/scaffold.js";
import { EXERCISES, selectExercise, useSession } from "../../session/store";

/** Sáu bài thu gọn thành số; chỉ bài đang làm hiện tên. */
export function LessonNav() {
  const { exerciseId, studyGroup, progress } = useSession();
  return (
    <nav className="lessons" aria-label="Bài tập">
      <ol>
        {EXERCISES.map((ex, i) => {
          const rawPhase = currentPhase(progress[ex.id]);
          const phase = studyGroup === "TEST" && progress[ex.id].evalResult?.all_passed ? "done" : rawPhase;
          const status = phase === "done" ? "hoàn thành" : phase === "reflect" ? "còn nhật ký phản tư" : phase === "run" ? "chưa chạy" : "đang sửa";
          const current = ex.id === exerciseId;
          return (
            <li key={ex.id}>
              <button
                type="button"
                className={`lesson lesson--${phase}`}
                aria-current={current || undefined}
                aria-label={`Bài ${i + 1}: ${ex.shortTitle}, ${status}`}
                title={`${ex.shortTitle} (${status})`}
                onClick={() => selectExercise(ex.id)}
              >
                {phase === "done" ? <Check size={18} strokeWidth={2.5} /> : i + 1}
                {current && <span>{ex.shortTitle}</span>}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
