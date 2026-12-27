import { ArrowRight, BrainCircuit, Code2, FileSpreadsheet, ShieldCheck, SquareTerminal } from "lucide-react";
import { Fragment } from "react";

const FLOW = [
  { Icon: Code2, title: "Học sinh viết mã", body: "Khung soạn thảo trên trình duyệt" },
  { Icon: SquareTerminal, title: "Python chạy và chẩn đoán", body: "Pyodide, cây cú pháp AST, bộ kiểm thử, phản ví dụ nhỏ nhất" },
  { Icon: ShieldCheck, title: "Hàng rào 3 lớp", body: "Khóa tầng, chặn câu lệnh lách luật, ẩn mã lời giải" },
  { Icon: BrainCircuit, title: "Nguồn gợi ý", body: "Gợi ý soạn sẵn, Gemini hoặc API tương thích OpenAI" }
];

const TIERS = [
  ["1. Hiểu lỗi", "Đã chạy và chưa đạt 100%", "Dịch lỗi theo thuật ngữ SGK, chỉ khu vực cần xem. Không nói cách sửa.", "Tải nhận thức (Sweller, 1988, 2011)"],
  ["2. Truy vết", "Đã xem Tầng 1 và tự sửa thực chất mà vẫn còn lỗi", "Phản ví dụ nhỏ nhất, câu hỏi gợi mở, ô trả lời tối đa 150 ký tự.", "Vấn đáp Socratic (Paul & Elder, 2007); tìm trợ giúp thích ứng (Aleven và cộng sự, 2003)"],
  ["3. Khái niệm", "Đã trả lời câu hỏi Tầng 2 và tự sửa thêm một lần", "Kiến thức SGK, mã giả, ví dụ tối đa 3 dòng ở bài khác.", "ZPD và giàn giáo (Vygotsky, 1978; van de Pol và cộng sự, 2010)"],
  ["4. Hoàn thiện", "Đạt từ 80% kiểm thử", "Xử lý vùng biên, trình bày theo PEP 8.", "Tính tự chủ (Darvishi và cộng sự, 2024); tự tin năng lực (Bandura, 1997)"],
  ["5. Ghi chú", "Đạt từ 80% kiểm thử", "Ghi lại nguyên nhân lỗi và cách phòng tránh. Hoàn thành bài = đạt 100% và đã lưu ghi chú.", "Gỡ lỗi phản tư (Fang và cộng sự, 2025)"]
];

const TERMS = [
  ["str", "Xâu ký tự", "Chuỗi, mảng ký tự"],
  ["list", "Danh sách", "Mảng, véc-tơ"],
  ["a[i]", "Chỉ số, từ 0 đến len(a) - 1", "Chỉ mục, độ lệch"],
  ["if / elif / else", "Câu lệnh rẽ nhánh", "Toán tử điều kiện"],
  ["for / while", "Câu lệnh lặp", "Vòng quay, bộ lặp"],
  ["def", "Hàm; tham số, đối số", "Phương thức, tham biến"],
  ["int() / float() / str()", "Chuyển đổi kiểu dữ liệu", "Phân tích kiểu"]
];

export function Architecture() {
  return (
    <article>
      <h1>Kiến trúc và quy trình sư phạm</h1>
      <p className="lead">Python và bộ kiểm thử quyết định chương trình sai ở đâu. AI chỉ diễn đạt kết quả đó thành gợi ý, trong giới hạn của hàng rào sư phạm.</p>

      <figure className="flow">
        <ol>
          {FLOW.map(({ Icon, title, body }, i) => (
            <Fragment key={title}>
              {i > 0 && <li aria-hidden="true" className="flow__arrow"><ArrowRight size={24} /></li>}
              <li><Icon size={30} strokeWidth={1.75} aria-hidden="true" /><strong>{title}</strong><span>{body}</span></li>
            </Fragment>
          ))}
        </ol>
        <figcaption><FileSpreadsheet size={20} aria-hidden="true" />Mỗi thao tác được ghi vào nhật ký trên máy, xuất ra CSV hoặc JSON để phân tích.</figcaption>
      </figure>

      <h2>Bốn tầng gợi ý và ghi chú bài học</h2>
      <div className="scroll-x" tabIndex={0} role="group" aria-label="Bốn tầng gợi ý">
        <table className="table">
          <thead><tr><th scope="col">Bước</th><th scope="col">Khi nào mở</th><th scope="col">Học sinh nhận được</th><th scope="col">Cơ sở</th></tr></thead>
          <tbody>{TIERS.map(([a, b, c, d]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td><td>{d}</td></tr>)}</tbody>
        </table>
      </div>
      <p>Tự sửa thực chất nghĩa là cây cú pháp của mã khác mọi phiên bản đã chạy. Thêm dấu cách, chú thích hoặc quay về mã cũ không được tính.</p>

      <h2>Thuật ngữ SGK Tin học 10</h2>
      <div className="scroll-x" tabIndex={0} role="group" aria-label="Thuật ngữ">
        <table className="table">
          <thead><tr><th scope="col">Python</th><th scope="col">Cách gọi trong PyGuard 10</th><th scope="col">Không dùng</th></tr></thead>
          <tbody>{TERMS.map(([a, b, c]) => <tr key={a}><td><code>{a}</code></td><td><strong>{b}</strong></td><td>{c}</td></tr>)}</tbody>
        </table>
      </div>

      <p className="muted small credit">
        Sản phẩm nghiên cứu của Khoa Công nghệ Thông tin, Trường Đại học Sư phạm TP. Hồ Chí Minh. Dùng Pyodide (MPL-2.0), IBM Plex (SIL OFL 1.1) và Lucide (ISC).{" "}
        <a href="https://github.com/CaoMinhTri961/PyGuard10-HCMUE">Mã nguồn trên GitHub</a>
      </p>
    </article>
  );
}
