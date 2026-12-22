import { useState } from "react";
import { changeStudent, showToast, useSession } from "../../session/store";
import { Button, Dialog, Field } from "../../ui";

export function StudentDialog({ onClose }: { onClose: () => void }) {
  const { studentId } = useSession();
  const [id, setId] = useState(studentId);
  return (
    <Dialog title="Mã học sinh" onClose={onClose}>
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault();
          changeStudent(id);
          showToast(`Đang làm bài với mã ${id.trim() || "HS_10A1_01"}.`);
          onClose();
        }}
      >
        <Field label="Mã của em" hint="Dùng mã giáo viên phát, không ghi họ tên thật. Mỗi mã có bài làm riêng trên máy này.">
          {(a) => <input {...a} value={id} maxLength={24} autoComplete="off" spellCheck={false} onChange={(e) => setId(e.target.value)} />}
        </Field>
        <Button variant="primary" type="submit">Dùng mã này</Button>
      </form>
    </Dialog>
  );
}
