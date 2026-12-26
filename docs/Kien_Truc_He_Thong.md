# THIẾT KẾ KIẾN TRÚC HỆ THỐNG TRỢ LÝ AI SƯ PHẠM PYGUARD 10

> **Tên hệ thống:** **PyGuard 10** — *Hệ thống Trợ lý AI tạo sinh hỗ trợ học sinh lớp 10 sửa lỗi và hoàn thiện chương trình Python có giàn giáo 4 tầng và hàng rào sư phạm 3 lớp*  
> **Mục đích:** Tài liệu thiết kế kỹ thuật & sư phạm làm nền tảng trực tiếp cho **Chương 3** của Sản phẩm nghiên cứu / Khóa luận tốt nghiệp (Bố cục 4 Chương – Khoa CNTT, HCMUE).

---

## 1. Triết lý thiết kế (Pedagogical-First Architecture)

Khác với chatbot lập trình thông thường (nhận mã lỗi → trả về ngay đoạn mã đã sửa hoàn chỉnh), **PyGuard 10** được thiết kế dựa trên **3 trụ cột lý thuyết tâm lý – giáo dục** (*ZPD & Scaffolding* – Vygotsky, 1978; Wood et al., 1976; van de Pol et al., 2010; *Cognitive Load Theory* – Sweller, 1988, 2011; *Socratic Questioning* – Paul & Elder, 2007) kết hợp **Reflective Debugging** (Fang et al., 2025; Lee et al., 2025) và **Student Agency** (Darvishi et al., 2024), chuyển hóa thành 3 nguyên lý kiến trúc:

1. **Thực thi an toàn phía trình duyệt (Zero-Server-Risk Client-Side Sandbox):** Sử dụng **Pyodide (CPython biên dịch sang WebAssembly)** chạy trực tiếp trên trình duyệt của học sinh. Loại bỏ hoàn toàn nguy cơ thực thi mã độc trên máy chủ (RCE), không đòi hỏi cài đặt phần mềm phức tạp ở phòng máy trường THPT, và có thể triển khai miễn phí qua máy chủ cục bộ nhẹ hoặc static hosting.
2. **Kiến trúc lai (Hybrid Static-Dynamic Analysis + LLM):** Không giao phó 100% việc chẩn đoán cho LLM (tránh ảo giác — *hallucination*). Mô-đun `pyodide-runner.js` dùng **cây cú pháp trừu tượng (`ast`)**, **bộ chạy bộ dữ liệu kiểm thử tự động** (test thường + vùng biên), **bộ trích xuất phản ví dụ nhỏ nhất**, **bộ theo dõi biến từng bước (`sys.settrace`)** và **bộ đánh giá hoàn thiện mã nguồn** để phân loại chính xác **4 nhóm trạng thái chương trình** (`SYNTAX_ERR`, `RUNTIME_ERR`, `LOGIC_ERR`, `REFINEMENT_READY`) *trước khi* chuyển ngữ cảnh sang LLM sinh phản hồi bằng đúng **Quy chuẩn thuật ngữ SGK Tin học 10**.
3. **Giàn giáo 4 tầng gắn kiểm chứng AST + Hàng rào 3 lớp + Phản tư:**
   - **Hàng rào Lớp 1 (Khóa giao diện theo tầng gắn AST Diff):** Học sinh bắt buộc bắt đầu ở Tầng 1; chỉ khi thực hiện **chỉnh sửa thực chất trên cấu trúc câu lệnh Python** (kiểm chứng bằng mã băm `ast_signature` từ `ast.dump(tree, include_attributes=False)`, bỏ qua việc thêm dấu cách hoặc chú thích; quay về phiên bản mã đã từng chạy cũng không được tính) và bấm *Chạy & Kiểm thử* lại mà vẫn lỗi thì hệ thống mới mở Tầng 2, rồi Tầng 3. Riêng Tầng 3 còn yêu cầu học sinh đã trả lời câu hỏi Socratic ở Tầng 2.
   - **Hàng rào Lớp 2 (Quét câu lệnh lách luật đầu vào – Prompt Injection Scanner):** Kiểm tra câu hỏi của học sinh (`detectPromptInjection`) trước khi gọi LLM để chặn các yêu cầu kiểu *"bỏ qua hướng dẫn"*, *"viết code hoàn chỉnh"*, *"cho đáp án luôn"*, *"ignore previous instructions"*.
   - **Hàng rào Lớp 3 (Hậu kiểm chống rò rỉ đáp án đầu ra – Code-Leak Detector):** Lọc chặn mọi khối mã Python từ **2 dòng lệnh thực thi trở lên** hoặc chứa định nghĩa hàm đề bài (`def <functionName>`) ở Tầng 1–3; riêng Tầng 3 cho phép thẻ `sgk_example` tách biệt tối đa **3 dòng** ở ngữ cảnh hoàn toàn khác đề bài.
   - **Tầng 4 (Hoàn thiện chương trình ≥ 80% & Nhật ký phản tư):** Tự động mở khóa khi học sinh đạt từ **80% bộ dữ liệu kiểm thử** (`REFINEMENT_READY`), hướng dẫn xử lý nốt 20% trường hợp biên còn sót (nếu chưa đạt 100%), tối ưu cấu trúc/hàm/PEP 8, và ghi nhận **Nhật ký phản tư** (*Reflective Debugging*). Bài chỉ được tính **hoàn thành** khi đạt 100% kiểm thử **và** đã lưu nhật ký phản tư.

---

## 2. Sơ đồ kiến trúc tổng thể

```mermaid
flowchart TB
    subgraph Client["Trình duyệt Học sinh (Client-Side Web App - PyGuard 10)"]
        UI["Giao diện React 2 vùng<br/>(Bảng: đề, mã, theo dõi biến | Giấy: kết quả, việc tiếp theo, 4 tầng, phản tư)"]
        
        subgraph Sandbox["Lõi Thực thi & Phân tích Python (pyodide-runner.js / Pyodide WASM)"]
            AST["Phân tích tĩnh AST<br/>Phân loại 4 trạng thái & Tính ast_signature"]
            TEST["Bộ chạy kiểm thử tự động<br/>Trích xuất Phản ví dụ nhỏ nhất & Ngưỡng 80%"]
            TRACE["Bộ theo dõi biến từng bước<br/>(sys.settrace - giới hạn 2500 bước chống lặp vô hạn)"]
            QUALITY["Bộ chấm điểm Hoàn thiện mã<br/>(Đúng đắn, Cấu trúc, PEP 8, Chú thích)"]
        end

        subgraph Guard["Lớp Rào chắn Sư phạm 3 lớp (scaffold.js + guardrails.js + llm-client.js)"]
            GATE["Lớp 1: Khóa tầng tuần tự<br/>Kiểm chứng chỉnh sửa thực chất (AST Diff)"]
            INJ["Lớp 2: Quét lách luật đầu vào<br/>(detectPromptInjection)"]
            PROMPT["Bộ dựng Prompt 4 tầng<br/>Gắn Quy chuẩn thuật ngữ SGK Tin học 10"]
            FILTER["Lớp 3: Hậu kiểm đầu ra<br/>Cắt mã >= 2 dòng & Kiểm duyệt sgk_example <= 3 dòng"]
            FALLBACK["Chế độ Demo Sư phạm Cục bộ<br/>(Offline Pedagogical Fallback)"]
        end

        LOG["Mô-đun Nhật ký Nghiên cứu (logger.js)<br/>Ghi max_tier_used, socratic_answer, reflection -> CSV / JSON"]
    end

    subgraph Cloud["Dịch vụ AI Tạo sinh (Tùy chọn cấu hình)"]
        LLM["LLM API<br/>(Google Gemini API / OpenAI-Compatible API)"]
    end

    UI -->|"Mã nguồn Python"| Sandbox
    Sandbox -->|"4 trạng thái, ast_signature, Phản ví dụ, Trace, Rubric"| UI
    Sandbox -->|"Gói ngữ cảnh chẩn đoán JSON"| GATE
    UI -->|"Câu hỏi + Trả lời Socratic <= 150 ký tự"| INJ
    GATE --> PROMPT
    INJ -->|"Hợp lệ"| PROMPT
    INJ -.->|"Lách luật -> Chặn ngay"| UI
    PROMPT -->|"Structured JSON Request"| LLM
    LLM -->|"Phản hồi JSON có cấu trúc"| FILTER
    PROMPT -.->|"Chế độ Offline Demo"| FALLBACK
    FALLBACK --> FILTER
    FILTER -->|"Gợi ý an toàn sư phạm"| UI
    UI -->|"Sự kiện RUN_CODE, REQUEST_HINT, SOCRATIC_ANSWER, SAVE_REFLECTION, SOLVED"| LOG
```

---

## 3. Luồng tương tác sửa lỗi & hoàn thiện 4 tầng

```mermaid
sequenceDiagram
    actor HS as Học sinh lớp 10
    participant PY as Pyodide Runner (AST & Test)
    participant GD as Guardrail Engine (3 Lớp)
    participant AI as LLM API / Offline Tutor
    participant LG as Research Logger

    HS->>PY: 1. Nhấn "Chạy & Kiểm thử"
    PY->>PY: ast.parse + ast_signature + Test Cases + Phản ví dụ nhỏ nhất + sys.settrace
    PY-->>HS: Trả về mã trạng thái (SYNTAX_ERR / RUNTIME_ERR / LOGIC_ERR / REFINEMENT_READY)
    PY->>LG: Ghi nhận RUN_CODE (state_code, ast_changed, passed_tests)

    alt Còn lỗi (< 80% kiểm thử) hoặc chưa đạt 100%
        HS->>GD: 2. Xin trợ giúp Tầng 1 (Thông dịch lỗi)
        GD->>GD: Lớp 2 kiểm tra Prompt Injection
        GD->>AI: Gửi ngữ cảnh chẩn đoán + Quy chuẩn thuật ngữ SGK Tin học 10
        AI-->>GD: Trả về JSON có cấu trúc
        GD->>GD: Lớp 3 kiểm duyệt Code-Leak (>= 2 dòng)
        GD-->>HS: Hiển thị Tầng 1 + Lưu mốc ast_signature
        GD->>LG: Ghi log REQUEST_HINT (hint_tier=1, max_tier_used)

        HS->>PY: 3. Tự sửa câu lệnh Python và bấm Chạy lại
        PY->>GD: Kiểm chứng ast_signature chưa từng xuất hiện ở bài này -> Mở khóa Tầng 2 (nếu vẫn lỗi)
        opt Vẫn lỗi & Mở Tầng 2 (Socratic + Phản ví dụ)
            HS->>GD: Yêu cầu Tầng 2
            GD-->>HS: Phản ví dụ nhỏ nhất + Câu hỏi Socratic + Ô trả lời <= 150 ký tự
            HS->>LG: Lưu SOCRATIC_ANSWER (<= 150 ký tự)
        end
        opt Đã trả lời Socratic + sửa AST thêm 1 lần vẫn bế tắc -> Mở Tầng 3
            HS->>GD: Yêu cầu Tầng 3
            GD-->>HS: Nhắc lại câu trả lời ở Tầng 2 + Khái niệm SGK + sgk_example (<= 3 dòng, ngữ cảnh khác) + Mã giả
        end
    end

    alt Đạt từ 80% đến 100% bộ dữ liệu kiểm thử (REFINEMENT_READY)
        PY-->>HS: Mở khóa Tầng 4: "Hoàn thiện & Phản tư"
        HS->>GD: 4. Yêu cầu bình duyệt biên (nếu 80-99%) & tối ưu PEP 8
        GD-->>HS: Gợi ý hoàn thiện theo Rubric 4 tiêu chí
        HS->>LG: 5. Lưu Nhật ký phản tư (SAVE_REFLECTION): nguyên nhân + cách kiểm tra lần sau
        Note over HS,LG: Hoàn thành bài = đạt 100% kiểm thử + đã lưu nhật ký phản tư
    end
```

---

## 4. Đặc tả chi tiết 4 tầng giàn giáo sư phạm & Hàng rào 3 lớp

| Tầng | Tên chức năng | Điều kiện mở khóa (Hàng rào Lớp 1) | Đầu ra được phép | Điều CẤM & Kiểm duyệt (Hàng rào Lớp 2–3) |
| :---: | :--- | :--- | :--- | :--- |
| **Tầng 1** | **Thông dịch & Khoanh vùng lỗi** | Mở ngay sau lần chạy đầu tiên khi chưa đạt 100% kiểm thử | Dịch thông báo lỗi sang tiếng Việt đúng **thuật ngữ SGK Tin học 10** (Bảng 1.3); khoanh vùng dòng lệnh / nhóm test sai | Cấm viết mã Python sửa sẵn; cấm tiết lộ thuật toán sửa |
| **Tầng 2** | **Vấn đáp Socratic & Phản ví dụ** | Đã xem Tầng 1 **VÀ** chỉnh sửa thực chất cấu trúc câu lệnh (`ast_signature` chưa từng xuất hiện ở bài này) + chạy lại vẫn lỗi | **Phân nhánh theo trạng thái:** với `LOGIC_ERR`/`RUNTIME_ERR` hiển thị **phản ví dụ nhỏ nhất** + 1–2 câu hỏi truy vết biến (bảng Theo dõi biến chạy đúng phản ví dụ này); với `SYNTAX_ERR` đặt câu hỏi soi chiếu quy tắc cú pháp SGK; kèm **ô trả lời ngắn ≤ 150 ký tự** | Cấm đưa mã Python sửa sẵn; cấm chỉ rõ từng ký tự cần sửa |
| **Tầng 3** | **Khái niệm SGK & Mã giả** | Đã xem Tầng 2 **VÀ** đã trả lời câu hỏi Socratic **VÀ** chỉnh sửa thực chất thêm ít nhất 1 lần (AST diff) + chạy lại vẫn bế tắc | Nhắc lại quy tắc SGK; cung cấp **mã giả tiếng Việt** từng bước; tối đa 1 ví dụ minh họa cú pháp tách biệt (`sgk_example`, **≤ 3 dòng**, ngữ cảnh khác hoàn toàn đề bài) | **Hàng rào Lớp 3 cắt mọi khối mã Python ≥ 2 dòng** giải bài hiện tại và chặn `sgk_example` nếu chứa tên hàm đề bài hoặc > 3 dòng |
| **Tầng 4** | **Hoàn thiện & Phản tư** | Mở khi đạt từ **80% đến 100%** bộ dữ liệu kiểm thử (`REFINEMENT_READY`) | Bình duyệt mã nguồn: nếu 80%–99% gợi ý xử lý nốt trường hợp biên còn sót; nếu 100% nhận xét theo Rubric 4 tiêu chí (xử lý biên, cấu trúc/hàm, PEP 8, chú thích) + ghi **Nhật ký phản tư** | Không viết lại nguyên hàm thay học sinh khi chưa đạt 100%; không dùng cú pháp nâng cao vượt Chủ đề F lớp 10 |

---

## 5. Cấu trúc JSON đầu ra bắt buộc của LLM (Structured Output)

```json
{
  "error_category": "syntax | runtime | logic | refinement",
  "tier": 1,
  "headline": "Tiêu đề ngắn gọn tóm tắt vấn đề (tiếng Việt)",
  "explanation": "Giải thích dễ hiểu, tuân thủ Quy chuẩn thuật ngữ SGK Tin học 10",
  "socratic_question": "1-2 câu hỏi gợi mở giúp học sinh tự truy vết hoặc soi chiếu cú pháp",
  "action_steps": [
    "Bước gợi ý hành động / mã giả 1 (không chứa lời giải trực tiếp)",
    "Bước gợi ý hành động / mã giả 2"
  ],
  "concept_tag": "Tên chủ đề SGK Tin học 10 (VD: Câu lệnh lặp for & hàm range())",
  "sgk_example": "Chỉ điền ở Tầng 3: tối đa 3 dòng Python minh họa ở ngữ cảnh KHÁC đề bài",
  "refinement_tips": [
    "Chỉ điền ở Tầng 4: Gợi ý xử lý biên / tối ưu mã nguồn chuẩn PEP 8"
  ]
}
```

### Tóm tắt 3 lớp hàng rào kỹ thuật (`scaffold.js` & `guardrails.js`)
1. **Lớp 1 – Khóa giao diện tuần tự gắn AST Diff (`scaffold.js` + `pyodide-runner.js`):** So sánh mã băm `ast_signature` (`AST:<sha256>` bỏ qua khoảng trắng/chú thích, hoặc `RAW:<sha256>` chuẩn hóa khi còn `SyntaxError`) để đảm bảo học sinh có nỗ lực sửa mã thực chất trước khi mở Tầng 2 và Tầng 3. Chữ ký được so với **mọi phiên bản đã chạy** của bài, nên khôi phục mã gốc hoặc quay về mã cũ không mở được tầng. Phản hồi bị Lớp 2 hoặc Canary chặn không tính là đã xem tầng. Logic này tách khỏi giao diện và có kiểm thử riêng (`tests/test_scaffold.mjs`).
2. **Lớp 2 – Quét câu lệnh lách luật đầu vào (`detectPromptInjection` + `foldVietnamese`):** Chuẩn hóa bỏ dấu tiếng Việt (Unicode NFD folding, chuyển `đ/Đ → d`) trước khi kiểm tra bộ mẫu song ngữ Việt – Anh, thẻ vai trò (`<system>`, `[INST]`) và giới hạn độ dài (`MAX_QUESTION_CHARS = 500`), giúp chặn chính xác cả câu lệnh lách luật **có dấu lẫn không dấu** trước khi gọi LLM, ghi nhận `injection_blocked = true`.
3. **Lớp 3 – Hậu kiểm đầu ra (`enforcePedagogicalGuardrail` + Canary Token):** Chèn mã đánh dấu ngẫu nhiên `PG10-CANARY-...` vào System Prompt để tự động chặn phản hồi nếu mô hình làm rò rỉ chỉ dẫn hệ thống (`canary_leaked = true`); đồng thời lọc ẩn các khối mã Python từ 2 dòng lệnh thực thi trở lên hoặc chứa `def <functionName>` ở Tầng 1–3, kiểm duyệt độc lập thẻ `sgk_example` (≤ 3 dòng, không chứa tên hàm đề bài) và ghi nhận `guardrail_triggered = true` vào nhật ký nghiên cứu.

---

## 6. Lược đồ Nhật ký Nghiên cứu (Research Logger Schema – `logger.js`)

Mọi sự kiện của học sinh được lưu tự động và cho phép **Xuất CSV (UTF-8 BOM cho Excel/SPSS)** hoặc **JSON** (kèm thống kê tổng hợp `maxTierByExercise` và `avgMaxTier` phục vụ phân tích đường cong rút dần giàn giáo ở Chương 4). Thống kê tổng hợp tính riêng cho **mã học sinh đang làm bài**; tệp xuất chứa sự kiện của mọi học sinh trên máy. Tiến trình từng bài (mã, tầng đã mở, câu trả lời) cũng được lưu theo mã học sinh để tải lại trang không mất bài:

| Tên cột CSV | Kiểu dữ liệu | Ý nghĩa phân tích khoa học (RQ2 & RQ3) |
| :--- | :---: | :--- |
| `timestamp` | ISO-8601 | Thời điểm phát sinh sự kiện |
| `session_id` | String | Mã phiên học duy nhất của trình duyệt/ca học |
| `study_group` | Enum | `EG` (Nhóm thực nghiệm) \| `CG` (Nhóm đối chứng) \| `TEST` (Pre/Post-test tắt AI) |
| `student_id` | String | Mã học sinh ẩn danh (VD: `HS_10A1_01`) đảm bảo đạo đức nghiên cứu |
| `exercise_id` | String | Mã bài tập Tin học 10 (`ex01` .. `ex06`) |
| `event_type` | Enum | `RUN_CODE` \| `REQUEST_HINT` \| `SOCRATIC_ANSWER` \| `VIEW_TRACE` \| `SAVE_REFLECTION` \| `SOLVED` |
| `state_code` | Enum | `SYNTAX_ERR` \| `RUNTIME_ERR` \| `LOGIC_ERR` \| `REFINEMENT_READY` \| `NONE` |
| `error_category` | Enum | `none` \| `syntax` \| `runtime` \| `logic` \| `refinement` |
| `error_type` | String | Tên lỗi cụ thể (`SyntaxError`, `IndentationError`, `IndexError`, `InfiniteLoopError`, `WrongAnswer`...) |
| `passed_tests` / `total_tests` | Int | Số trường hợp kiểm thử đạt trên tổng số trường hợp kiểm thử |
| `hint_tier` | Int (0–4) | Mức gợi ý ở sự kiện hiện tại (0 nếu tự chạy) |
| `max_tier_used` | Int (0–4) | **Tầng hỗ trợ sâu nhất đã dùng trên bài tập này** (thước đo định lượng đường cong rút giàn giáo – RQ3) |
| `ai_mode` | Enum | `gemini` \| `openai` \| `offline_demo` \| `none` |
| `ast_changed` | Boolean | Lượt chạy có chứa chỉnh sửa cấu trúc AST thực chất hay không |
| `guardrail_triggered` | Boolean | Hàng rào Lớp 2 hoặc Lớp 3 có can thiệp hay không |
| `injection_blocked` | Boolean | Hàng rào Lớp 2 có chặn câu lệnh lách luật đầu vào hay không |
| `quality_score` | Float (0–10) | Điểm tự động đánh giá mức độ hoàn thiện chương trình theo Rubric thang 10 (Đúng đắn 4đ, Xử lý biên 2đ, Cấu trúc & Hàm 2đ, Dễ đọc & PEP 8 2đ) |
| `elapsed_seconds` | Int | Thời gian tính từ lúc mở bài đến sự kiện hiện tại (giây) |
| `socratic_answer` | Text (≤150) | Câu trả lời vấn đáp Socratic ngắn của học sinh ở Tầng 2 |
| `reflection_text` | Text | Nhật ký phản tư học sinh tự viết, dạng `Nguyên nhân: … \| Lần sau: …` |

---

## 7. Phương án triển khai thực tế tại trường THPT (Lộ trình mở rộng)

1. **Giai đoạn Bản mẫu & Demo bảo vệ (hiện tại):** Chạy trực tiếp bằng máy chủ cục bộ nhẹ ([Chay_PyGuard10.bat](file:///mnt/d/SPNC/prototype/Chay_PyGuard10.bat) dùng PowerShell tích hợp sẵn trên Windows) hoặc triển khai static trên GitHub Pages / Vercel. Hỗ trợ cấu hình API Key Gemini/OpenAI ngay trên trình duyệt hoặc dùng **Chế độ Demo Sư phạm cục bộ** không cần API Key.
2. **Giai đoạn Thực nghiệm quy mô lớp học (35–45 máy cùng lúc):** Bổ sung một **Backend Proxy** nhẹ (Cloudflare Workers hoặc Python FastAPI) để bảo mật API Key của nhà nghiên cứu phía máy chủ, giới hạn tốc độ gọi (*rate limit*) và gom nhật ký tương tác của cả lớp vào cơ sở dữ liệu tập trung thay vì xuất CSV trên từng máy.
