import { Check, Lock } from "lucide-react";
import { useState } from "react";
import { MAX_SOCRATIC_CHARS } from "../../core/scaffold.js";
import { answerSocratic, requestHint, showToast, useSession } from "../../session/store";
import type { Progress, Tier } from "../../session/types";
import { Button, Field, RichText } from "../../ui";
import { showArgs } from "./Result";

const OFFER: Record<Tier, { title: string; body: string }> = {
  1: { title: "Dịch thông báo lỗi", body: "Giải thích lỗi bằng lời của sách giáo khoa và chỉ khu vực cần xem." },
  2: { title: "Tự truy vết", body: "Một trường hợp sai nhỏ nhất và câu hỏi để em tự nhẩm từng bước." },
  3: { title: "Khái niệm và mã giả", body: "Nhắc lại kiến thức, kèm một ví dụ ngắn ở bài khác." },
  4: { title: "Hoàn thiện chương trình", body: "Xử lý trường hợp vùng biên, viết mã gọn và dễ đọc hơn." }
};

interface Props {
  tier: Tier; progress: Progress; onTrace: (() => void) | null;
  access: { open: boolean; requirements: { label: string; met: boolean }[] };
}

export function TierPanel({ tier, progress, access, onTrace }: Props) {
  const { pendingTier, notice } = useSession();
  const [question, setQuestion] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  const hint = progress.hints[tier];
  const offer = OFFER[tier];

  if (pendingTier === tier) return <p className="muted" role="status">Đang đọc bài của em và soạn gợi ý…</p>;

  if (hint && notice?.tier !== tier && !refreshing) {
    return (
      <Hint
        tier={tier}
        progress={progress}
        canRefresh={access.open}
        onRefresh={() => setRefreshing(true)}
        onTrace={onTrace}
      />
    );
  }

  if (!access.open) {
    if (progress.evalResult?.all_passed) return <p>Em đã sửa đúng mà không cần bước này.</p>;
    return (
      <div className="stack">
        <h3>{offer.title}</h3>
        <p>{offer.body}</p>
        <p>Bước này mở khi em đã:</p>
        <ul className="needs">
          {access.requirements.map((r) => (
            <li key={r.label} className={r.met ? "is-met" : ""}>
              {r.met ? <Check size={18} /> : <Lock size={16} />}{r.label}{r.met && <span className="sr-only"> (đã xong)</span>}
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        setRefreshing(false);
        requestHint(tier, question);
      }}
    >
      <h3>{offer.title}</h3>
      <p>{offer.body}</p>
      {tier === 4 && progress.evalResult?.quality && <RubricCard quality={progress.evalResult.quality} />}
      {notice?.tier === tier && (
        <div className="note note--bad" role="alert">
          <strong>{notice.title}</strong>
          <p><RichText text={notice.body} /></p>
          <p>{notice.recovery}</p>
        </div>
      )}
      <Field label={<>Em đang vướng ở đâu? <span className="muted">Không bắt buộc</span></>}>
        {(a) => <input {...a} value={question} maxLength={500} autoComplete="off" onChange={(e) => setQuestion(e.target.value)} />}
      </Field>
      <div className="row-actions">
        <Button variant="primary" type="submit">{refreshing ? "Xin gợi ý mới" : "Mở gợi ý"}</Button>
        {refreshing && <Button variant="quiet" onClick={() => setRefreshing(false)}>Quay lại gợi ý cũ</Button>}
      </div>
    </form>
  );
}

const RUBRIC_ROWS: { key: "correctness" | "boundary" | "structure" | "readability"; label: string; max: number }[] = [
  { key: "correctness", label: "Tính đúng đắn & sửa hết lỗi", max: 4 },
  { key: "boundary", label: "Xử lý dữ liệu & vùng biên", max: 2 },
  { key: "structure", label: "Cấu trúc thuật toán & hàm", max: 2 },
  { key: "readability", label: "Tính dễ đọc & chú thích (PEP 8)", max: 2 }
];

function RubricCard({ quality }: { quality: NonNullable<Progress["evalResult"]>["quality"] }) {
  if (!quality) return null;
  const tone = quality.total >= 8 ? "is-ok" : "is-warn";
  return (
    <section className="rubric" aria-label="Điểm hoàn thiện theo Rubric thang 10">
      <div className="rubric__head">
        <h4>Đánh giá hoàn thiện (Rubric)</h4>
        <strong className={`rubric__score ${tone}`}>{quality.total}/10</strong>
      </div>
      <div className="rubric__bars">
        {RUBRIC_ROWS.map(({ key, label, max }) => {
          const val = quality.breakdown[key] ?? 0;
          const pct = Math.min(100, Math.round((val / max) * 100));
          return (
            <div key={key} className="rubric__row">
              <div className="rubric__meta"><span>{label}</span><span>{val}/{max}</span></div>
              <div className="rubric__track" aria-hidden="true"><div className="rubric__fill" style={{ width: `${pct}%` }} /></div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Hint({
  tier,
  progress,
  canRefresh,
  onRefresh,
  onTrace
}: {
  tier: Tier;
  progress: Progress;
  canRefresh: boolean;
  onRefresh: () => void;
  onTrace: (() => void) | null;
}) {
  const { response: r, usedMode, sig } = progress.hints[tier]!;
  const outdated = sig !== progress.lastSig;
  const ce = r.counterexample;
  const list = (items: string[]) => items.map((s, idx) => <li key={`${idx}-${s.slice(0, 24)}`}><RichText text={s} /></li>);

  return (
    <div className="stack hint">
      {outdated && (
        <p className="note note--warn">
          Gợi ý này viết cho lần chạy trước.{" "}
          {canRefresh && <button type="button" className="link" onClick={onRefresh}>Xin gợi ý mới</button>}
        </p>
      )}
      {tier === 4 && progress.evalResult?.quality && <RubricCard quality={progress.evalResult.quality} />}
      <h3>{r.headline}</h3>
      {tier === 3 && progress.socraticAnswer && <p className="note">Ở bước Truy vết em viết: “{progress.socraticAnswer}”. Đối chiếu ý này với các bước dưới đây.</p>}
      <p><RichText text={r.explanation} /></p>
      {ce && (
        <>
          <dl className="case">
            <div><dt>Đầu vào</dt><dd>{showArgs(ce.args)}</dd></div>
            <div><dt>Mong đợi</dt><dd>{JSON.stringify(ce.expected)}</dd></div>
            <div className="is-bad"><dt>Thực tế</dt><dd>{ce.error || JSON.stringify(ce.actual)}</dd></div>
          </dl>
          {onTrace && !outdated && <Button onClick={onTrace}>Theo dõi biến với trường hợp này</Button>}
        </>
      )}
      {tier === 3 && <ol>{list(r.action_steps)}</ol>}
      {r.sgk_example && <div><h4>Ví dụ ở một bài khác</h4><pre className="console">{r.sgk_example}</pre></div>}
      {r.socratic_question && <p className="question"><RichText text={r.socratic_question} /></p>}
      {tier === 2 && <SocraticForm key={progress.socraticAnswer} saved={progress.socraticAnswer} />}
      {tier !== 3 && r.action_steps.length > 0 && <div><h4>Em có thể làm</h4><ul>{list(r.action_steps)}</ul></div>}
      {tier === 4 && r.refinement_tips.length > 0 && <div><h4>Nên xem lại</h4><ul>{list(r.refinement_tips)}</ul></div>}
      {r.guardrail_triggered && <p className="muted small">Một phần gợi ý đã được ẩn vì chứa sẵn mã lời giải.</p>}
      {usedMode !== "offline_demo" && <p className="muted small">Gợi ý do AI viết, có thể có chỗ chưa đúng. Hãy kiểm chứng bằng cách chạy lại.</p>}
    </div>
  );
}

function SocraticForm({ saved }: { saved: string }) {
  const [answer, setAnswer] = useState(saved);
  const [error, setError] = useState("");
  return (
    <form
      className="stack"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const problem = answerSocratic(answer);
        setError(problem);
        if (!problem) showToast("Đã ghi câu trả lời.");
      }}
    >
      <Field label="Câu trả lời của em" hint={`${answer.length}/${MAX_SOCRATIC_CHARS} ký tự`} error={error}>
        {(a) => <textarea {...a} rows={2} maxLength={MAX_SOCRATIC_CHARS} value={answer} onChange={(e) => { setAnswer(e.target.value); setError(""); }} />}
      </Field>
      <Button variant={saved ? "outline" : "primary"} type="submit" disabled={saved !== "" && answer.trim() === saved}>{saved ? "Cập nhật câu trả lời" : "Gửi câu trả lời"}</Button>
    </form>
  );
}
