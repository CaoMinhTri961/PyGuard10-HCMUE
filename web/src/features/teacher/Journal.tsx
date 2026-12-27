import { Download, Trash2 } from "lucide-react";
import { useState } from "react";
import { clearResearchData, EXERCISES, logger, useSession } from "../../session/store";
import type { LogEntry } from "../../session/types";
import { Button } from "../../ui";

const EVENTS: Record<string, string> = {
  RUN_CODE: "Chạy chương trình", REQUEST_HINT: "Xin gợi ý", SOCRATIC_ANSWER: "Trả lời câu hỏi",
  VIEW_TRACE: "Theo dõi biến", SAVE_REFLECTION: "Lưu ghi chú", SOLVED: "Đạt toàn bộ kiểm thử"
};

const formatExCode = (id: string) => id.replace(/^ex0*/, "Bài ");

export function Journal() {
  const { studentId, studyGroup } = useSession();
  const allStudents = logger.getAllStudentIds();
  const [selectedStudent, setSelectedStudent] = useState(studentId);
  const activeStudent = allStudents.includes(selectedStudent) ? selectedStudent : studentId;
  const [confirming, setConfirming] = useState(false);

  const stats = logger.getSummaryStats(activeStudent);
  const maxTier = stats.maxTierByExercise as Record<string, number>;
  const solvedIds = stats.solvedIds as string[];
  const studentLogs = (logger.getLogs() as LogEntry[]).filter((l) => l.student_id === activeStudent);
  const recentLogs = studentLogs.slice().reverse().slice(0, 40);

  const modeHref = (group: "EG" | "CG" | "TEST") => `?group=${group}#thuc-hanh`;

  return (
    <article>
      <h1>Nhật ký học sinh</h1>
      <div className="journal-filter">
        <label htmlFor="journal-student-select">Học sinh đang xem:</label>
        <select
          id="journal-student-select"
          value={activeStudent}
          onChange={(e) => setSelectedStudent(e.target.value)}
        >
          {allStudents.map((sid) => (
            <option key={sid} value={sid}>
              {sid}{sid === studentId ? " (đang mở)" : ""}
            </option>
          ))}
        </select>
        <span className="muted small">Chế độ hiện tại: <strong>{studyGroup}</strong></span>
      </div>

      <p className="lead">
        {activeStudent}: {stats.totalRuns} lượt chạy, {stats.totalHints} lượt nhận gợi ý, {stats.reflections} ghi chú bài học, hoàn thành {stats.completedIds.length}/{EXERCISES.length} bài.
        Hàng rào can thiệp {stats.guardrailHits} lần (chặn lách luật: {stats.injectionBlocks}).
      </p>
      <div className="actions">
        <Button variant="primary" onClick={() => logger.exportCSV()}><Download size={18} />Xuất CSV</Button>
        <Button onClick={() => logger.exportJSON()}><Download size={18} />Xuất JSON</Button>
        <span className="muted small">Tệp xuất gồm mọi học sinh đã dùng trình duyệt này (có cột nhóm thực nghiệm và mã phiên).</span>
      </div>

      <h2>Chế độ thực nghiệm trên máy này</h2>
      <p>Mở liên kết tương ứng để chuyển chế độ cho nhóm thực nghiệm, nhóm đối chứng hoặc bài kiểm tra độc lập (Pre/Post-test):</p>
      <div className="actions">
        <a className={`btn ${studyGroup === "EG" ? "btn--primary" : "btn--outline"}`} href={modeHref("EG")}>Nhóm thực nghiệm (EG – 4 tầng AI)</a>
        <a className={`btn ${studyGroup === "CG" ? "btn--primary" : "btn--outline"}`} href={modeHref("CG")}>Nhóm đối chứng (CG – không AI)</a>
        <a className={`btn ${studyGroup === "TEST" ? "btn--primary" : "btn--outline"}`} href={modeHref("TEST")}>Kiểm tra (TEST – tắt AI &amp; gợi ý)</a>
      </div>

      <h2>Tầng gợi ý sâu nhất ở từng bài</h2>
      <p>Tầng giảm dần qua các bài là dấu hiệu học sinh cần ít hỗ trợ hơn.</p>
      <div className="scroll-x" tabIndex={0} role="group" aria-label="Tầng gợi ý theo bài">
        <table className="table">
          <thead><tr>{EXERCISES.map((e) => <th key={e.id} scope="col">{e.code}</th>)}</tr></thead>
          <tbody>
            <tr>
              {EXERCISES.map((e) => {
                const tier = maxTier[e.id];
                const solved = solvedIds.includes(e.id);
                return (
                  <td key={e.id}>
                    {tier === undefined ? (
                      <span className="muted">Chưa làm</span>
                    ) : tier === 0 ? (
                      solved ? "Tự làm" : <span className="muted">Chưa dùng gợi ý</span>
                    ) : (
                      `Tầng ${tier}`
                    )}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>

      <h2>Hoạt động gần nhất{studentLogs.length > 40 ? ` (40/${studentLogs.length} gần nhất)` : ""}</h2>
      {recentLogs.length === 0 ? <p className="muted">Học sinh này chưa có hoạt động nào.</p> : (
        <div className="scroll-x" tabIndex={0} role="group" aria-label="Hoạt động gần nhất">
          <table className="table">
            <thead><tr><th scope="col">Giờ</th><th scope="col">Bài</th><th scope="col">Hoạt động</th><th scope="col">Kiểm thử</th><th scope="col">Nội dung</th></tr></thead>
            <tbody>
              {recentLogs.map((l) => (
                <tr key={`${l.id}-${l.timestamp}`}>
                  <td>{new Date(l.timestamp).toLocaleTimeString("vi-VN")}</td>
                  <td>{formatExCode(l.exercise_id)}</td>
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
