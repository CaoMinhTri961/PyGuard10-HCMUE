import { Lock } from "lucide-react";
import { useState } from "react";
import { validateReflection } from "../../core/scaffold.js";
import { saveReflection } from "../../session/store";
import type { Progress } from "../../session/types";
import { Button, Field } from "../../ui";

export function Reflection({ progress, open }: { progress: Progress; open: boolean }) {
  const [writing, setWriting] = useState(progress.reflections.length === 0);
  const [category, setCategory] = useState(progress.firstErrorCategory || "logic");
  const [cause, setCause] = useState("");
  const [prevention, setPrevention] = useState("");
  const [errors, setErrors] = useState<{ cause?: string; prevention?: string }>({});

  if (!open) {
    return (
      <div className="stack">
        <h3>Ghi chú bài học</h3>
        <p>Ghi lại nguyên nhân lỗi và cách phòng tránh cho lần sau. Bài tập được tính hoàn thành khi đạt toàn bộ kiểm thử và đã lưu ghi chú.</p>
        <ul className="needs"><li><Lock size={16} />Đạt từ 80% bộ dữ liệu kiểm thử</li></ul>
      </div>
    );
  }

  return (
    <div className="stack">
      <h3>Ghi chú bài học</h3>
      {progress.reflections.map((r, idx) => <blockquote key={`${idx}-${r.slice(0, 24)}`} className="note">{r.split(" | ").map((line, li) => <p key={`${li}-${line.slice(0, 20)}`}>{line}</p>)}</blockquote>)}
      {writing ? (
        <form
          className="stack"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            const found = validateReflection(cause, prevention);
            setErrors(found);
            if (Object.keys(found).length) return;
            saveReflection(category, cause, prevention);
            setCause("");
            setPrevention("");
            setWriting(false);
          }}
        >
          <Field label="Loại lỗi em vừa sửa">
            {(a) => (
              <select {...a} value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="syntax">Lỗi cú pháp</option>
                <option value="runtime">Lỗi thực thi (ngoại lệ)</option>
                <option value="logic">Lỗi logic hoặc dữ liệu biên</option>
                <option value="refinement">Hoàn thiện mã</option>
              </select>
            )}
          </Field>
          <Field label="Nguyên nhân của lỗi là gì?" error={errors.cause}>
            {(a) => <textarea {...a} rows={2} maxLength={400} value={cause} onChange={(e) => { setCause(e.target.value); setErrors({ ...errors, cause: undefined }); }} />}
          </Field>
          <Field label="Lần sau em cần kiểm tra điều gì để phát hiện sớm lỗi này?" error={errors.prevention}>
            {(a) => <textarea {...a} rows={2} maxLength={400} value={prevention} onChange={(e) => { setPrevention(e.target.value); setErrors({ ...errors, prevention: undefined }); }} />}
          </Field>
          <Button variant="primary" type="submit">Lưu ghi chú</Button>
        </form>
      ) : (
        <Button onClick={() => setWriting(true)}>Viết thêm</Button>
      )}
    </div>
  );
}
