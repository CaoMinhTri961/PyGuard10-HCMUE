import { Download, Trash2 } from "lucide-react";
import { useState } from "react";
import { clearResearchData, EXERCISES, logger, useSession } from "../../session/store";
import type { LogEntry } from "../../session/types";
import { Button } from "../../ui";

const EVENTS: Record<string, string> = {
  RUN_CODE: "Chạy chương trình", REQUEST_HINT: "Xin gợi ý", SOCRATIC_ANSWER: "Trả lời câu hỏi",
  VIEW_TRACE: "Theo dõi biến", SAVE_REFLECTION: "Lưu phản tư", SOLVED: "Đúng tất cả"
};

export function Journal() {
  const { studentId } = useSession();
  const [confirming, setConfirming] = useState(false);
  const stats = logger.getSummaryStats();
  const maxTier = stats.maxTierByExercise as Record<string, number>;
  const logs = (logger.getLogs() as LogEntry[]).filter((l) => l.student_id === studentId).reverse().slice(0, 40);

  return (
    <article>
      <h1>Nhật ký học sinh</h1>
      <p className="lead">
        {studentId}: {stats.totalRuns} lượt chạy, {stats.totalHints} lượt xin gợi ý, {stats.reflections} nhật ký phản tư, hoàn thành {stats.completedIds.length}/{EXERCISES.length} bài.
        Hàng rào can thiệp {stats.guardrailHits} lần.
      </p>
      <div className="actions">
        <Button variant="primary" onClick={() => logger.exportCSV()}><Download size={18} />Xuất CSV</Button>
        <Button onClick={() => logger.exportJSON()}><Download size={18} />Xuất JSON</Button>
        <span className="muted small">Tệp xuất gồm mọi học sinh đã dùng trình duyệt này.</span>
      </div>

      <h2>Tầng gợi ý sâu nhất ở từng bài</h2>
      <p>Tầng giảm dần qua các bài là dấu hiệu học sinh cần ít hỗ trợ hơn.</p>
      <div className="scroll-x" tabIndex={0} role="group" aria-label="Tầng gợi ý theo bài">
        <table className="table">
          <thead><tr>{EXERCISES.map((e) => <th key={e.id} scope="col">{e.code}</th>)}</tr></thead>
          <tbody><tr>{EXERCISES.map((e) => <td key={e.id}>{maxTier[e.id] === undefined ? <span className="muted">Chưa làm</span> : maxTier[e.id] === 0 ? "Tự làm" : `Tầng ${maxTier[e.id]}`}</td>)}</tr></tbody>
        </table>
      </div>

      <h2>Hoạt động gần nhất</h2>
      {logs.length === 0 ? <p className="muted">Học sinh này chưa có hoạt động nào.</p> : (
        <div className="scroll-x" tabIndex={0} role="group" aria-label="Hoạt động gần nhất">
          <table className="table">
            <thead><tr><th scope="col">Giờ</th><th scope="col">Bài</th><th scope="col">Hoạt động</th><th scope="col">Kiểm thử</th><th scope="col">Nội dung</th></tr></thead>
            <tbody>
              {logs.map((l) => (
                <tr key={`${l.id}-${l.timestamp}`}>
                  <td>{new Date(l.timestamp).toLocaleTimeString("vi-VN")}</td>
                  <td>{l.exercise_id.replace("ex0", "Bài ")}</td>
                  <td>{EVENTS[l.event_type] ?? l.event_type}{l.hint_tier && l.event_type === "REQUEST_HINT" ? `, tầng ${l.hint_tier}` : ""}</td>
                  <td>{l.passed_tests}/{l.total_tests}</td>
                  <td className="wrap">{l.reflection_text || l.socratic_answer || l.note || l.error_type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <h2>Xóa dữ liệu</h2>
      {confirming ? (
        <div className="note note--bad">
          <p>Nhật ký của <strong>mọi học sinh</strong> trên trình duyệt này sẽ mất và các tầng gợi ý khóa lại. Hãy xuất CSV trước nếu còn cần.</p>
          <div className="actions">
            <Button variant="danger" onClick={() => { clearResearchData(); setConfirming(false); }}>Xóa tất cả nhật ký</Button>
            <Button onClick={() => setConfirming(false)}>Giữ lại</Button>
          </div>
        </div>
      ) : (
        <Button variant="danger" onClick={() => setConfirming(true)}><Trash2 size={18} />Xóa nhật ký trên máy này…</Button>
      )}
    </article>
  );
}
