import { AISource } from "./AISource";
import { Architecture } from "./Architecture";
import { Evaluation } from "./Evaluation";
import { Journal } from "./Journal";
import "./teacher.css";

const PAGES = [
  { id: "nhat-ky", label: "Nhật ký học sinh", Page: Journal },
  { id: "nguon-ai", label: "Nguồn AI", Page: AISource },
  { id: "danh-gia", label: "Đánh giá kỹ thuật", Page: Evaluation },
  { id: "kien-truc", label: "Kiến trúc", Page: Architecture }
];

export default function Teacher({ page }: { page: string }) {
  const { Page } = PAGES.find((p) => p.id === page) ?? PAGES[0];
  return (
    <div className="teacher">
      <nav aria-label="Khu vực giáo viên">
        {PAGES.map((p) => <a key={p.id} href={`#${p.id}`} aria-current={p.id === page ? "page" : undefined}>{p.label}</a>)}
      </nav>
      <main><Page /></main>
    </div>
  );
}
