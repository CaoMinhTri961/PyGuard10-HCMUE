/**
 * Ngân hàng 6 bài tập sửa lỗi và hoàn thiện chương trình Python
 * Bám sát Chương trình GDPT 2018 - Môn Tin học lớp 10 (Chủ đề F)
 */

export const EXERCISES = [
  {
    id: "ex01",
    code: "Bài 1",
    title: "Tính điểm trung bình môn Tin học",
    shortTitle: "Điểm trung bình",
    topic: "Biến, biểu thức, vào/ra",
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
      // Loại lỗi mà kịch bản Tầng 1-2 nói tới; lỗi khác dùng hướng dẫn chung trong guardrails.js
      errorTypes: ["WrongAnswer"],
      tier1: {
        conceptTag: "Thứ tự ưu tiên của phép toán",
        explanation:
          "Chương trình chạy được nhưng kết quả lệch so với mong đợi. Đây là **lỗi logic**: Python không báo đỏ vì câu lệnh vẫn đúng cú pháp. Khu vực cần xem là dòng tính `dtb`.",
        socratic:
          "Với ba điểm 10, 10 và 10, em tính tay được bao nhiêu? Chương trình trả về bao nhiêu?",
        steps: [
          "So cột Mong đợi và Thực tế ở bảng Kiểm thử.",
          "Chép biểu thức tính `dtb` ra giấy, đúng như đang viết trong mã."
        ]
      },
      tier2: {
        conceptTag: "Thứ tự ưu tiên của phép toán",
        explanation:
          "Hãy đóng vai Python và tính biểu thức của `dtb` từng phép một, theo đúng thứ tự ưu tiên của các phép toán.",
        socratic:
          "Phép toán nào được thực hiện trước tiên? Số 6 đang chia cho phần nào của biểu thức?",
        steps: [
          "Ghi kết quả sau mỗi phép tính với dữ liệu của phản ví dụ.",
          "So với cách em tính trên giấy: hai cách bắt đầu khác nhau từ phép nào?"
        ]
      },
      tier3: {
        conceptTag: "Biểu thức tính trung bình có hệ số",
        explanation:
          "Trung bình có hệ số bằng **tổng các điểm đã nhân hệ số** chia cho **tổng các hệ số**. Dấu ngoặc tròn dùng để đổi thứ tự thực hiện phép toán. Mã giả:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - tính chu vi hình chữ nhật):\ndef chu_vi(dai, rong):\n    return (dai + rong) * 2`,
        socratic:
          "Bước nào trong mã giả đang khác với chương trình của em?",
        steps: [
          "Nếu có điểm nằm ngoài đoạn từ 0 đến 10 thì trả về -1.",
          "Cộng ba điểm đã nhân hệ số để được một tổng.",
          "Lấy cả tổng đó chia cho tổng các hệ số.",
          "Làm tròn đến 1 chữ số thập phân rồi trả về."
        ]
      },
      refinementFocus:
        "Kiểm tra xem có thể viết điều kiện hợp lệ gọn hơn bằng phép so sánh liên tiếp (`0 <= diem <= 10`) hoặc dùng biến trung gian rõ nghĩa kèm chú thích ngắn gọn hay không."
    }
  },
  {
    id: "ex02",
    code: "Bài 2",
    title: "Xếp loại học lực theo điểm trung bình",
    shortTitle: "Xếp loại học lực",
    topic: "Câu lệnh rẽ nhánh if/elif/else",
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
      // Loại lỗi mà kịch bản Tầng 1-2 nói tới; lỗi khác dùng hướng dẫn chung trong guardrails.js
      errorTypes: ["WrongAnswer"],
      tier1: {
        conceptTag: "Kiểm thử vùng biên",
        explanation:
          "Chương trình đúng với các điểm nằm giữa khoảng nhưng sai ở một số giá trị đặc biệt. Đây là **lỗi logic ở vùng biên**. Khu vực cần xem là các điều kiện của câu lệnh rẽ nhánh.",
        socratic:
          "Các điểm bị sai nằm ở vị trí nào so với các mốc xếp loại trong đề bài?",
        steps: [
          "Đánh dấu các dòng Sai trong bảng Kiểm thử.",
          "Đọc lại đề bài: mỗi mốc điểm thuộc về mức xếp loại nào?"
        ]
      },
      tier2: {
        conceptTag: "Giá trị đúng, sai của điều kiện",
        explanation:
          "Hãy đi qua từng điều kiện từ trên xuống với đầu vào của phản ví dụ và ghi Đúng hoặc Sai bên cạnh.",
        socratic:
          "Với đầu vào đó, điều kiện đầu tiên cho kết quả đúng hay sai? Chương trình đi vào nhánh nào, còn đề bài muốn nhánh nào?",
        steps: [
          "Ghi Đúng hoặc Sai cho từng điều kiện, dừng ở điều kiện đúng đầu tiên.",
          "Làm lại với một điểm nằm ngoài đoạn từ 0 đến 10."
        ]
      },
      tier3: {
        conceptTag: "Thứ tự các nhánh trong câu lệnh rẽ nhánh",
        explanation:
          "Python kiểm tra điều kiện từ trên xuống và chỉ thực hiện **nhánh đúng đầu tiên**, nên thứ tự các nhánh quan trọng. Mã giả:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - phân loại nhiệt độ):\nif nhiet_do >= 37.5:\n    print("Sốt")`,
        socratic:
          "Chương trình của em thiếu nhánh nào, và điều kiện nào khác với mã giả?",
        steps: [
          "Nếu điểm nhỏ hơn 0 hoặc lớn hơn 10 thì trả về \"Không hợp lệ\".",
          "Ngược lại, nếu điểm lớn hơn hoặc bằng 8.0 thì trả về \"Giỏi\".",
          "Ngược lại, nếu điểm lớn hơn hoặc bằng 6.5 thì trả về \"Khá\".",
          "Ngược lại, nếu điểm lớn hơn hoặc bằng 5.0 thì trả về \"Trung bình\".",
          "Các trường hợp còn lại trả về \"Yếu\"."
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
    shortTitle: "Tổng số chẵn",
    topic: "Câu lệnh lặp for và hàm range()",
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
      // Loại lỗi mà kịch bản Tầng 1-2 nói tới; lỗi khác dùng hướng dẫn chung trong guardrails.js
      errorTypes: ["WrongAnswer"],
      tier1: {
        conceptTag: "Câu lệnh lặp với số lần biết trước",
        explanation:
          "Chương trình đúng với một số giá trị `n` nhưng thiếu với các giá trị khác. Đây là **lỗi logic**. Khu vực cần xem là câu lệnh lặp.",
        socratic:
          "Những giá trị `n` cho kết quả sai có đặc điểm gì chung?",
        steps: [
          "So cột Mong đợi và Thực tế: kết quả bị thiếu bao nhiêu?",
          "Đọc lại đề bài, chú ý cụm từ \"nhỏ hơn hoặc bằng\"."
        ]
      },
      tier2: {
        conceptTag: "Dãy số do hàm range() tạo ra",
        explanation:
          "Mở bảng Theo dõi biến và ghi lại lần lượt các giá trị mà biến `i` nhận được.",
        socratic:
          "Giá trị cuối cùng của `i` là bao nhiêu? Đề bài cần `i` đi tới đâu?",
        steps: [
          "Viết dãy giá trị của `i` ra giấy.",
          "Khoanh những số chẵn đề bài yêu cầu mà dãy chưa có."
        ]
      },
      tier3: {
        conceptTag: "Cận trên của hàm range()",
        explanation:
          "Hàm `range(đầu, cuối)` tạo dãy số bắt đầu từ `đầu` và **dừng trước** `cuối`, nên bản thân `cuối` không nằm trong dãy. Mã giả:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - in các số từ 1 đến 5):\nfor k in range(1, 5 + 1):\n    print(k)`,
        socratic:
          "Muốn dãy có cả `n` thì giá trị `cuối` phải là số nào?",
        steps: [
          "Đặt tổng bằng 0.",
          "Cho `i` đi từ 1 đến hết `n`, kể cả `n`.",
          "Nếu `i` chia hết cho 2 thì cộng `i` vào tổng.",
          "Hết câu lệnh lặp thì trả về tổng."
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
    shortTitle: "Ước chung lớn nhất",
    topic: "Câu lệnh lặp while",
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
      // Loại lỗi mà kịch bản Tầng 1-2 nói tới; lỗi khác dùng hướng dẫn chung trong guardrails.js
      errorTypes: ["InfiniteLoopError"],
      tier1: {
        conceptTag: "Câu lệnh lặp với số lần chưa biết trước",
        explanation:
          "Hệ thống đã dừng chương trình vì nghi có **vòng lặp vô hạn**: điều kiện của câu lệnh `while` luôn đúng nên chương trình không kết thúc.",
        socratic:
          "Câu lệnh `while` của em dừng lại khi `m` và `n` thế nào với nhau?",
        steps: [
          "Mở Theo dõi biến và xem `m`, `n` thay đổi ra sao ở vài bước đầu.",
          "Tìm bước mà từ đó `m` và `n` thôi thay đổi."
        ]
      },
      tier2: {
        conceptTag: "Theo dõi biến trong câu lệnh lặp",
        explanation:
          "Thuật toán trừ Euclid làm hai số nhỏ dần cho đến khi bằng nhau. Hãy nhẩm từng lượt lặp với phản ví dụ và so với bảng Theo dõi biến.",
        socratic:
          "Sau lượt lặp đầu tiên, theo thuật toán thì `m` và `n` phải bằng bao nhiêu? Trong bảng, chúng bằng bao nhiêu?",
        steps: [
          "Lập bảng hai cột `m`, `n` và tính tay ba lượt đầu.",
          "Tìm dòng lệnh làm giá trị khác với bảng tính tay.",
          "Nghĩ thêm: nếu ngay từ đầu có một số bằng 0 hoặc số âm thì sao?"
        ]
      },
      tier3: {
        conceptTag: "Thuật toán trừ Euclid",
        explanation:
          "Ở mỗi lượt lặp, lấy **số lớn trừ số nhỏ** và giữ nguyên số nhỏ. Hai số bằng nhau thì đó là ước chung lớn nhất. Số 0 và số âm cần xử lý trước khi lặp. Mã giả:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - đếm ngược về 0):\nwhile dem > 0:\n    dem = dem - 1`,
        socratic:
          "Bước nào của mã giả chưa có trong chương trình của em?",
        steps: [
          "Đổi `m` và `n` thành giá trị tuyệt đối của chúng.",
          "Nếu một số bằng 0 thì trả về số còn lại.",
          "Trong khi hai số khác nhau: lấy số lớn trừ đi số nhỏ, gán kết quả cho số lớn.",
          "Khi hai số bằng nhau thì trả về một trong hai số."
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
    shortTitle: "Thống kê điểm",
    topic: "Kiểu dữ liệu danh sách (list)",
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
      // Loại lỗi mà kịch bản Tầng 1-2 nói tới; lỗi khác dùng hướng dẫn chung trong guardrails.js
      errorTypes: ["IndexError"],
      tier1: {
        conceptTag: "Chỉ số của danh sách",
        explanation:
          "**IndexError** nghĩa là chương trình lấy một phần tử ở chỉ số không tồn tại trong danh sách `ds_diem`.",
        socratic:
          "Dòng bị báo lỗi lấy phần tử ở chỉ số nào? Danh sách lúc đó có bao nhiêu phần tử?",
        steps: [
          "Đọc dòng cuối của thông báo lỗi rồi tới số dòng.",
          "Xem trường hợp kiểm thử nào gây ra lỗi."
        ]
      },
      tier2: {
        conceptTag: "Phạm vi hợp lệ của chỉ số",
        explanation:
          "Viết danh sách của phản ví dụ ra giấy, ghi chỉ số bên dưới từng phần tử, rồi đi theo từng lượt lặp.",
        socratic:
          "Chỉ số lớn nhất hợp lệ là mấy? Biến `i` đi tới giá trị nào? Nếu danh sách không có phần tử nào thì dòng đầu tiên của hàm lấy gì?",
        steps: [
          "Đánh dấu lượt lặp mà `i` vượt khỏi danh sách.",
          "Chạy tay chương trình với danh sách rỗng, bắt đầu từ dòng đầu tiên của hàm."
        ]
      },
      tier3: {
        conceptTag: "Duyệt danh sách",
        explanation:
          "Danh sách có N phần tử thì chỉ số chạy **từ 0 đến N - 1**. Danh sách rỗng không có phần tử nào, kể cả ở chỉ số 0. Mã giả:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - duyệt danh sách tên):\nfor ten in ["An", "Binh"]:\n    print(ten)`,
        socratic:
          "Chương trình của em đã làm bước đầu tiên của mã giả chưa?",
        steps: [
          "Nếu danh sách rỗng thì trả về cặp giá trị 0 và 0.",
          "Lấy phần tử đầu tiên làm điểm cao nhất tạm thời, đặt số học sinh Giỏi bằng 0.",
          "Duyệt lần lượt từng điểm trong danh sách, không vượt quá phần tử cuối.",
          "Điểm nào lớn hơn điểm cao nhất tạm thời thì cập nhật; điểm nào từ 8.0 trở lên thì tăng số học sinh Giỏi thêm 1.",
          "Trả về điểm cao nhất và số học sinh Giỏi."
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
    shortTitle: "Chuẩn hóa họ tên",
    topic: "Xâu ký tự (str) và hàm (def)",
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
      // Loại lỗi mà kịch bản Tầng 1-2 nói tới; lỗi khác dùng hướng dẫn chung trong guardrails.js
      errorTypes: ["IndexError"],
      tier1: {
        conceptTag: "Tách xâu ký tự",
        explanation:
          "**IndexError** nghĩa là chương trình lấy một ký tự ở vị trí không tồn tại. Khu vực cần xem là dòng lấy chữ cái đầu của mỗi từ.",
        socratic:
          "Những họ tên nào gây ra lỗi? Chúng khác gì với các họ tên không gây lỗi?",
        steps: [
          "Xem trường hợp kiểm thử nào báo lỗi IndexError và trường hợp nào chỉ trả về sai kết quả.",
          "Mở Theo dõi biến để xem danh sách `cac_tu` gồm những gì."
        ]
      },
      tier2: {
        conceptTag: "Phần tử rỗng sau khi tách xâu",
        explanation:
          "Mở bảng Theo dõi biến với phản ví dụ và đếm số phần tử của `cac_tu`.",
        socratic:
          "`cac_tu` có bao nhiêu phần tử, và có đúng bằng số từ em nhìn thấy không? Phần tử thừa trông như thế nào?",
        steps: [
          "Viết từng phần tử của `cac_tu` ra giấy.",
          "Với phần tử lạ, thử trả lời: ký tự đầu tiên của nó là gì?"
        ]
      },
      tier3: {
        conceptTag: "Tách, chuẩn hóa và ghép xâu ký tự",
        explanation:
          "Khi có nhiều dấu cách liền nhau, tách theo đúng một dấu cách sẽ tạo ra **xâu rỗng**. Phương thức `split` gọi không kèm đối số sẽ bỏ qua mọi khoảng trắng thừa. Mã giả:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - tách và nối từ):\nds_tu = "tin   hoc  10".split()\nprint("-".join(ds_tu))`,
        socratic:
          "Với xâu chỉ toàn dấu cách, sau bước đầu tiên danh sách có mấy phần tử?",
        steps: [
          "Tách họ tên thành danh sách các từ, bỏ hết khoảng trắng thừa.",
          "Với mỗi từ: viết hoa chữ cái đầu, viết thường các chữ còn lại.",
          "Ghép các từ lại, giữa hai từ có đúng một dấu cách và không có dấu cách ở cuối.",
          "Trả về xâu vừa ghép."
        ]
      },
      refinementFocus:
        "Kiểm tra tính súc tích & chuẩn PEP 8: có thể viết docstring mô tả chức năng hàm, đặt tên biến tiếng Việt không dấu dễ hiểu và tránh nối xâu ký tự thủ công gây dư khoảng trắng cuối."
    }
  }
];
