/**
 * Ngân hàng 6 bài tập sửa lỗi và hoàn thiện chương trình Python
 * Bám sát Chương trình GDPT 2018 - Môn Tin học lớp 10 (Chủ đề F)
 */

export const EXERCISES = [
  {
    id: "ex01",
    code: "Bài 1",
    title: "Tính điểm trung bình môn Tin học",
    topic: "Biến, biểu thức, vào/ra & Lỗi cú pháp",
    curriculumRef: "Chủ đề F – Tin học 10 (Biến, phép toán & Lỗi cú pháp)",
    targetError: "Lỗi cú pháp & Logic công thức",
    difficulty: "Cơ bản",
    functionName: "tinh_dtb",
    description:
      "Viết hàm <code>tinh_dtb(tx, gk, ck)</code> tính điểm trung bình học kỳ môn Tin học theo trọng số: <strong>Thường xuyên (hệ số 1)</strong>, <strong>Giữa kỳ (hệ số 2)</strong>, <strong>Cuối kỳ (hệ số 3)</strong>. Kết quả làm tròn đến <strong>1 chữ số thập phân</strong> bằng <code>round(..., 1)</code>. Nếu có bất kỳ điểm nào nhỏ hơn 0 hoặc lớn hơn 10, trả về <code>-1</code>.",
    starterCode: `# Bài 1: Tính điểm trung bình môn Tin học (HS1: tx, HS2: gk, HS3: ck)
def tinh_dtb(tx, gk, ck)
    if tx < 0 or tx > 10 or gk < 0 or gk > 10 or ck < 0 or ck > 10:
        return -1
    dtb = tx + gk * 2 + ck * 3 / 6
    return round(dtb, 1)

# Chạy thử với dữ liệu mẫu
print("Kết quả mẫu:", tinh_dtb(8, 7.5, 9))
`,
    testCases: [
      { name: "Test thường 1", type: "normal", args: [8, 7.5, 9], expected: 8.3 },
      { name: "Test thường 2", type: "normal", args: [10, 10, 10], expected: 10.0 },
      { name: "Test biên: điểm 0", type: "boundary", args: [0, 0, 0], expected: 0.0 },
      { name: "Test biên: điểm không hợp lệ (>10)", type: "boundary", args: [8, 11, 7], expected: -1 },
      { name: "Test biên: điểm âm (<0)", type: "boundary", args: [-1, 8, 9], expected: -1 }
    ],
    pedagogicalHints: {
      tier1: {
        conceptTag: "Cú pháp định nghĩa hàm (def) & Thứ tự ưu tiên phép toán",
        explanation:
          "Chương trình có hai vấn đề kinh điển ở lớp 10: (1) Python yêu cầu một ký tự đặc biệt ở cuối dòng khai báo hàm `def` để mở khối lệnh; (2) Sau khi chạy được, phép chia `/` có độ ưu tiên cao hơn phép cộng `+` nên kết quả tính trung bình sẽ bị lệch.",
        socratic:
          "Em hãy kiểm tra cuối dòng `def tinh_dtb(...)` đã đủ cú pháp mở khối chưa? Và trong biểu thức `tx + gk * 2 + ck * 3 / 6`, Python thực hiện phép chia `/ 6` cho tổng cả ba số hay chỉ riêng số hạng cuối?",
        steps: [
          "Đọc kỹ số dòng được báo lỗi cú pháp ở bảng Kết quả phía dưới.",
          "Kiểm tra lại thứ tự ưu tiên giữa phép cộng và phép chia khi tính trung bình cộng có trọng số."
        ]
      },
      tier2: {
        conceptTag: "Đấu ngoặc đơn trong biểu thức số học Python",
        explanation:
          "Trong biểu thức tính trung bình có trọng số, chỉ có `ck * 3` đang bị chia cho `6` thay vì toàn bộ tổng tử số. Đây là lỗi ngữ nghĩa (logic) rất phổ biến khiến chương trình chạy không báo lỗi nhưng sai kết quả.",
        socratic:
          "Nếu em dùng phép tính toán học bình thường trên giấy, tử số của phân số là gì? Trong Python ta dùng cặp ký tự nào để gom toàn bộ tử số lại trước khi chia cho 6?",
        steps: [
          "Hoàn chỉnh dấu kết thúc dòng định nghĩa hàm `def`.",
          "Dùng ngoặc đơn `(...)` bao quanh toàn bộ tử số trước khi thực hiện phép chia `/ 6`.",
          "Bấm Chạy & Kiểm thử để đối chiếu kết quả từng test case."
        ]
      },
      tier3: {
        conceptTag: "Mã giả tính điểm trung bình có kiểm tra hợp lệ",
        explanation:
          "Dưới đây là cấu trúc giải thuật bằng mã giả để em đối chiếu lại từng bước viết hàm (không thay thế thao tác tự sửa mã của em):",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - tính chu vi hình chữ nhật):\ndef chu_vi(dai, rong):\n    return (dai + rong) * 2`,
        socratic:
          "So với mã giả bên dưới, dòng nào trong chương trình của em đang khác về cú pháp hoặc thứ tự thực hiện phép toán?",
        steps: [
          "Bước 1 (Khai báo hàm): Đảm bảo dòng `def` kết thúc bằng dấu hai chấm `:`.",
          "Bước 2 (Kiểm tra dữ liệu biên): Nếu bất kỳ điểm nào nằm ngoài đoạn [0, 10] thì trả về -1.",
          "Bước 3 (Tính tử số trước): `tong_diem = tx + gk*2 + ck*3`, sau đó mới tính `dtb = tong_diem / 6`.",
          "Bước 4 (Trả kết quả): Trả về giá trị đã làm tròn 1 chữ số thập phân."
        ]
      },
      refinementFocus:
        "Kiểm tra xem có thể viết điều kiện hợp lệ gọn hơn bằng chuỗi so sánh Python (`0 <= diem <= 10`) hoặc dùng biến trung gian rõ nghĩa kèm chú thích ngắn gọn hay không."
    }
  },
  {
    id: "ex02",
    code: "Bài 2",
    title: "Xếp loại học lực theo điểm trung bình",
    topic: "Cấu trúc rẽ nhánh if/elif/else & Vùng biên",
    curriculumRef: "Chủ đề F – Tin học 10 (Rẽ nhánh & Kiểm thử vùng biên)",
    targetError: "Lỗi logic tại giá trị vùng biên",
    difficulty: "Cơ bản",
    functionName: "xep_loai",
    description:
      "Viết hàm <code>xep_loai(dtb)</code> nhận vào điểm trung bình <code>dtb</code> (từ 0 đến 10) và trả về xâu ký tự xếp loại: <code>\"Giỏi\"</code> nếu <code>dtb >= 8.0</code>, <code>\"Khá\"</code> nếu <code>6.5 <= dtb < 8.0</code>, <code>\"Trung bình\"</code> nếu <code>5.0 <= dtb < 6.5</code>, <code>\"Yếu\"</code> nếu <code>0 <= dtb < 5.0</code>. Nếu điểm ngoài khoảng <code>[0, 10]</code> thì trả về <code>\"Không hợp lệ\"</code>.",
    starterCode: `# Bài 2: Xếp loại học lực theo điểm trung bình
def xep_loai(dtb):
    if dtb > 8.0:
        return "Giỏi"
    elif dtb > 6.5:
        return "Khá"
    elif dtb > 5.0:
        return "Trung bình"
    else:
        return "Yếu"

print("Điểm 8.0 ->", xep_loai(8.0))
`,
    testCases: [
      { name: "Test thường: 8.5 (Giỏi)", type: "normal", args: [8.5], expected: "Giỏi" },
      { name: "Test thường: 7.0 (Khá)", type: "normal", args: [7.0], expected: "Khá" },
      { name: "Test vùng biên: đúng 8.0", type: "boundary", args: [8.0], expected: "Giỏi" },
      { name: "Test vùng biên: đúng 6.5", type: "boundary", args: [6.5], expected: "Khá" },
      { name: "Test vùng biên: đúng 5.0", type: "boundary", args: [5.0], expected: "Trung bình" },
      { name: "Test vùng biên: điểm 10.5", type: "boundary", args: [10.5], expected: "Không hợp lệ" },
      { name: "Test vùng biên: điểm -0.5", type: "boundary", args: [-0.5], expected: "Không hợp lệ" }
    ],
    pedagogicalHints: {
      tier1: {
        conceptTag: "Kiểm thử vùng biên & Toán tử so sánh trong cấu trúc if/elif",
        explanation:
          "Chương trình không có lỗi cú pháp và chạy đúng với các điểm nằm giữa khoảng (như 8.5 hay 7.0), nhưng lại trả về sai kết quả tại chính xác các mốc ranh giới (8.0, 6.5, 5.0) và dữ liệu ngoài khoảng [0, 10]. Đây là **Lỗi logic vùng biên**.",
        socratic:
          "Khi `dtb = 8.0`, điều kiện `dtb > 8.0` nhận giá trị `True` hay `False`? Chương trình sẽ rẽ vào nhánh nào tiếp theo?",
        steps: [
          "Quan sát cột Thực tế vs Mong đợi của các Test vùng biên trong bảng Test Cases.",
          "Kiểm tra lại toàn bộ toán tử so sánh (`>` hay `>=`) và điều kiện kiểm tra dữ liệu hợp lệ."
        ]
      },
      tier2: {
        conceptTag: "Thứ tự kiểm tra điều kiện trong if / elif / else",
        explanation:
          "Có hai điểm cần xử lý: (1) Các mốc ranh giới 8.0, 6.5, 5.0 phải được tính vào mức xếp loại tương ứng; (2) Nếu `dtb = 10.5` hoặc `-0.5`, cần kiểm tra tính hợp lệ **trước tiên** để tránh rơi nhầm vào nhánh `Giỏi` hoặc `Yếu`.",
        socratic:
          "Nếu ta đặt nhánh kiểm tra `dtb < 0 or dtb > 10` ở cuối cùng (sau `dtb >= 8.0`), điều gì sẽ xảy ra với `dtb = 10.5`?",
        steps: [
          "Đặt nhánh kiểm tra ngoài miền `[0, 10]` ngay đầu hàm.",
          "Xem lại dấu so sánh tại các mốc 8.0, 6.5 và 5.0."
        ]
      },
      tier3: {
        conceptTag: "Mã giả phân nhánh kiểm tra biên trước khi xếp loại",
        explanation:
          "Tham khảo trình tự kiểm tra logic chuẩn bằng mã giả để sửa lại các nhánh điều kiện:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - phân loại nhiệt độ):\nif nhiet_do >= 37.5:\n    print("Sốt")`,
        socratic:
          "Em hãy đối chiếu từng nhánh `if/elif` trong code của mình với 5 nhánh trong mã giả xem còn thiếu hay lệch dấu ở nhánh nào?",
        steps: [
          "Nhánh 1: Nếu `dtb` nhỏ hơn 0 hoặc lớn hơn 10 → trả về \"Không hợp lệ\".",
          "Nhánh 2: Ngược lại, nếu `dtb` lớn hơn hoặc bằng 8.0 → trả về \"Giỏi\".",
          "Nhánh 3: Ngược lại, nếu `dtb` lớn hơn hoặc bằng 6.5 → trả về \"Khá\".",
          "Nhánh 4: Ngược lại, nếu `dtb` lớn hơn hoặc bằng 5.0 → trả về \"Trung bình\".",
          "Nhánh 5: Ngược lại → trả về \"Yếu\"."
        ]
      },
      refinementFocus:
        "Kiểm tra khả năng đọc hiểu: có thể thêm chú thích giải thích quy ước khoảng điểm và đảm bảo mọi trường hợp biên (0.0, 10.0, số âm, >10) đều được kiểm soát tường minh."
    }
  },
  {
    id: "ex03",
    code: "Bài 3",
    title: "Tính tổng các số chẵn từ 1 đến n",
    topic: "Vòng lặp for & Hàm range()",
    curriculumRef: "Chủ đề F – Tin học 10 (Câu lệnh lặp với số lần biết trước)",
    targetError: "Lỗi logic biên hàm range() (Off-by-one)",
    difficulty: "Cơ bản",
    functionName: "tong_so_chan",
    description:
      "Viết hàm <code>tong_so_chan(n)</code> tính và trả về tổng tất cả các số nguyên dương chẵn nhỏ hơn <strong>hoặc bằng</strong> <code>n</code>. Nếu <code>n < 2</code>, hàm trả về <code>0</code>.",
    starterCode: `# Bài 3: Tính tổng các số chẵn từ 1 đến n (bao gồm cả n nếu n chẵn)
def tong_so_chan(n):
    tong = 0
    for i in range(1, n):
        if i % 2 == 0:
            tong = tong + i
    return tong

print("n = 6 ->", tong_so_chan(6))
`,
    testCases: [
      { name: "Test thường: n = 5 (2+4)", type: "normal", args: [5], expected: 6 },
      { name: "Test vùng biên: n = 6 (n chẵn)", type: "boundary", args: [6], expected: 12 },
      { name: "Test vùng biên: n = 2", type: "boundary", args: [2], expected: 2 },
      { name: "Test vùng biên: n = 1", type: "boundary", args: [1], expected: 0 },
      { name: "Test vùng biên: n = -4 (số âm)", type: "boundary", args: [-4], expected: 0 }
    ],
    pedagogicalHints: {
      tier1: {
        conceptTag: "Vòng lặp for và cận trên của hàm range(start, stop)",
        explanation:
          "Chương trình chạy đúng khi `n` là số lẻ (ví dụ `n = 5`), nhưng lại bị thiếu đúng giá trị `n` khi `n` là số chẵn (ví dụ `n = 6` chỉ ra `6` thay vì `12`). Đây là **Lỗi logic lệch 1 đơn vị (off-by-one)** rất thường gặp khi dùng `range()`.",
        socratic:
          "Trong Python, hàm `range(1, 6)` sinh ra dãy gồm những số nào? Số `6` có nằm trong dãy đó không?",
        steps: [
          "Mở tab **Theo dõi biến (Variable Trace)** ở giữa màn hình để xem giá trị cuối cùng mà biến `i` nhận được.",
          "So sánh dãy giá trị `i` sinh ra với yêu cầu đề bài: 'nhỏ hơn hoặc bằng n'."
        ]
      },
      tier2: {
        conceptTag: "Điều chỉnh tham số stop trong range()",
        explanation:
          "Hàm `range(start, stop)` luôn dừng lại ở `stop - 1` (không bao gồm `stop`). Vì vậy khi viết `range(1, n)`, vòng lặp sẽ bỏ sót chính giá trị `n` ở lượt cuối cùng.",
        socratic:
          "Để biến `i` chạy được tới đúng giá trị `n`, tham số thứ hai truyền vào `range(1, ...)` cần thay đổi như thế nào?",
        steps: [
          "Điều chỉnh cận trên trong `range(...)` để bao gồm cả giá trị `n`.",
          "Kiểm tra thêm trường hợp `n = 1` và `n = -4` xem vòng lặp có chạy ổn định không."
        ]
      },
      tier3: {
        conceptTag: "Mã giả duyệt các số chẵn từ 1 đến n",
        explanation:
          "Em hãy đối chiếu thuật toán tổng quát bằng mã giả sau (và có thể nghĩ thêm cách bước nhảy `step = 2` ở bước Hoàn thiện):",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - in các số từ 1 đến 5):\nfor k in range(1, 5 + 1):\n    print(k)`,
        socratic:
          "Ngoài cách tăng cận trên của `range`, em có nhận ra có thể dùng bước nhảy `2` để giảm một nửa số lần lặp không?",
        steps: [
          "Bước 1: Nếu `n < 2` thì trả về `0` ngay (xử lý biên rõ ràng).",
          "Bước 2: Khởi tạo `tong = 0`.",
          "Bước 3: Cho `i` duyệt từ `1` đến `n` (trong Python cận trên của `range` là `n + 1`).",
          "Bước 4: Nếu `i` chia hết cho `2` thì cộng dồn `i` vào `tong`, rồi trả về `tong`."
        ]
      },
      refinementFocus:
        "Sau khi đúng kết quả, có thể tối ưu vòng lặp bằng `range(2, n + 1, 2)` để không cần kiểm tra `if i % 2 == 0` ở mỗi bước, đồng thời kiểm tra biên `n < 2` rõ ràng."
    }
  },
  {
    id: "ex04",
    code: "Bài 4",
    title: "Tìm Ước chung lớn nhất (Ví dụ SGK Tin học 10)",
    topic: "Vòng lặp while & Gỡ lỗi vòng lặp vô hạn",
    curriculumRef: "Bài 30 (KNTT) / Bài 16 (Cánh Diều) – Kiểm thử & Gỡ lỗi",
    targetError: "Lỗi logic gây vòng lặp vô hạn (Infinite Loop)",
    difficulty: "Trung bình",
    functionName: "tim_ucln",
    description:
      "Ví dụ kinh điển trong SGK Tin học 10: Viết hàm <code>tim_ucln(m, n)</code> tìm Ước chung lớn nhất của hai số nguyên dương <code>m</code>, <code>n</code> bằng thuật toán trừ Euclid. Mở rộng hoàn thiện: nếu một trong hai số bằng <code>0</code> (nhưng không đồng thời bằng 0) thì trả về giá trị tuyệt đối của số còn lại; nếu nhận số âm thì lấy trị tuyệt đối <code>abs()</code> trước khi tính.",
    starterCode: `# Bài 4: Tìm ƯCLN bằng thuật toán trừ Euclid (SGK Tin học 10)
def tim_ucln(m, n):
    while m != n:
        if m > n:
            m = m - n
        else:
            n = n - n
    return m

print("ƯCLN(12, 18) =", tim_ucln(12, 18))
`,
    testCases: [
      { name: "Test thường 1: (12, 18)", type: "normal", args: [12, 18], expected: 6 },
      { name: "Test thường 2: (15, 25)", type: "normal", args: [15, 25], expected: 5 },
      { name: "Test thường 3: nguyên tố cùng nhau (7, 13)", type: "normal", args: [7, 13], expected: 1 },
      { name: "Test vùng biên: hai số bằng nhau (9, 9)", type: "boundary", args: [9, 9], expected: 9 },
      { name: "Test vùng biên: có số 0 (0, 8)", type: "boundary", args: [0, 8], expected: 8 },
      { name: "Test vùng biên: có số âm (-12, 18)", type: "boundary", args: [-12, 18], expected: 6 }
    ],
    pedagogicalHints: {
      tier1: {
        conceptTag: "Vòng lặp while, điều kiện dừng & Phương pháp theo dõi biến",
        explanation:
          "Hệ thống đã tự động ngắt chương trình vì phát hiện **vòng lặp vô hạn (Infinite Loop)**: điều kiện `m != n` không bao giờ trở thành `False`. Theo SGK Tin học 10, khi gặp lỗi này em cần dùng **Bảng theo dõi biến (Variable Trace)** hoặc chèn `print()` để xem `m` và `n` thay đổi ra sao qua từng vòng lặp.",
        socratic:
          "Hãy mở tab **Theo dõi biến** ở giữa màn hình: sau lượt lặp đầu tiên với `m = 12, n = 18`, giá trị của `n` biến thành số mấy? Vì sao `m` và `n` sau đó không thể bằng nhau được nữa?",
        steps: [
          "Nhấn sang tab **Theo dõi biến (Variable Trace)** để quan sát giá trị `(m, n)` ở các bước đầu.",
          "Kiểm tra phép gán trong nhánh `else` của vòng lặp `while`."
        ]
      },
      tier2: {
        conceptTag: "Thuật toán trừ Euclid tìm ƯCLN",
        explanation:
          "Trong nhánh `else` (tức khi `n > m`), dòng lệnh hiện tại đang lấy `n` trừ cho chính `n`, làm `n` bị đưa ngay về `0`! Khi `n = 0` thì ở các lượt sau `m > n` luôn đúng nhưng `m - 0` không đổi, dẫn đến lặp mãi mãi.",
        socratic:
          "Theo nguyên lý thuật toán Euclid, khi `n > m` thì ta phải lấy số lớn trừ đi số nào? Ngoài ra, chuyện gì xảy ra nếu ngay từ đầu đề bài truyền vào `m = 0` hoặc số âm?",
        steps: [
          "Sửa lại phép trừ trong nhánh `else` cho đúng với thuật toán Euclid.",
          "Bổ sung xử lý trị tuyệt đối (`abs`) và trường hợp có một số bằng `0` trước khi vào vòng lặp `while`."
        ]
      },
      tier3: {
        conceptTag: "Mã giả thuật toán Euclid hoàn chỉnh (xử lý đủ biên)",
        explanation:
          "Dưới đây là mã giả đầy đủ giúp chương trình vừa thoát lỗi lặp vô hạn vừa đạt tiêu chí xử lý trường hợp biên:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - đếm ngược về 0):\nwhile dem > 0:\n    dem = dem - 1`,
        socratic:
          "Nếu xử lý trường hợp `m == 0` hoặc `n == 0` trước vòng lặp `while`, liệu vòng lặp có còn nguy cơ chạy vô hạn nữa không?",
        steps: [
          "Bước 1 (Chuẩn hóa đầu vào): Chuyển `m` và `n` sang giá trị không âm bằng hàm `abs()`.",
          "Bước 2 (Xử lý biên số 0): Nếu `m == 0` thì trả về `n`; nếu `n == 0` thì trả về `m`.",
          "Bước 3 (Lặp Euclid): Trong khi `m != n`, nếu `m > n` thì giảm `m` đi `n`, ngược lại giảm `n` đi `m`.",
          "Bước 4: Khi vòng lặp kết thúc (`m == n`), trả về `m`."
        ]
      },
      refinementFocus:
        "Sau khi hoàn thành bằng phép trừ, em có thể cân nhắc tối ưu hiệu năng bằng thuật toán Euclid dùng phép chia lấy dư (`%`) để chạy nhanh ngay cả khi `m` và `n` rất lớn (ví dụ 1.000.000 và 1)."
    }
  },
  {
    id: "ex05",
    code: "Bài 5",
    title: "Thống kê điểm cao nhất & số học sinh Giỏi",
    topic: "Kiểu dữ liệu danh sách (list) & Lỗi ngoại lệ IndexError",
    curriculumRef: "Chủ đề F – Tin học 10 (Kiểu dữ liệu danh sách & Bắt lỗi thực thi)",
    targetError: "Lỗi thực thi IndexError & Biên danh sách rỗng",
    difficulty: "Trung bình",
    functionName: "thong_ke_diem",
    description:
      "Viết hàm <code>thong_ke_diem(ds_diem)</code> nhận vào danh sách điểm số của một tổ (ví dụ <code>[7.5, 8.0, 9.5, 6.0]</code>) và trả về một tuple <code>(diem_cao_nhat, so_hs_gioi)</code>, trong đó học sinh Giỏi có điểm <code>>= 8.0</code>. Nếu danh sách rỗng <code>[]</code>, trả về <code>(0, 0)</code>.",
    starterCode: `# Bài 5: Tìm điểm cao nhất và đếm số học sinh đạt loại Giỏi (>= 8.0)
def thong_ke_diem(ds_diem):
    diem_max = ds_diem[0]
    dem_gioi = 0
    for i in range(len(ds_diem) + 1):
        if ds_diem[i] > diem_max:
            diem_max = ds_diem[i]
        if ds_diem[i] >= 8.0:
            dem_gioi += 1
    return (diem_max, dem_gioi)

print(thong_ke_diem([7.5, 8.0, 9.5, 6.0]))
`,
    testCases: [
      { name: "Test thường 1", type: "normal", args: [[7.5, 8.0, 9.5, 6.0]], expected: [9.5, 2] },
      { name: "Test thường 2: không ai giỏi", type: "normal", args: [[5.0, 6.5, 7.9]], expected: [7.9, 0] },
      { name: "Test vùng biên: danh sách 1 phần tử", type: "boundary", args: [[8.0]], expected: [8.0, 1] },
      { name: "Test vùng biên: danh sách rỗng []", type: "boundary", args: [[]], expected: [0, 0] }
    ],
    pedagogicalHints: {
      tier1: {
        conceptTag: "Chỉ số danh sách (List Indexing) & Lỗi thực thi IndexError",
        explanation:
          "Python báo **Lỗi ngoại lệ/thực thi (`IndexError: list index out of range`)** — nghĩa là chương trình đang cố truy cập một vị trí chỉ số nằm ngoài phạm vi tồn tại của danh sách `ds_diem`.",
        socratic:
          "Một danh sách có `N` phần tử trong Python được đánh chỉ số từ `0` đến mấy? Khi dùng `range(len(ds_diem) + 1)`, giá trị cuối cùng của `i` là bao nhiêu?",
        steps: [
          "Đọc dòng bị báo `IndexError` trong khung kết quả.",
          "Kiểm tra cả hai vị trí có thể gây `IndexError`: vòng lặp `for i in range(...)` và câu lệnh `ds_diem[0]` khi danh sách rỗng."
        ]
      },
      tier2: {
        conceptTag: "Duyệt danh sách an toàn & Kiểm tra danh sách rỗng",
        explanation:
          "Chương trình gặp 2 nguyên nhân gây `IndexError`: (1) `range(len(ds_diem) + 1)` khiến `i` chạm tới `len(ds_diem)` — vượt quá chỉ số cuối `len(ds_diem) - 1`; (2) Nếu `ds_diem` là danh sách rỗng `[]`, ngay dòng `ds_diem[0]` đầu hàm cũng sẽ gây lỗi ngay lập tức.",
        socratic:
          "Em cần kiểm tra điều kiện gì ngay đầu hàm trước khi lấy `ds_diem[0]`? Và thay vì duyệt theo chỉ số `i`, Python có cách duyệt trực tiếp từng phần tử `for diem in ds_diem:` để tránh hẳn lỗi sai chỉ số không?",
        steps: [
          "Thêm kiểm tra `if len(ds_diem) == 0:` (hoặc `if not ds_diem:`) ở đầu hàm để trả về `(0, 0)`.",
          "Sửa lại phạm vi `range(len(ds_diem))` hoặc chuyển sang duyệt trực tiếp phần tử."
        ]
      },
      tier3: {
        conceptTag: "Mã giả thống kê danh sách an toàn không vượt chỉ số",
        explanation:
          "Tham khảo cấu trúc xử lý an toàn bằng mã giả sau để tự chỉnh sửa chương trình:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - duyệt danh sách tên):\nfor ten in ["An", "Binh"]:\n    print(ten)`,
        socratic:
          "Theo em, giữa việc dùng `for i in range(len(ds_diem)):` và `for diem in ds_diem:`, cách nào giúp code gọn hơn và ít có nguy cơ gây `IndexError` hơn?",
        steps: [
          "Bước 1 (Kiểm tra biên rỗng): Nếu danh sách `ds_diem` không có phần tử nào → trả về `(0, 0)`.",
          "Bước 2 (Khởi tạo): Gán `diem_max` bằng phần tử đầu tiên, `dem_gioi = 0`.",
          "Bước 3 (Duyệt hợp lệ): Duyệt từng điểm `d` trong `ds_diem` (hoặc `i` từ `0` đến `len(ds_diem) - 1`).",
          "Bước 4 (Cập nhật): Nếu `d > diem_max` cập nhật `diem_max`; nếu `d >= 8.0` tăng `dem_gioi` thêm 1.",
          "Bước 5: Trả về bộ giá trị `(diem_max, dem_gioi)`."
        ]
      },
      refinementFocus:
        "Hoàn thiện chương trình theo phong cách Pythonic: duyệt trực tiếp `for diem in ds_diem:` thay vì dùng chỉ số `i`, đặt tên biến rõ nghĩa và có chú thích giải thích dữ liệu trả về."
    }
  },
  {
    id: "ex06",
    code: "Bài 6",
    title: "Chuẩn hóa họ tên học sinh (Hoàn thiện chương trình)",
    topic: "Xâu ký tự (str), Hàm (def) & Hoàn thiện chương trình",
    curriculumRef: "Chủ đề F – Tin học 10 (Xử lý xâu ký tự & Thiết kế hàm)",
    targetError: "Lỗi logic xử lý xâu & Hoàn thiện trường hợp biên",
    difficulty: "Nâng cao nhẹ",
    functionName: "chuan_hoa_ten",
    description:
      "Viết hàm <code>chuan_hoa_ten(ho_ten)</code> nhận vào một xâu họ tên chưa chuẩn và trả về xâu đã chuẩn hóa: <strong>xóa bỏ khoảng trắng thừa</strong> ở đầu, cuối và giữa các từ (chỉ còn 1 dấu cách giữa hai từ); <strong>viết hoa chữ cái đầu mỗi từ</strong>, các chữ cái còn lại viết thường. Nếu xâu rỗng hoặc chỉ gồm khoảng trắng, trả về <code>\"\"</code>.",
    starterCode: `# Bài 6: Chuẩn hóa họ tên học sinh
def chuan_hoa_ten(ho_ten):
    cac_tu = ho_ten.split(" ")
    ket_qua = ""
    for tu in cac_tu:
        tu_chuan = tu[0].upper() + tu[1:]
        ket_qua = ket_qua + tu_chuan + " "
    return ket_qua

print("Mẫu:", repr(chuan_hoa_ten("nguyen van an")))
`,
    testCases: [
      { name: "Test thường: viết thường chuẩn", type: "normal", args: ["nguyen van an"], expected: "Nguyen Van An" },
      { name: "Test thường: lẫn chữ HOA/thường", type: "normal", args: ["tRan tHI bIcH"], expected: "Tran Thi Bich" },
      { name: "Test vùng biên: dư nhiều dấu cách", type: "boundary", args: ["   le   van   cuong  "], expected: "Le Van Cuong" },
      { name: "Test vùng biên: xâu rỗng", type: "boundary", args: [""], expected: "" },
      { name: "Test vùng biên: chỉ có dấu cách", type: "boundary", args: ["     "], expected: "" }
    ],
    pedagogicalHints: {
      tier1: {
        conceptTag: "Hàm xử lý xâu ký tự split(), join(), lower(), upper()",
        explanation:
          "Chương trình gặp đồng thời **3 vấn đề nhỏ**: (1) Kết quả luôn bị dư một dấu cách ở cuối xâu; (2) Các ký tự phía sau chữ cái đầu chưa được chuyển về chữ thường; (3) Khi có nhiều dấu cách liên tiếp hoặc xâu rỗng, `split(\" \")` tạo ra phần tử rỗng `\"\"` khiến `tu[0]` gây ra lỗi `IndexError`!",
        socratic:
          "Trong Python, sự khác nhau giữa `ho_ten.split(\" \")` (có truyền dấu cách) và `ho_ten.split()` (không truyền tham số) là gì khi xâu có nhiều khoảng trắng thừa?",
        steps: [
          "So sánh đầu ra `repr(...)` của hàm với kết quả mong đợi ở từng test case.",
          "Kiểm tra xem `tu[1:]` đã được chuyển thành chữ thường chưa, và tại sao `split(\" \")` lại gây lỗi khi có 2 dấu cách liền nhau."
        ]
      },
      tier2: {
        conceptTag: "Tách từ an toàn với split() và ghép từ với ' '.join()",
        explanation:
          "Khi gọi `ho_ten.split()` không có đối số, Python tự động loại bỏ toàn bộ khoảng trắng thừa ở đầu, cuối và giữa các từ (và trả về danh sách rỗng `[]` nếu xâu toàn khoảng trắng). Ngoài ra, phép ghép `\" \".join(danh_sach_tu)` sẽ không bao giờ để dư dấu cách ở cuối!",
        socratic:
          "Nếu mỗi từ đã tách không rỗng, em dùng phương thức nào của xâu để chuyển phần còn lại `tu[1:]` về chữ thường (hoặc chuẩn hóa cả từ cùng lúc)?",
        steps: [
          "Thay `ho_ten.split(\" \")` bằng `ho_ten.split()`.",
          "Chuyển phần còn lại của từ về chữ thường (hoặc dùng phương thức `capitalize()`).",
          "Lưu các từ đã chuẩn vào danh sách và nối bằng `\" \".join(...)`."
        ]
      },
      tier3: {
        conceptTag: "Mã giả chuẩn hóa xâu họ tên gọn sạch",
        explanation:
          "Đối chiếu giải thuật hoàn chỉnh 3 bước bằng mã giả dưới đây để hoàn thiện hàm của em:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - tách và nối từ):\nds_tu = "tin   hoc  10".split()\nprint("-".join(ds_tu))`,
        socratic:
          "Khi áp dụng 3 bước dưới đây với đầu vào là `\"     \"`, danh sách `cac_tu` có bao nhiêu phần tử và `\" \".join(...)` sẽ trả về gì?",
        steps: [
          "Bước 1: Dùng `ho_ten.split()` để tách các từ hợp lệ và tự động loại bỏ mọi khoảng trắng thừa.",
          "Bước 2: Tạo danh sách mới `tu_da_chuan`, với mỗi `tu` trong `cac_tu`, chuẩn hóa chữ đầu viết hoa + phần sau viết thường (`tu[0].upper() + tu[1:].lower()` hoặc `tu.capitalize()`).",
          "Bước 3: Ghép các từ trong `tu_da_chuan` lại với đúng một dấu cách ở giữa bằng `\" \".join(tu_da_chuan)` và trả về kết quả."
        ]
      },
      refinementFocus:
        "Kiểm tra tính súc tích & chuẩn PEP 8: có thể viết docstring mô tả chức năng hàm, đặt tên biến tiếng Việt không dấu dễ hiểu và tránh nối xâu ký tự thủ công gây dư khoảng trắng cuối."
    }
  }
];
