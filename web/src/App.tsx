import { GraduationCap, UserRound } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";
import { LessonNav } from "./features/practice/LessonNav";
import { Practice } from "./features/practice/Practice";
import { StudentDialog } from "./features/practice/StudentDialog";
import { useSession } from "./session/store";
import { Button } from "./ui";
import "./App.css";

const Teacher = lazy(() => import("./features/teacher/Teacher"));

function useHash() {
  const [hash, setHash] = useState(location.hash.slice(1));
  useEffect(() => {
    const update = () => setHash(location.hash.slice(1));
    window.addEventListener("hashchange", update);
    return () => window.removeEventListener("hashchange", update);
  }, []);
  return hash;
}

const TEACHER_PAGES = ["danh-gia", "kien-truc", "nhat-ky", "nguon-ai"];

export function App() {
  const hash = useHash();
  const { studentId, studyGroup, toast } = useSession();
  const [editingStudent, setEditingStudent] = useState(false);
  const teacher = TEACHER_PAGES.includes(hash);

  return (
    <div className={teacher ? "app" : "app app--practice"}>
      <header className="topbar">
        <a className="brand" href="#thuc-hanh">
          <img src="./favicon.svg" alt="" width="32" height="32" />
          PyGuard 10
        </a>
        {!teacher && <LessonNav />}
        <div className="topbar__end">
          {studyGroup !== "EG" && (
            <span className="mode-badge" title={studyGroup === "CG" ? "Nhóm đối chứng: không bật trợ lý AI" : "Chế độ kiểm tra độc lập: tắt trợ lý AI và gợi ý"}>
              {studyGroup === "CG" ? "Đối chứng" : "Kiểm tra"}
            </span>
          )}
          {teacher ? (
            <a className="btn btn--primary" href="#thuc-hanh">Vào bài thực hành</a>
          ) : (
            <>
              <Button variant="quiet" title={`Mã học sinh: ${studentId} (nhấn để đổi)`} aria-label={`Học sinh ${studentId}. Đổi mã học sinh`} onClick={() => setEditingStudent(true)}>
                <UserRound size={18} /><span className="topbar__label">{studentId}</span>
              </Button>
              <a className="btn btn--quiet" href="#nhat-ky" title="Mở khu vực giáo viên" aria-label="Khu vực giáo viên">
                <GraduationCap size={20} /><span className="topbar__label">Giáo viên</span>
              </a>
            </>
          )}
        </div>
      </header>

      {teacher ? (
        <Suspense fallback={<p className="loading">Đang mở…</p>}><Teacher page={hash} /></Suspense>
      ) : (
        <Practice />
      )}

      {editingStudent && <StudentDialog onClose={() => setEditingStudent(false)} />}
      <div role="status">{toast && <div className="toast">{toast}</div>}</div>
    </div>
  );
}
