# Sản phẩm Nghiên cứu Tốt nghiệp (HCMUE – Sư phạm Tin học)

> **Đề tài:** *Nghiên cứu việc sử dụng AI tạo sinh trong hỗ trợ học sinh lớp 10 sửa lỗi và hoàn thiện chương trình Python*  
> **Hướng triển khai:** Xây dựng Hệ thống Trợ lý AI **PyGuard 10** (Giàn giáo 4 tầng gắn kiểm chứng AST + Hàng rào 3 lớp + Phản tư) theo bố cục **4 Chương** chuẩn Khoa CNTT – HCMUE và Chương trình GDPT 2018 (Tin học lớp 10 – Chủ đề F).  
> **🚀 Demo trực tuyến (GitHub Pages – không cần clone/cài đặt):** **https://caominhtri961.github.io/PyGuard10-HCMUE/** *(hoặc mở trực tiếp https://caominhtri961.github.io/PyGuard10-HCMUE/prototype/)*

---

## 1. Cấu trúc thư mục dự án

```text
SPNC/
├── README.md                          # Tài liệu hướng dẫn tổng quan này
├── DESIGN.md                          # Hệ thống thiết kế giao diện "Phiếu thực hành Tin học 10" (typography, bảng màu, không emoji)
├── index.html & .nojekyll             # Điểm vào tự động chuyển hướng cho GitHub Pages Live Demo
├── .github/workflows/ci.yml           # GitHub Actions CI: tự chạy syntax check, unit tests & benchmark 70 ca mỗi lần push
├── bao_cao/                           # Thư mục riêng chứa báo cáo toàn quyển (.docx, tách khỏi phần web)
│   ├── khung_bao_cao_chuan_HCMUE.docx # Báo cáo toàn quyển chuẩn HCMUE (24.300+ từ: Thủ tục, Mở đầu, Chương 1, Chương 2, Mục 4.1, Phụ lục, 44 TLTK APA 7th)
│   └── tham_khao/                     # Tài liệu báo cáo mẫu tham khảo cục bộ (không đẩy lên GitHub)
├── docs/
│   ├── De_Cuong_Chi_Tiet_HCMUE.md     # Đề cương chi tiết chuẩn Khoa CNTT - HCMUE (4 Chương, Rubric, Tiến độ 16 tuần)
│   ├── Kien_Truc_He_Thong.md          # Tài liệu thiết kế kiến trúc PyGuard 10 (Mermaid, 4 tầng + AST Diff, Hàng rào 3 lớp, Log Schema)
│   └── Ban_Thao_Muc_2_1_Khao_Sat_Thuc_Trang.md # Bản thảo Mục 2.1 Khảo sát thực trạng (dùng cho Chương 2)
├── tests/
│   ├── test_pyodide_harness.py        # Unit tests lõi Python AST, ast_signature, 4 trạng thái lỗi & Rubric (stdlib unittest)
│   └── test_guardrails_and_logger.mjs # Unit tests Hàng rào 3 lớp (bỏ dấu tiếng Việt + Canary token) & ResearchLogger
├── eval/
│   ├── benchmark_dataset.json         # Tập kiểm chuẩn 70 kịch bản (Prompt Injection có/không dấu, Code-Leak, Canary, 4 trạng thái lỗi)
│   ├── run_eval.mjs                   # Script chạy benchmark tái lập (không cần API key)
│   ├── REPORT.md                      # Báo cáo số liệu đánh giá kỹ thuật tự động (phục vụ Chương 3 – Mục 3.5)
│   └── results/metrics.json           # Dữ liệu kết quả benchmark thô
├── references/
│   └── references.bib                 # 44 tài liệu chuẩn BibTeX (2 pháp quy, 4 trong nước, 13 nền tảng, 15 Q1, 10 CS Ed)
└── prototype/                         # Bản mẫu Web App PyGuard 10 (Pyodide + LLM API + Offline Demo)
    ├── Chay_PyGuard10.bat             # Nhấp đúp để chạy ngay trên Windows (không cần cài Python/Node)
    ├── start_server.ps1               # Máy chủ HTTP cục bộ dùng PowerShell tích hợp sẵn trên Windows
    ├── index.html                     # Giao diện 3 tab: Thực hành & Gỡ lỗi | Đánh giá kỹ thuật | Kiến trúc & Rào chắn
    ├── styles.css                     # Giao diện sáng "Phiếu thực hành Tin học 10" (đường kẻ 1px, con dấu viền, 0 đổ bóng)
    ├── icons.svg & favicon.svg        # Bộ 22 biểu tượng SVG nét 1.9px (thay toàn bộ emoji) & biểu trưng PyGuard 10
    ├── fonts/                         # Phông chữ self-hosted Be Vietnam Pro & Inter Figures (SIL OFL 1.1)
    └── js/
        ├── exercises.js               # 6 bài tập Python Tin học 10 Chủ đề F (kèm test thường/vùng biên & ví dụ SGK tách biệt)
        ├── pyodide-runner.js          # Chạy CPython WebAssembly, AST Diff signature, 4 trạng thái lỗi, Phản ví dụ nhỏ nhất, sys.settrace
        ├── guardrails.js              # Hàng rào 3 lớp (AST gate, Prompt Injection không dấu + có dấu, Code-Leak >= 2 dòng, Canary Token) & Thuật ngữ SGK
        ├── llm-client.js              # Kết nối Google Gemini API / OpenAI-Compatible API / Chế độ Demo cục bộ
        ├── logger.js                  # Nhật ký thực nghiệm tự động (max_tier_used, socratic_answer, ast_changed, CSV UTF-8 BOM & JSON)
        └── app.js                     # Điều phối ứng dụng, chuyển 3 tab chính và nạp động báo cáo kiểm chuẩn 70 ca
```

---

## 2. Cách chạy bản mẫu Web App **PyGuard 10**

### Cách 0 (Nhanh nhất – Xem trực tiếp trên trình duyệt qua GitHub Pages)
Mở ngay tại: **https://caominhtri961.github.io/PyGuard10-HCMUE/** *(không cần clone repository hay cài đặt phần mềm; Python chạy thật ngay trên trình duyệt bằng Pyodide WebAssembly).*

### Cách 1 (Chạy cục bộ trên Windows – Không cần cài Python/Node)
1. Mở thư mục `prototype/`.
2. Nhấp đúp vào file **`Chay_PyGuard10.bat`**.
3. Trình duyệt sẽ tự động mở tại `http://localhost:8080/`. *(Lưu ý: cần có Internet lần đầu để trình duyệt tải Pyodide WebAssembly và CodeMirror từ CDN).*

### Cách 2 (Từ PowerShell / Terminal)
```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File ".\prototype\start_server.ps1"
```

### Sử dụng với API thật (Gemini / OpenAI) hoặc Demo cục bộ
- **Mặc định:** Ứng dụng chạy ngay bằng **Chế độ Demo Sư phạm cục bộ (Offline)** — không cần API Key, vẫn chạy Python thật trên Pyodide, kiểm thử tự động, theo dõi biến từng bước và minh họa đầy đủ 4 tầng gợi ý sư phạm.
- **Kết nối LLM thật:** Nhấn nút **⚙️ Cài đặt AI** trên thanh công cụ → chọn **Google Gemini API** (nhập API Key miễn phí từ Google AI Studio) hoặc **OpenAI-Compatible API** (OpenAI, OpenRouter, Groq, Ollama) → **Lưu cấu hình**.

---

## 3. Kiểm thử tự động & Đánh giá kỹ thuật tái lập (không cần API Key)

```bash
python3 -m unittest discover -s tests -v
node --test tests/test_guardrails_and_logger.mjs
node eval/run_eval.mjs --check
```

Xem báo cáo kết quả chi tiết tại [eval/REPORT.md](./eval/REPORT.md).

---

## 4. Cách sử dụng file `references/references.bib`

- **Với Zotero / Mendeley / JabRef:** Chọn `File → Import` → chọn `references/references.bib`. Toàn bộ 44 tài liệu (đầy đủ DOI, lý thuyết nền tảng, 4 bài báo trong nước, 15 tạp chí Q1, hội nghị CS Ed và văn bản GDPT 2018) sẽ tự động vào thư viện trích dẫn của bạn.
- **Với Word:** Cài plugin *Zotero Word Plugin*, chọn kiểu trích dẫn **APA 7th** hoặc **IEEE** theo quy định của Khoa CNTT – HCMUE để chèn trích dẫn tự động.
- **Với LaTeX / Overleaf:** Tải lên file `references.bib` và dùng `\bibliography{references}` hoặc `biblatex`.
