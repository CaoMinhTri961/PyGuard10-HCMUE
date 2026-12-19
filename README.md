# Sản phẩm Nghiên cứu Tốt nghiệp (HCMUE – Sư phạm Tin học)

> **Đề tài:** *Nghiên cứu việc sử dụng AI tạo sinh trong hỗ trợ học sinh lớp 10 sửa lỗi và hoàn thiện chương trình Python*  
> **Hướng triển khai:** Xây dựng Hệ thống Trợ lý AI **PyGuard 10** (Giàn giáo 4 tầng gắn kiểm chứng AST + Hàng rào 3 lớp + Phản tư) theo bố cục **4 Chương** chuẩn Khoa CNTT – HCMUE và Chương trình GDPT 2018 (Tin học lớp 10 – Chủ đề F).

---

## 1. Cấu trúc thư mục dự án

```text
SPNC/
├── README.md                          # Tài liệu hướng dẫn tổng quan này
├── chuong_1_co_so_ly_luan.docx        # Bản thảo Chương 1 (Tổng quan & Cơ sở lý luận – đã đồng bộ với PyGuard 10 & bố cục 4 Chương)
├── docs/
│   ├── De_Cuong_Chi_Tiet_HCMUE.md     # Đề cương chi tiết chuẩn Khoa CNTT - HCMUE (4 Chương, Rubric, Tiến độ 16 tuần)
│   └── Kien_Truc_He_Thong.md          # Tài liệu thiết kế kiến trúc PyGuard 10 (Mermaid, 4 tầng + AST Diff, Hàng rào 3 lớp, Log Schema)
├── references/
│   └── references.bib                 # 38 tài liệu chuẩn BibTeX (CT GDPT 2018, CV 5512, 11 lý thuyết nền tảng, 15 bài Q1, 10 hội nghị/CS Ed)
└── prototype/                         # Bản mẫu Web App PyGuard 10 (Pyodide + LLM API + Offline Demo)
    ├── Chay_PyGuard10.bat             # Nhấp đúp để chạy ngay trên Windows (không cần cài Python/Node)
    ├── start_server.ps1               # Máy chủ HTTP cục bộ dùng PowerShell tích hợp sẵn trên Windows
    ├── index.html                     # Giao diện 3 vùng: Đề bài/Test | Code Editor/Trace/Rubric | Trợ lý AI 4 tầng/Socratic/Phản tư
    ├── styles.css                     # Giao diện sáng phong cách EdTech học thuật
    └── js/
        ├── exercises.js               # 6 bài tập Python Tin học 10 Chủ đề F (kèm test thường/vùng biên & ví dụ SGK tách biệt)
        ├── pyodide-runner.js          # Chạy CPython WebAssembly, AST Diff signature, 4 trạng thái lỗi, Phản ví dụ nhỏ nhất, sys.settrace
        ├── guardrails.js              # Hàng rào 3 lớp (AST gate, Prompt Injection Scanner, Code-Leak Filter >= 2 dòng) & Thuật ngữ SGK
        ├── llm-client.js              # Kết nối Google Gemini API / OpenAI-Compatible API / Chế độ Demo cục bộ
        ├── logger.js                  # Nhật ký thực nghiệm tự động (max_tier_used, socratic_answer, ast_changed, CSV UTF-8 BOM & JSON)
        └── app.js                     # Điều phối ứng dụng
```

---

## 2. Cách chạy bản mẫu Web App **PyGuard 10**

### Cách 1 (Nhanh nhất trên Windows – Không cần cài Python/Node)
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

## 3. Cách sử dụng file `references/references.bib`

- **Với Zotero / Mendeley / JabRef:** Chọn `File → Import` → chọn `references/references.bib`. Toàn bộ 38 tài liệu (đầy đủ DOI, lý thuyết nền tảng, 15 tạp chí Q1, hội nghị CS Ed và văn bản GDPT 2018) sẽ tự động vào thư viện trích dẫn của bạn.
- **Với Word:** Cài plugin *Zotero Word Plugin*, chọn kiểu trích dẫn **APA 7th** hoặc **IEEE** theo quy định của Khoa CNTT – HCMUE để chèn trích dẫn tự động.
- **Với LaTeX / Overleaf:** Tải lên file `references.bib` và dùng `\bibliography{references}` hoặc `biblatex`.
