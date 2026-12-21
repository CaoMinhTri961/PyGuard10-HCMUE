# ĐỀ CƯƠNG CHI TIẾT SẢN PHẨM NGHIÊN CỨU / KHÓA LUẬN TỐT NGHIỆP

<div align="center">

**BỘ GIÁO DỤC VÀ ĐÀO TẠO**  
**TRƯỜNG ĐẠI HỌC SƯ PHẠM THÀNH PHỐ HỒ CHÍ MINH**  
**KHOA CÔNG NGHỆ THÔNG TIN**  

---

### ĐỀ CƯƠNG NGHIÊN CỨU TỐT NGHIỆP

# NGHIÊN CỨU VIỆC SỬ DỤNG AI TẠO SINH TRONG HỖ TRỢ HỌC SINH LỚP 10 SỬA LỖI VÀ HOÀN THIỆN CHƯƠNG TRÌNH PYTHON

**Chuyên ngành:** Sư phạm Tin học  
**Hình thức:** Sản phẩm nghiên cứu / Khóa luận tốt nghiệp *(Hướng xây dựng hệ thống trợ lý AI có rào chắn sư phạm kết hợp thực nghiệm sư phạm)*  

| Thông tin | Chi tiết *(Sinh viên điền bổ sung)* |
| :--- | :--- |
| **Sinh viên thực hiện** | `[Họ và tên sinh viên]` |
| **Mã số sinh viên** | `[MSSV]` |
| **Lớp / Khóa** | `[Lớp - Khóa]` |
| **Giảng viên hướng dẫn** | `[Học hàm, học vị, Họ và tên GVHD]` |
| **Thời gian dự kiến** | `16 tuần (Học kỳ ... năm học 202... – 202...)` |

*Thành phố Hồ Chí Minh, năm 2026*

</div>

---

## PHẦN 1. MỞ ĐẦU

### 1.1. Lý do chọn đề tài

Trong Chương trình Giáo dục phổ thông (GDPT) 2018 môn Tin học (Bộ Giáo dục và Đào tạo, 2018), **Chủ đề F: Giải quyết vấn đề với sự trợ giúp của máy tính** ở lớp 10 quy định học sinh học *một ngôn ngữ lập trình bậc cao* theo nguyên tắc mở; triển khai quy định này, cả ba bộ sách giáo khoa Tin học 10 hiện hành (*Kết nối tri thức với cuộc sống*, *Cánh diều*, *Chân trời sáng tạo*) đều lựa chọn **Python** làm ngôn ngữ lập trình trọng tâm. Yêu cầu cần đạt của chủ đề hướng tới phát triển trụ cột năng lực **NLc** (*Giải quyết vấn đề với sự hỗ trợ của công nghệ thông tin và truyền thông*), đồng thời gắn kết với **NLd** (*Ứng dụng công nghệ thông tin và truyền thông trong học và tự học*) và **NLb** (*Ứng xử phù hợp trong môi trường số*): không chỉ dừng ở viết mã theo mẫu, học sinh phải **đọc hiểu chương trình**, **kiểm thử và gỡ lỗi chương trình** (nhận diện lỗi cú pháp, lỗi thực thi/ngoại lệ, lỗi thuật toán/logic; vận dụng đọc traceback, kiểm thử bộ dữ liệu thường/vùng biên/ngẫu nhiên, in giá trị trung gian, theo dõi biến từng bước) để sửa lỗi và hoàn thiện chương trình (tương ứng Bài 30 SGK *Kết nối tri thức với cuộc sống* và Bài 16 SGK *Cánh diều*).

Tuy nhiên, thực tiễn dạy học Tin học lớp 10 cho thấy học sinh mới bắt đầu học lập trình (*novice programmers*) gặp nhiều rào cản lớn:
1. **Thông báo lỗi (traceback) của Python viết bằng tiếng Anh kỹ thuật khô khan**, khiến học sinh lúng túng khi xác định nguyên nhân gốc rễ, đặc biệt với lỗi logic và lỗi vùng biên.
2. **Sĩ số lớp học đông (35–45 học sinh/lớp)** trong thời lượng tiết thực hành có hạn khiến giáo viên khó hỗ trợ cá nhân hóa kịp thời cho từng học sinh khi chương trình gặp lỗi.
3. **Sự phổ biến của AI tạo sinh (Generative AI / LLMs)** như ChatGPT, Gemini mở ra cơ hội hỗ trợ lập trình tức thì 24/7. Song, nhiều nghiên cứu quốc tế uy tín (Darvishi et al., 2024; Groothuijsen et al., 2024; Yang et al., 2024) cảnh báo rằng nếu học sinh sử dụng chatbot AI một cách tự do không có định hướng sư phạm, các em dễ rơi vào hiện tượng **phó mặc nhận thức (*cognitive offloading*)** — sao chép trực tiếp đoạn mã đã sửa mà không hiểu nguyên nhân lỗi, dẫn đến suy giảm tính tự chủ (*student agency*) và kỹ năng tự gỡ lỗi khi làm bài kiểm tra độc lập.

Các nghiên cứu gần đây trên các tạp chí Q1 hàng đầu về Công nghệ Giáo dục (Fang et al., 2025; Chen et al., 2025; Yang et al., 2024; Palahan, 2025) và hội nghị Khoa học Máy tính (Liffiton et al., 2023; Kazemitabaar et al., 2024) chỉ ra rằng giải pháp hiệu quả là **tích hợp cơ chế giàn giáo sư phạm (*pedagogical scaffolding*), rào chắn ngăn lộ đáp án (*guardrails*) và chiến lược phản tư (*reflective debugging*)** vào hệ thống trợ lý AI. Tại Việt Nam, vẫn còn rất ít nghiên cứu thiết kế và thực nghiệm một hệ thống trợ lý AI tạo sinh tiếng Việt chuyên biệt, bám sát chuẩn chương trình **Tin học 10 GDPT 2018**, đồng thời hỗ trợ cả hai năng lực: **sửa lỗi** và **hoàn thiện chương trình Python**.

Xuất phát từ nhu cầu thực tiễn dạy học Tin học phổ thông và xu hướng nghiên cứu quốc tế nêu trên, đề tài **"Nghiên cứu việc sử dụng AI tạo sinh trong hỗ trợ học sinh lớp 10 sửa lỗi và hoàn thiện chương trình Python"** được lựa chọn thực hiện.

---

### 1.2. Mục tiêu nghiên cứu

#### Mục tiêu tổng quát
Nghiên cứu cơ sở lý luận về ứng dụng AI tạo sinh theo định hướng sư phạm trong dạy học lập trình; từ đó **thiết kế, xây dựng hệ thống trợ lý AI trên nền Web có rào chắn sư phạm (PyGuard 10)** và **đánh giá thực nghiệm** hiệu quả của hệ thống trong việc hỗ trợ học sinh lớp 10 sửa lỗi và hoàn thiện chương trình Python.

#### Mục tiêu cụ thể
1. Hệ thống hóa cơ sở lý luận về phân loại lỗi Python ở học sinh lớp 10, phương pháp kiểm thử – gỡ lỗi theo GDPT 2018, và các nguyên tắc thiết kế trợ lý AI sư phạm (*scaffolding*, *guardrails*, *reflective debugging*).
2. Phân tích yêu cầu và thiết kế **khung phản hồi sư phạm đa tầng (4 tầng)** kết hợp cơ chế ngăn lộ mã nguồn đáp án và hoạt động phản tư sau sửa lỗi.
3. Xây dựng bản mẫu hệ thống Web **PyGuard 10** tích hợp môi trường chạy Python phía trình duyệt (**Pyodide**), bộ kiểm thử tự động, bảng theo dõi biến từng bước, trợ lý AI 4 tầng (kết nối LLM API) và mô-đun ghi nhận nhật ký tương tác phục vụ nghiên cứu.
4. Tổ chức thực nghiệm sư phạm (hoặc thử nghiệm đánh giá) trên học sinh lớp 10 để kiểm chứng tác động của hệ thống đến: (i) kỹ năng sửa lỗi, (ii) chất lượng hoàn thiện chương trình Python, (iii) niềm tin năng lực lập trình (*programming self-efficacy*), và (iv) tính tự chủ trong học tập.

---

### 1.3. Câu hỏi nghiên cứu và Giả thuyết nghiên cứu

#### Câu hỏi nghiên cứu (Research Questions)
- **RQ1:** Cơ chế tương tác, phân tầng gợi ý và rào chắn sư phạm trên hệ thống AI tạo sinh cần được thiết kế như thế nào để hỗ trợ học sinh lớp 10 sửa 3 nhóm lỗi (cú pháp, thực thi, logic) và hoàn thiện chương trình Python một cách phù hợp với Chương trình GDPT 2018?
- **RQ2:** Việc sử dụng hệ thống trợ lý AI có rào chắn sư phạm (PyGuard 10) có cải thiện đáng kể kỹ năng tự sửa lỗi và chất lượng hoàn thiện chương trình Python của học sinh lớp 10 so với cách học/sửa lỗi truyền thống (hoặc dùng chatbot AI tự do) hay không?
- **RQ3:** Hệ thống ảnh hưởng như thế nào đến niềm tin năng lực lập trình (*self-efficacy*), thái độ học tập và hành vi tương tác tìm kiếm trợ giúp — đặc biệt là **hiệu ứng rút dần giàn giáo (*scaffolding fading*)** đo qua sự giảm dần chỉ số tầng hỗ trợ tối đa (`max_tier_used`) qua chuỗi bài tập?

#### Giả thuyết khoa học
Nếu thiết kế và đưa vào sử dụng hệ thống trợ lý AI tạo sinh trên nền Web **PyGuard 10** tích hợp **hàng rào kỹ thuật 3 lớp** (khóa tầng gắn kiểm chứng chỉnh sửa AST, quét câu lệnh lách luật đầu vào, hậu kiểm cắt mã đáp án ≥ 2 dòng), **giàn giáo nhận thức 4 tầng** (Thông dịch lỗi theo thuật ngữ SGK → Vấn đáp Socratic kèm phản ví dụ nhỏ nhất & ô trả lời ≤ 150 ký tự → Khái niệm SGK, ví dụ tách biệt ≤ 3 dòng & mã giả → Hoàn thiện chương trình từ ngưỡng ≥ 80% test & Nhật ký phản tư) và **công cụ kiểm thử – theo dõi biến trực quan** bám sát Chủ đề F (Tin học 10), thì học sinh lớp 10 sẽ nâng cao rõ rệt năng lực tự sửa lỗi, chất lượng hoàn thiện chương trình Python, niềm tin năng lực lập trình và giảm dần sự phụ thuộc vào các tầng gợi ý sâu của AI qua thời gian.

---

### 1.4. Đối tượng và Phạm vi nghiên cứu

- **Đối tượng nghiên cứu:** Quá trình sử dụng AI tạo sinh (LLMs) tích hợp rào chắn sư phạm và chiến lược phản tư để hỗ trợ học sinh sửa lỗi và hoàn thiện chương trình Python.
- **Khách thể nghiên cứu:** Học sinh lớp 10 trường THPT (dự kiến thực nghiệm 1–2 lớp, khoảng 60–80 học sinh tại trường THPT thực tập sư phạm / trường liên kết tại TP. Hồ Chí Minh) và giáo viên Tin học THPT (tham gia đánh giá chuyên gia).
- **Phạm vi nội dung (Bám sát Chương trình GDPT 2018 – Tin học 10, Chủ đề F):**
  - Các mạch kiến thức Python cơ bản: *Biến, kiểu dữ liệu, biểu thức, vào/ra (`input`/`print`); Cấu trúc rẽ nhánh (`if/elif/else`); Cấu trúc lặp (`for`, `while`); Kiểu dữ liệu danh sách (`list`), xâu ký tự (`str`); Thiết kế chương trình con/hàm (`def`); Kiểm thử và gỡ lỗi chương trình*.
  - Ba nhóm lỗi trọng tâm: **Lỗi cú pháp** (*Syntax/IndentationError*), **Lỗi ngoại lệ/thực thi** (*Runtime Error*), và **Lỗi ngữ nghĩa/logic** (*Logic Error*).
  - Bốn tiêu chí **hoàn thiện chương trình**: (1) vượt qua bộ test thường & vùng biên, (2) xử lý đầu vào/điều kiện biên hợp lệ, (3) tổ chức cấu trúc hàm/luồng rõ ràng, (4) đặt tên biến, trình bày và chú thích theo chuẩn đọc hiểu (PEP 8 mức phổ thông).
- **Phạm vi công nghệ:** Ứng dụng Web chạy Python phía máy khách bằng **Pyodide (WebAssembly)** kết hợp gọi **LLM API** (Google Gemini API / OpenAI-compatible API) với cấu trúc JSON đầu ra chuẩn hóa và cơ chế kiểm duyệt hậu kiểm.

---

### 1.5. Phương pháp nghiên cứu

Đề tài áp dụng phương pháp nghiên cứu hỗn hợp (**Mixed-Methods Research**) kết hợp 4 nhóm phương pháp:

1. **Phương pháp nghiên cứu lý luận:** Phân tích, tổng hợp các công trình công bố trên các tạp chí quốc tế Q1 (*Computers & Education*, *CAEAI*, *Educational Technology & Society*, *IEEE TLT*, *EAIT*, *JCAL*, *JECR*, *ILE*, *BJET*) và hội nghị hàng đầu (CHI, SIGCSE, EDM, Koli Calling), cùng văn bản Chương trình GDPT 2018 môn Tin học.
2. **Phương pháp thiết kế và phát triển sản phẩm (Design-Based Research / Prototyping):** Phân tích yêu cầu sư phạm – kỹ thuật, thiết kế kiến trúc, xây dựng bản mẫu **PyGuard 10**, thử nghiệm nội bộ (*pilot testing*) và xin ý kiến thẩm định của chuyên gia (GVHD và giáo viên Tin học THPT).
3. **Phương pháp thực nghiệm sư phạm (Quasi-Experimental Design):** Thiết kế bán thực nghiệm có kiểm tra trước và sau tác động (*Pre-test – Post-test Control Group Design*) trên hai nhóm học sinh lớp 10 tương đương trình độ đầu vào:
   - *Nhóm thực nghiệm (EG):* Thực hành sửa lỗi và hoàn thiện bài tập Python trên hệ thống **PyGuard 10** (AI 4 tầng có rào chắn + phản tư).
   - *Nhóm đối chứng (CG):* Thực hành cùng bộ bài tập trên môi trường Python thông thường (hoặc có hướng dẫn truyền thống/không có rào chắn phân tầng).
4. **Phương pháp thu thập và phân tích dữ liệu:**
   - *Định lượng:* Thống kê mô tả, kiểm định giả thuyết (Independent/Paired-samples *t*-test hoặc Mann-Whitney U / Wilcoxon nếu không chuẩn) bằng Python (`scipy`/`pandas`) hoặc SPSS trên điểm Pre-test/Post-test, điểm Rubric hoàn thiện chương trình, và thang đo Likert 5 mức (đo độ tin cậy Cronbach's Alpha).
   - *Định tính:* Phân tích nhật ký tương tác (*Interaction Logs* xuất tự động từ hệ thống PyGuard 10), nội dung phản tư của học sinh và phỏng vấn bán cấu trúc 5–6 học sinh cùng giáo viên bộ môn.

---

### 1.6. Đóng góp mới và Ý nghĩa của đề tài

- **Ý nghĩa khoa học:** Đề xuất và kiểm chứng thực nghiệm một **khung phản hồi sư phạm 4 tầng tích hợp rào chắn chống lộ lời giải và chiến lược phản tư** bằng tiếng Việt dành riêng cho đối tượng học sinh lớp 10 học Python, góp phần làm rõ cơ chế hạn chế lệ thuộc AI trong dạy học Tin học phổ thông.
- **Ý nghĩa thực tiễn:**
  - Cung cấp công cụ Web **PyGuard 10** miễn phí, chạy trực tiếp trên trình duyệt (không cần cài đặt phức tạp tại phòng máy trường THPT), giúp học sinh tự học, tự kiểm thử và sửa lỗi Python hiệu quả.
  - Cung cấp bộ bài tập chuẩn hóa gắn với Chủ đề F – Tin học 10 kèm bộ dữ liệu kiểm thử (thường – vùng biên – ngẫu nhiên) và dữ liệu nhật ký giúp giáo viên nắm bắt các lỗi phổ biến của lớp.

---

### 1.7. Dự kiến sản phẩm của đề tài

1. **Báo cáo sản phẩm nghiên cứu / Khóa luận tốt nghiệp** (đúng quy chuẩn trình bày của Khoa CNTT – HCMUE).
2. **Phần mềm Web mẫu `PyGuard 10`** (mã nguồn mở trên GitHub + tài liệu hướng dẫn triển khai và sử dụng cho giáo viên/học sinh).
3. **Bộ học liệu & công cụ thực nghiệm:** Bộ 6–12 bài tập sửa lỗi và hoàn thiện chương trình Python lớp 10 (kèm test case), đề Pre-test/Post-test, Rubric đánh giá chương trình hoàn thiện, phiếu khảo sát và bộ dữ liệu phân tích thực nghiệm.

---

## PHẦN 2. BỐ CỤC DỰ KIẾN CỦA SẢN PHẨM NGHIÊN CỨU / KHÓA LUẬN

*(Cấu trúc 4 Chương chuẩn Tiểu luận Sản phẩm nghiên cứu / Khóa luận tốt nghiệp ngành Sư phạm Tin học – Khoa CNTT, HCMUE)*

### PHẦN MỞ ĐẦU
- Lý do chọn đề tài; Mục tiêu, câu hỏi và giả thuyết nghiên cứu; Đối tượng và phạm vi nghiên cứu; Phương pháp nghiên cứu; Ý nghĩa khoa học và thực tiễn; Cấu trúc báo cáo.

### CHƯƠNG 1. TỔNG QUAN NGHIÊN CỨU VÀ CƠ SỞ LÝ LUẬN
- **1.1. Tổng quan các nghiên cứu trong và ngoài nước về ứng dụng AI tạo sinh trong dạy học lập trình**
  - 1.1.1. Các nghiên cứu trên thế giới: từ môi trường phân tích tĩnh tiền-GenAI (*Thonny IDE Assistant* – Annamaa, 2015) đến các hệ thống gia sư AI có rào chắn (*CS50.ai*, *CodeHelp*, *Khanmigo*, *CodeAid*, *PyTutor*, *PythonPal*, *PyFiXV*) và các nghiên cứu thực nghiệm K-12/THPT mới nhất (Fang et al., 2025; Chen et al., 2025; Yang et al., 2025; Kazemitabaar et al., 2023; Lee et al., 2025; Lohr et al., 2025; Chen & Wei, 2025).
  - 1.1.2. Nghiên cứu và định hướng trong nước về dạy học Python lớp 10 và ứng dụng AI tạo sinh ở trường phổ thông (Bộ GD&ĐT, 2018, 2020; Đỗ Nhất Linh et al., 2023; Huỳnh Khanh et al., 2024; Trương Thị Đào & Kiều Phương Thùy, 2025 – *Tinbot 10*; Trịnh Thị Phương Thảo & Đặng Tuấn Thành, 2026).
  - 1.1.3. Tổng hợp đối sánh các hệ thống tiêu biểu (gồm *Thonny*, *CS50.ai*, *CodeHelp*, *CodeAid*, *Khanmigo*) với **PyGuard 10** (Bảng 1.1) và xác định 3 khoảng trống nghiên cứu gắn với RQ1–RQ3.
- **1.2. Cơ sở lý thuyết tâm lý – giáo dục của việc hỗ trợ học sinh sửa lỗi và hoàn thiện chương trình**
  - 1.2.1. Lý thuyết Vùng phát triển gần (ZPD) và Giàn giáo nhận thức (*Scaffolding*: thích ứng tuần tự, rút dần giàn giáo, chuyển giao trách nhiệm – Vygotsky, 1978; Wood et al., 1976; van de Pol et al., 2010; Liao et al., 2024).
  - 1.2.2. Lý thuyết Tải nhận thức (*Cognitive Load Theory* – Sweller, 1988, 2011): giảm tải ngoại lai ở Tầng 1 và kích hoạt tải kiến tạo ở Tầng 2–4.
  - 1.2.3. Phương pháp Vấn đáp Socratic (Paul & Elder, 2007; Zhang et al., 2025), Học tập phản tư (*Reflective Debugging* – Fang et al., 2025; Lee et al., 2025), Niềm tin năng lực bản thân (*Self-Efficacy* – Bandura, 1997; Yılmaz & Yılmaz, 2023), Hành vi tìm trợ giúp thích ứng (*Adaptive vs. Executive Help-Seeking* – Aleven et al., 2003) và Tính tự chủ (*Student Agency* – Darvishi et al., 2024).
  - 1.2.4. Ánh xạ tổng thể các trụ cột lý thuyết vào Mô hình Giàn giáo Sư phạm 4 Tầng của PyGuard 10 (Bảng 1.2).
- **1.3. Cơ sở lý luận về dạy học lập trình Python lớp 10 theo CT GDPT 2018 và hệ phân loại lỗi**
  - 1.3.1. Đặc điểm Chủ đề F – Tin học 10, yêu cầu cần đạt của trục năng lực **NLc – NLd – NLb** (Thông tư 32/2018) và **Bảng 1.3 Quy chuẩn đồng bộ thuật ngữ SGK Tin học 10**.
  - 1.3.2. Đặc điểm tâm lý nhận thức của học sinh lớp 10 khi mới học lập trình dạng văn bản (Pea, 1986; Sorva, 2013; Qian & Lehman, 2017).
  - 1.3.3. Thao tác hóa hai khái niệm **"Sửa lỗi"** (4 pha gỡ lỗi & 4 kỹ thuật SGK) và **"Hoàn thiện chương trình Python lớp 10"** (4 tiêu chí, lập luận cơ sở ngưỡng ≥ 80% kiểm thử, phân định ranh giới với Tin học 11 CS) gắn với **Hệ phân loại 4 nhóm trạng thái chương trình** (`SYNTAX_ERR`, `RUNTIME_ERR`, `LOGIC_ERR`, `REFINEMENT_READY` – Bảng 1.4).
- **1.4. Cơ sở lý luận về AI tạo sinh (LLM), cơ chế kiểm soát sư phạm và Khung lý thuyết nghiên cứu**
  - 1.4.1. Bản chất sinh văn bản xác suất của LLM, nguy cơ ảo giác kỹ thuật (*hallucination*) và cơ sở của **kiến trúc lai (Hybrid Static-Dynamic Analysis + LLM)** (Phung et al., 2023; Leinonen et al., 2023).
  - 1.4.2. Kỹ thuật điều khiển đầu ra có cấu trúc (*Structured Prompting / JSON Output*) và cơ chế **Hàng rào kỹ thuật 3 lớp**.
  - 1.4.3. Tổng hợp **Khung lý thuyết nghiên cứu (Conceptual Framework)** kết nối trụ cột lý thuyết → biến độc lập (PyGuard 10) → biến phụ thuộc (RQ1–RQ3).
- **1.5. Tiểu kết Chương 1**

### CHƯƠNG 2. KHẢO SÁT THỰC TRẠNG VÀ PHÂN TÍCH YÊU CẦU HỆ THỐNG
- **2.1. Khảo sát thực trạng dạy – học thực hành Python lớp 10 và việc sử dụng AI thương mại**
  - 2.1.1. Mục đích, đối tượng và bộ công cụ khảo sát (Phiếu khảo sát học sinh lớp 10 gồm nhóm tiêu chí khó khăn thực hành HS1–HS4 & thói quen dùng AI thương mại AI1–AI4; trao đổi giáo viên Tin học THPT).
  - 2.1.2. Phân tích khó khăn của học sinh trong giờ thực hành (thông báo lỗi tiếng Anh, bế tắc lỗi thuật toán, bỏ qua kiểm thử biên), tình trạng quá tải của giáo viên trước sĩ số 35–45 HS/45 phút và hệ lụy ảo tưởng năng lực từ việc lạm dụng AI tự do.
- **2.2. Đề xuất Mô hình Giàn giáo Sư phạm 4 Tầng và Hàng rào kỹ thuật 3 lớp**
  - Tầng 1: Thông dịch lỗi theo Quy chuẩn thuật ngữ SGK Tin học 10 & khoanh vùng lỗi.
  - Tầng 2 (mở sau khi sửa AST thực chất): Vấn đáp Socratic phân nhánh theo lỗi + Phản ví dụ nhỏ nhất + Ô trả lời ngắn ≤ 150 ký tự.
  - Tầng 3 (mở sau khi sửa AST thêm 1 lần): Khái niệm SGK, ví dụ cú pháp tách biệt (`sgk_example` ≤ 3 dòng) & Mã giả tiếng Việt.
  - Tầng 4 (mở khi đạt ≥ 80% bộ dữ liệu kiểm thử – `REFINEMENT_READY`): Bình duyệt xử lý biên còn sót, tối ưu cấu trúc/PEP 8 & Nhật ký phản tư bắt buộc.
  - Quy trình tổ chức giờ thực hành Tin học 10 gắn với Công văn 5512/BGDĐT-GDTrH (2020).
- **2.3. Đặc tả yêu cầu chức năng và phi chức năng của hệ thống PyGuard 10**
  - Yêu cầu đối với học sinh, giáo viên/nhà nghiên cứu; yêu cầu an toàn thực thi (client-side Pyodide sandbox), hàng rào chống gian lận 3 lớp, tính sẵn sàng tại phòng máy trường phổ thông.

### CHƯƠNG 3. THIẾT KẾ VÀ XÂY DỰNG HỆ THỐNG TRỢ LÝ AI PYGUARD 10
- **3.1. Kiến trúc tổng thể hệ thống** (Mô hình thực thi lai Client-side Pyodide WebAssembly + Pedagogical Guardrail Engine 3 lớp + LLM API linh hoạt + Research Logger).
- **3.2. Thiết kế và hiện thực mô-đun thực thi, kiểm thử & theo dõi biến Python (`pyodide-runner.js`)**
  - Phân tích cú pháp tĩnh (`ast.parse`), tính mã băm cấu trúc `ast_signature` kiểm chứng chỉnh sửa thực chất, phân loại tự động 4 nhóm trạng thái (`SYNTAX_ERR`, `RUNTIME_ERR`, `LOGIC_ERR`, `REFINEMENT_READY`), trích xuất phản ví dụ nhỏ nhất, bộ theo dõi biến từng bước (`sys.settrace` chống lặp vô hạn) và bộ chấm điểm hoàn thiện mã nguồn.
- **3.3. Thiết kế Lớp rào chắn sư phạm 3 lớp (`guardrails.js`, `llm-client.js`)**
  - Lớp 1 (Khóa tầng tuần tự theo AST Diff), Lớp 2 (Quét câu lệnh lách luật đầu vào `detectPromptInjection`), Lớp 3 (Hậu kiểm cắt khối mã ≥ 2 dòng & kiểm duyệt thẻ `sgk_example` ≤ 3 dòng); bộ System Prompt 4 tầng tích hợp Quy chuẩn thuật ngữ SGK Tin học 10 và chế độ dự phòng sư phạm cục bộ.
- **3.4. Xây dựng ngân hàng bài tập chuẩn hóa Tin học 10 (`exercises.js`) và Mô-đun nhật ký nghiên cứu (`logger.js`)**
  - Bộ 6–12 bài tập có lỗi chủ đích bao phủ 5 mạch kiến thức Chủ đề F; cấu trúc dữ liệu log (ghi nhận `state_code`, `max_tier_used`, `ast_changed`, `socratic_answer`, `injection_blocked`, `reflection_text`, xuất CSV UTF-8 BOM / JSON).
- **3.5. Kiểm thử kỹ thuật và đánh giá sơ bộ của chuyên gia** (Kiểm thử đơn vị bộ phân tích AST, độ chính xác phân loại 4 trạng thái, tỷ lệ hàng rào 3 lớp chặn lộ đáp án/lách luật thành công, góp ý từ GVHD/giáo viên THPT).

### CHƯƠNG 4. THỰC NGHIỆM SƯ PHẠM VÀ ĐÁNH GIÁ KẾT QUẢ
- **4.1. Thiết kế thực nghiệm sư phạm**
  - Mục đích, đối tượng, thời gian, kịch bản 3–4 tiết dạy thực nghiệm theo Công văn 5512; thiết kế nhóm thực nghiệm và nhóm đối chứng; cấu trúc đề Pre-test, Post-test (tắt hoàn toàn AI) và Rubric chấm điểm.
- **4.2. Kết quả phân tích định lượng**
  - So sánh điểm số sửa lỗi và hoàn thiện chương trình (Pre-test vs Post-test; nhóm EG vs nhóm CG).
  - Phân tích mức độ cải thiện trên từng nhóm lỗi (`SYNTAX_ERR`, `RUNTIME_ERR`, `LOGIC_ERR`, `REFINEMENT_READY`) và từng tiêu chí hoàn thiện.
  - Kết quả khảo sát niềm tin năng lực lập trình (*self-efficacy*), tính tự chủ và mức độ hài lòng về hệ thống.
- **4.3. Kết quả phân tích định tính & Hành vi rút dần giàn giáo (Nhật ký tương tác & Phỏng vấn)**
  - Phân tích **đường cong rút dần giàn giáo** qua chỉ số `max_tier_used` trên chuỗi bài tập (tỷ lệ học sinh tự sửa được ở Tầng 1–2 mà không cần tới Tầng 3) và số lượt hàng rào 3 lớp can thiệp.
  - Phân tích nội dung câu trả lời Socratic ngắn (≤ 150 ký tự), Nhật ký phản tư và ý kiến phỏng vấn học sinh, giáo viên.
- **4.4. Thảo luận kết quả và những hạn chế cần lưu ý** (Đối chiếu với các nghiên cứu Q1 của Fang et al., 2025; Chen et al., 2025; Yang et al., 2024; Darvishi et al., 2024; van de Pol et al., 2010).

### KẾT LUẬN VÀ KIẾN NGHỊ
- Tóm tắt kết quả đạt được theo từng câu hỏi nghiên cứu (RQ1–RQ3).
- Hạn chế của đề tài (quy mô mẫu, thời gian thực nghiệm, độ trễ/ảo giác LLM ở bài toán phức tạp).
- Kiến nghị đối với giáo viên Tin học, học sinh và hướng phát triển tiếp theo (tích hợp RAG SGK Tin học 10–11, mở rộng bảng điều khiển giáo viên *Instructor-in-the-loop*).

### TÀI LIỆU THAM KHẢO & PHỤ LỤC
- Danh mục tài liệu tham khảo (trích xuất từ `references/references.bib` theo chuẩn APA 7th / IEEE).
- Phụ lục A: Bộ bài tập sửa lỗi & hoàn thiện chương trình Python lớp 10 (kèm Test Cases).
- Phụ lục B: Đề kiểm tra Pre-test, Post-test và Rubric đánh giá chương trình.
- Phụ lục C: Phiếu khảo sát học sinh & Câu hỏi phỏng vấn giáo viên/học sinh.
- Phụ lục D: Bộ System Prompt 4 tầng và mẫu trích xuất dữ liệu thực nghiệm.

---

## PHẦN 3. THIẾT KẾ CÔNG CỤ ĐÁNH GIÁ THỰC NGHIỆM (DỰ KIẾN)

### 3.1. Ma trận biến nghiên cứu và công cụ đo lường

| Biến nghiên cứu | Tham chiếu lý thuyết | Công cụ đo lường | Thời điểm thu thập |
| :--- | :--- | :--- | :--- |
| **Kỹ năng sửa lỗi Python** (Cú pháp, Thực thi, Logic) | Chen et al. (2025); CT GDPT 2018 | Bài kiểm tra độc lập **không có AI** (gồm 3 bài tập tìm và sửa lỗi) | Pre-test & Post-test |
| **Năng lực hoàn thiện chương trình** (Đúng biên, Cấu trúc hàm, Đọc hiểu PEP 8) | Lee et al. (2025) | Rubric chấm bài lập trình hoàn thiện (thang điểm 10, 4 tiêu chí) | Pre-test, quá trình & Post-test |
| **Niềm tin năng lực lập trình** (*Self-efficacy*) & **Tư duy tính toán** | Yılmaz & Yılmaz (2023); Fang et al. (2025) | Phiếu khảo sát Likert 5 mức (12–15 phát biểu thích nghi tiếng Việt) | Trước & sau thực nghiệm |
| **Tính tự chủ & Đường cong rút giàn giáo** (*Student Agency / Scaffolding Fading*) | van de Pol et al. (2010); Darvishi et al. (2024); Yang et al. (2024) | Nhật ký tương tác tự động (chỉ số `max_tier_used` qua chuỗi bài tập, câu trả lời Socratic ≤ 150 ký tự, `ast_changed`, `injection_blocked`, Nhật ký phản tư) + Phỏng vấn | Xuyên suốt các buổi thực nghiệm |

### 3.2. Rubric đánh giá mức độ "Hoàn thiện chương trình Python" lớp 10 (Thang 10 điểm)

| Tiêu chí | Trọng số | Mức Xuất sắc (90–100%) | Mức Đạt (60–80%) | Mức Chưa đạt (<50%) |
| :--- | :---: | :--- | :--- | :--- |
| **1. Tính đúng đắn & Sửa hết lỗi** | 40% | Chạy không lỗi, vượt qua 100% test thường và test vùng biên | Chạy không lỗi, qua test thường nhưng sai 1–2 test biên | Còn lỗi cú pháp/thực thi hoặc sai thuật toán cơ bản |
| **2. Xử lý dữ liệu & Trường hợp biên** | 20% | Kiểm soát tốt dữ liệu biên (`0`, rỗng, âm, phần tử đầu/cuối) | Có xử lý một phần trường hợp biên | Không xử lý, gây crash khi gặp dữ liệu đặc biệt |
| **3. Cấu trúc thuật toán & Hàm** | 20% | Tổ chức khối lệnh/hàm gọn gàng, tránh lặp mã thừa | Giải đúng nhưng viết gộp dài, còn vài lệnh dư thừa | Rối rắm, nhiều đoạn mã chết/lặp lại không cần thiết |
| **4. Tính dễ đọc & Chuẩn trình bày** | 20% | Tên biến rõ nghĩa, thụt lề chuẩn, có chú thích ngắn giải thích logic | Tên biến tạm hiểu được, ít chú thích | Đặt tên tùy tiện (`a, b, x1, x2` vô nghĩa), trình bày lộn xộn |

---

## PHẦN 4. KẾ HOẠCH TIẾN ĐỘ THỰC HIỆN (16 TUẦN)

| Giai đoạn | Thời gian | Nội dung công việc chính | Sản phẩm bàn giao (Deliverables) |
| :--- | :---: | :--- | :--- |
| **Giai đoạn 1:** Khởi động & Lý luận | Tuần 1–3 | Đọc tổng quan 15 bài Q1 + 5 bài hội nghị; chốt đề cương với GVHD; hoàn thiện khung lý thuyết Chương 1 | Đề cương chi tiết được duyệt; bản thảo Chương 1; thư viện Zotero (`references.bib`) |
| **Giai đoạn 2:** Khảo sát & Thiết kế sư phạm | Tuần 4–6 | Khảo sát sơ bộ học sinh/giáo viên Tin học 10; chốt bộ 6–12 bài tập Python + test case; hoàn thiện Khung gợi ý 4 tầng & Rubric | Bản thảo Chương 2; Bộ bài tập chuẩn hóa; Bộ đề Pre/Post-test & phiếu khảo sát |
| **Giai đoạn 3:** Xây dựng & Tinh chỉnh hệ thống | Tuần 7–10 | Phát triển hoàn thiện Web App **PyGuard 10** (Pyodide, Variable Tracer, Guardrail Engine, LLM API, Logger); kiểm thử nội bộ (*pilot test*) và xin góp ý chuyên gia | Bản chạy ổn định **PyGuard 10**; kết quả kiểm thử kỹ thuật; bản thảo Chương 3 |
| **Giai đoạn 4:** Thực nghiệm sư phạm | Tuần 11–13 | Tổ chức Pre-test; triển khai 3–4 tiết thực nghiệm lớp 10 (nhóm thực nghiệm & nhóm đối chứng); thu thập Post-test, log tương tác, phiếu khảo sát & phỏng vấn | Bộ dữ liệu thô định lượng (CSV/Excel) và định tính (log chat, ghi chép phỏng vấn) |
| **Giai đoạn 5:** Phân tích & Viết báo cáo | Tuần 14–15 | Xử lý thống kê so sánh (t-test / Mann-Whitney U, Cronbach's Alpha); phân tích hành vi tương tác; viết Chương 4, Kết luận & Phụ lục | Toàn văn báo cáo bản thảo gửi GVHD nhận xét và chỉnh sửa |
| **Giai đoạn 6:** Hoàn thiện & Bảo vệ | Tuần 16 | Chỉnh sửa theo góp ý GVHD; kiểm tra trích dẫn & định dạng chuẩn Khoa CNTT – HCMUE; chuẩn bị slide và kịch bản demo sản phẩm | Quyển báo cáo hoàn chỉnh; Slide bảo vệ; Link GitHub/Demo **PyGuard 10** |

---

## PHẦN 5. TÀI LIỆU THAM KHẢO CHỌN LỌC

*(Danh mục đầy đủ **44 tài liệu** định dạng BibTeX — gồm 2 văn bản pháp quy GDPT 2018 & CV 5512, 4 bài báo khoa học trong nước (2023–2026), 13 công trình lý thuyết tâm lý – giáo dục nền tảng, 15 bài báo tạp chí quốc tế Q1 và 10 công trình hội nghị/tài liệu CS Ed — đã được hợp nhất tại `references/references.bib` để nhập trực tiếp vào Zotero/Mendeley/LaTeX).*

1. Bộ Giáo dục và Đào tạo. (2018). *Chương trình Giáo dục phổ thông môn Tin học* (Ban hành kèm theo Thông tư số 32/2018/TT-BGDĐT).
2. Chen, S.-J., Shan, X., Liu, Z.-M., & Chen, C.-Q. (2025). Employing large language models to enhance K-12 students' programming debugging skills, computational thinking, and self-efficacy. *Educational Technology & Society*, 28(2). https://doi.org/10.30191/ETS.202504_28(2).TP01
3. Darvishi, A., Khosravi, H., Sadiq, S., Gašević, D., & Siemens, G. (2024). Impact of AI assistance on student agency. *Computers & Education*, 210, 104967. https://doi.org/10.1016/j.compedu.2023.104967
4. Denny, P., Prather, J., Becker, B. A., et al. (2024). Computing Education in the Era of Generative AI. *Communications of the ACM*, 67(2), 56–67. https://doi.org/10.1145/3624720
5. Fang, J.-W., Chen, J., Weng, Q.-L., Tu, Y.-F., Hwang, G.-J., & Xia, Y.-C. (2025). Effects of a GenAI-based debugging approach integrating the reflective strategy on senior high school students' learning performance and computational thinking. *Educational Technology & Society*, 28(3).
6. Garcia, M. B. (2025). Teaching and learning computer programming using ChatGPT: A rapid review of literature amid the rise of generative AI technologies. *Education and Information Technologies*, 30(12), 16721–16745. https://doi.org/10.1007/s10639-025-13452-5
7. Kazemitabaar, M., et al. (2023). Studying the effect of AI Code Generators on Supporting Novice Learners in Introductory Programming. *Proceedings of CHI '23*. https://doi.org/10.1145/3544548.3580919
8. Kazemitabaar, M., et al. (2024). CodeAid: Evaluating a Classroom Deployment of an LLM-based Programming Assistant that Balances Student and Educator Needs. *Proceedings of CHI '24*. https://doi.org/10.1145/3613904.3642773
9. Lee, H.-Y., Chen, P.-H., Lin, C.-J., Huang, Y.-M., & Wu, T.-T. (2025). Leveraging ChatGPT for personalized reflective learning in programming education. *Education and Information Technologies*, 30(17), 24815–24854. https://doi.org/10.1007/s10639-025-13733-z
10. Leinonen, J., et al. (2023). Using Large Language Models to Enhance Programming Error Messages. *Proceedings of SIGCSE TS '23*, 563–569. https://doi.org/10.1145/3545945.3569770
11. Liffiton, M., Sheese, B., Savelka, J., & Denny, P. (2023). CodeHelp: Using Large Language Models with Guardrails for Scalable Support in Programming Classes. *Proceedings of Koli Calling '23*. https://doi.org/10.48550/arXiv.2308.06921
12. Lohr, D., Keuning, H., & Kiesler, N. (2025). You're (Not) My Type—Can LLMs Generate Feedback of Specific Types for Introductory Programming Tasks? *Journal of Computer Assisted Learning*, 41(1). https://doi.org/10.1111/jcal.13107
13. Palahan, S. (2025). PythonPal: Enhancing Online Programming Education Through Chatbot-Driven Personalized Feedback. *IEEE Transactions on Learning Technologies*, 18, 335–350. https://doi.org/10.1109/TLT.2025.3545084
14. Yang, A. C. M., Lin, J.-Y., Lin, C.-Y., & Ogata, H. (2024). Enhancing Python learning with PyTutor: Efficacy of a ChatGPT-based intelligent tutoring system in programming education. *Computers and Education: Artificial Intelligence*, 7, 100309. https://doi.org/10.1016/j.caeai.2024.100309
15. Yang, T.-C., Hsu, Y.-C., & Wu, J.-Y. (2025). The effectiveness of ChatGPT in assisting high school students in programming learning: evidence from a quasi-experimental research. *Interactive Learning Environments*. https://doi.org/10.1080/10494820.2025.2450659
16. Yılmaz, R., & Yılmaz, F. G. K. (2023). The effect of generative artificial intelligence (AI)-based tool use on students' computational thinking skills, programming self-efficacy and motivation. *Computers and Education: Artificial Intelligence*, 4, 100147. https://doi.org/10.1016/j.caeai.2023.100147
