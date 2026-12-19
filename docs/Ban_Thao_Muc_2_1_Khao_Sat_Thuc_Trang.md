# BẢN THẢO MỤC 2.1 – KHẢO SÁT THỰC TRẠNG DẠY HỌC PYTHON LỚP 10 VÀ THÓI QUEN DÙNG AI THƯƠNG MẠI

> *Tài liệu này được tách nguyên vẹn từ Mục 1.4 cũ của `chuong_1_co_so_ly_luan.docx` để đặt đúng vị trí vào **Chương 2 (Khảo sát thực trạng và Phân tích yêu cầu hệ thống)** theo bố cục 4 Chương chuẩn Khoa CNTT – HCMUE. Sau khi thu thập dữ liệu khảo sát thực tế tại trường THPT, sinh viên điền số liệu vào các ô `[Số liệu KS]`.*

---

## 2.1. Thực trạng khó khăn của giáo viên và học sinh trong giờ thực hành lập trình Python và nguy cơ từ việc lạm dụng AI thương mại

### 2.1.1. Mục đích, đối tượng và phương pháp khảo sát thực trạng
Nhằm xác lập cơ sở thực tiễn khách quan cho việc thiết kế Mô hình Giàn giáo Sư phạm 4 Tầng và hệ thống phần mềm thực hành trực tuyến **PyGuard 10** ở Chương 3, đề tài thiết kế và triển khai cuộc khảo sát thực trạng dạy và học thực hành lập trình Python lớp 10 (Chủ đề F) tại trường Trung học Phổ thông. Mục đích khảo sát tập trung vào ba khía cạnh:
1. Đánh giá mức độ khó khăn, tần suất các nhóm lỗi và phản ứng tâm lý của học sinh lớp 10 khi gặp lỗi chương trình trong giờ thực hành tại phòng máy;
2. Xác định những rào cản khách quan của giáo viên Tin học trong việc hỗ trợ cá nhân hóa hoạt động sửa lỗi và hướng dẫn hoàn thiện chương trình cho học sinh;
3. Khảo sát thực trạng học sinh sử dụng tự phát các công cụ AI tạo sinh thương mại (ChatGPT, Gemini, Copilot) khi học lập trình và nhận diện nguy cơ gian lận học thuật cùng hiện tượng ảo tưởng năng lực.

Công cụ khảo sát là bộ Phiếu khảo sát thực trạng dành cho hai nhóm khách thể gồm học sinh lớp 10 đang học Chủ đề F môn Tin học theo Chương trình GDPT 2018 và giáo viên trực tiếp giảng dạy môn Tin học lớp 10 tại các trường Trung học Phổ thông.

### 2.1.2. Thực trạng khó khăn của học sinh lớp 10 khi gặp lỗi và hoàn thiện chương trình Python trong giờ thực hành
Phân tích thực tế giảng dạy môn Tin học lớp 10 tại phòng máy trường phổ thông kết hợp với các nghiên cứu thực nghiệm về dạy học lập trình phổ thông cho thấy ba điểm nghẽn điển hình từ phía người học:
- **Tâm lý hoang mang trước thông báo lỗi tiếng Anh:** Khi mới chuyển sang viết mã lệnh Python trên các môi trường chuẩn như IDLE hoặc Thonny, đa số học sinh lớp 10 gặp phản ứng lúng túng ngay khi màn hình xuất hiện dòng chữ báo lỗi màu đỏ bằng tiếng Anh (`SyntaxError`, `IndentationError`, `TypeError`, `IndexError`). Thay vì đọc dòng cuối cùng của thông báo để xác định loại lỗi và số thứ tự dòng lệnh, nhiều học sinh có xu hướng bỏ qua hoàn toàn nội dung thông báo lỗi, dẫn đến việc sửa mò mẫm những dòng lệnh đang viết đúng thành sai.
- **Sự bế tắc trước lỗi thuật toán khi thiếu phản ví dụ trực quan:** So với lỗi cú pháp vốn có dòng báo lỗi rõ ràng, lỗi thuật toán gây mất thời gian gấp nhiều lần trong giờ thực hành 45 phút; khi chương trình chạy không báo lỗi đỏ nhưng cho kết quả không giống với yêu cầu, học sinh lớp 10 thường không biết cách tự chọn một bộ dữ liệu đầu vào nhỏ để kiểm tra từng bước biến số thay đổi ra sao.
- **Thói quen bỏ qua giai đoạn kiểm thử dữ liệu biên và hoàn thiện chương trình:** Trong giờ thực hành truyền thống, gần như toàn bộ học sinh chỉ nhập thử đúng 1 bộ dữ liệu ví dụ được in sẵn trong Sách giáo khoa; ngay khi thấy màn hình in ra kết quả khớp với ví dụ đó, học sinh lập tức kết luận bài làm đã hoàn thành mà không kiểm tra các trường hợp dữ liệu biên (như nhập số `0`, số âm, hai số bằng nhau) và hiếm khi chủ động rút gọn lại cấu trúc câu lệnh rẽ nhánh hay vòng lặp.

#### Bảng 2.1. Cấu trúc tổng hợp kết quả khảo sát thực trạng khó khăn của học sinh lớp 10 khi thực hành lập trình Python

| Mã tiêu chí | Nội dung khó khăn / hành vi của học sinh trong giờ thực hành Python | Rất thường xuyên / Thường xuyên (%) | Thỉnh thoảng (%) | Hiếm khi / Không bao giờ (%) | Điểm trung bình (X / 5,0) |
| :---: | :--- | :---: | :---: | :---: | :---: |
| **HS1** | Gặp khó khăn trong việc dịch và hiểu ý nghĩa thông báo lỗi tiếng Anh của Python (`SyntaxError`, `TypeError`, `IndexError`) | `[Số liệu KS]` | `[Số liệu KS]` | `[Số liệu KS]` | `[Số liệu KS]` |
| **HS2** | Bế tắc không biết tìm chỗ sai ở đâu khi chương trình chạy được (không báo lỗi đỏ) nhưng ra kết quả sai | `[Số liệu KS]` | `[Số liệu KS]` | `[Số liệu KS]` | `[Số liệu KS]` |
| **HS3** | Phải chờ đợi lâu trong giờ thực hành vì giáo viên đang bận hỗ trợ các bạn khác trong phòng máy | `[Số liệu KS]` | `[Số liệu KS]` | `[Số liệu KS]` | `[Số liệu KS]` |
| **HS4** | Chỉ thử đúng 1 ví dụ trong đề bài rồi dừng lại, không tự kiểm tra các trường hợp đặc biệt (số 0, số âm) hoặc tối ưu lại chương trình | `[Số liệu KS]` | `[Số liệu KS]` | `[Số liệu KS]` | `[Số liệu KS]` |

### 2.1.3. Thực trạng quá tải của giáo viên trong việc hỗ trợ cá nhân hóa tại phòng máy
Về phía giáo viên Tin học, mâu thuẫn lớn nhất nằm ở tỷ lệ sĩ số lớp học trên thời lượng tiết thực hành. Tại các trường Trung học Phổ thông công lập ở Việt Nam, một lớp học có sĩ số trung bình từ 35 đến 45 học sinh, trong khi một tiết thực hành tại phòng máy chỉ kéo dài 45 phút (thời gian thực tế học sinh ngồi vào máy và làm bài chỉ khoảng 35 đến 38 phút). Khi 40 học sinh cùng bắt đầu gõ chương trình Python cho 2 đến 3 bài tập trong tiết học, chỉ sau 5 phút đầu tiên, hàng chục cánh tay sẽ giơ lên cùng lúc với đủ loại lỗi khác nhau: em thì quên dấu hai chấm `:`, em thì quên chuyển đổi kiểu dữ liệu `int(input())`, em thì viết vòng lặp `while` bị treo máy, em thì chạy ra kết quả sai. Nếu giáo viên dành trung bình chỉ 2 phút để di chuyển đến máy của một học sinh, đọc chương trình, tìm lỗi và đặt câu hỏi hướng dẫn em đó tự sửa, thì trong suốt cả tiết học giáo viên cũng chỉ hỗ trợ sâu được cho tối đa 15 đến 18 lượt học sinh. Hơn một nửa số học sinh còn lại hoặc phải ngồi chờ trong trạng thái gián đoạn tư duy, hoặc giáo viên buộc phải đọc luôn câu lệnh đúng cho học sinh gõ theo để kịp tiến độ tiết học. Đối với những học sinh khá đã làm xong sớm, giáo viên càng không còn thời gian để bình duyệt mã nguồn và hướng dẫn các em tối ưu hóa chương trình.

### 2.1.4. Thực trạng học sinh sử dụng tự phát các công cụ AI tạo sinh thương mại và hệ lụy ảo tưởng năng lực
Trong bối cảnh thiếu sự hỗ trợ cá nhân hóa kịp thời tại phòng máy và khi tự học ở nhà, ngày càng nhiều học sinh lớp 10 tìm đến các công cụ AI tạo sinh thương mại miễn phí như ChatGPT, Google Gemini hoặc Microsoft Copilot. Tuy nhiên, do các công cụ này được thiết kế với mục tiêu tối ưu hóa sự tiện lợi cho người dùng phổ thông (trả lời thẳng vào kết quả cuối cùng), việc học sinh sử dụng tự phát không qua lớp trung gian sư phạm đang gây ra ba hệ lụy nghiêm trọng:
1. **Hành vi sao chép mã nguồn thụ động (Cognitive Offloading):** Học sinh dán đề bài hoặc mã lỗi vào khung trò chuyện tự do, nhận ngay toàn bộ đoạn mã hoàn chỉnh và chép nguyên khối mà không hề đọc hiểu thông báo lỗi hay suy ngẫm thuật toán.
2. **Lệch chuẩn kiến thức và thuật ngữ so với chương trình lớp 10:** Các công cụ AI thương mại thường sử dụng cấu trúc vượt ngoài phạm vi Chủ đề F lớp 10 (như biểu thức chính quy `re`, hàm ẩn danh `lambda`, cấu trúc `try-except`, `list comprehension` phức tạp hoặc kiểu từ điển `dict`) khiến học sinh không hiểu bản chất bài làm của chính mình.
3. **Hiện tượng ảo tưởng năng lực:** Do luôn hoàn thành nhanh bài tập thực hành nhờ AI, học sinh ngộ nhận mình đã nắm vững Python; nhưng khi làm bài kiểm tra định kỳ độc lập (không có AI), học sinh lúng túng không giải thích được thông báo lỗi cơ bản và không thể tự tìm chỗ sai trong thuật toán ngắn.

#### Bảng 2.2. Cấu trúc tổng hợp kết quả khảo sát thói quen sử dụng AI thương mại và nhu cầu về hệ thống Trợ giảng AI phân tầng

| Mã tiêu chí | Hành vi sử dụng AI thương mại và nhu cầu hỗ trợ sư phạm của học sinh lớp 10 | Tỷ lệ đồng tình / có thực hiện (%) | Tỷ lệ phân vân (%) | Tỷ lệ không đồng tình / chưa thực hiện (%) |
| :---: | :--- | :---: | :---: | :---: |
| **AI1** | Đã từng sử dụng các công cụ AI (ChatGPT, Gemini) để hỏi bài tập hoặc nhờ sửa lỗi chương trình Python | `[Số liệu KS]` | `[Số liệu KS]` | `[Số liệu KS]` |
| **AI2** | Khi nhờ AI thương mại sửa lỗi, công cụ thường viết luôn đoạn chương trình hoàn chỉnh và học sinh chép lại mà chưa hiểu sâu nguyên nhân lỗi | `[Số liệu KS]` | `[Số liệu KS]` | `[Số liệu KS]` |
| **AI3** | Gặp lúng túng khi làm bài kiểm tra độc lập (không có AI) dù trước đó làm bài tập thực hành rất nhanh nhờ AI | `[Số liệu KS]` | `[Số liệu KS]` | `[Số liệu KS]` |
| **AI4** | Mong muốn có một công cụ Trợ giảng AI giải thích lỗi theo đúng thuật ngữ SGK Tin học 10 và gợi ý từng bước để tự sửa bài thay vì làm hộ | `[Số liệu KS]` | `[Số liệu KS]` | `[Số liệu KS]` |

Như vậy, thực tiễn dạy học lập trình Python ở lớp 10 đặt ra bài toán cấp thiết: không thể cấm đoán học sinh tiếp cận AI tạo sinh, nhưng cũng không thể thả nổi cho học sinh dùng các công cụ trò chuyện thương mại tự do để chép chương trình. Giải pháp tất yếu là thiết kế hệ thống **PyGuard 10** đóng vai trò lớp trung gian sư phạm tích hợp Mô hình Giàn giáo nhận thức 4 tầng, hàng rào kỹ thuật 3 lớp và hoạt động phản tư, được đặc tả ở phần tiếp theo của Chương 2 và hiện thực chi tiết tại Chương 3.
