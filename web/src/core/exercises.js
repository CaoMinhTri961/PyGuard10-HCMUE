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
          "Chương trình đã thực thi nhưng giá trị trả về chưa khớp với kết quả mong đợi. Đây là **lỗi logic**: câu lệnh đúng cú pháp nên Python không báo lỗi. Khu vực cần kiểm tra là biểu thức tính biến `dtb`.",
        socratic:
          "Với bộ dữ liệu đầu vào 10, 10, 10, kết quả tính theo công thức đề bài khác với giá trị thực tế của chương trình bao nhiêu đơn vị?",
        steps: [
          "Đối chiếu cột Mong đợi và cột Thực tế trong Bảng kiểm thử ở trên.",
          "Viết lại biểu thức tính `dtb` ra giấy theo đúng thứ tự các phép toán đang có trong chương trình."
        ]
      },
      tier2: {
        conceptTag: "Thứ tự ưu tiên của phép toán",
        explanation:
          "Hãy tính tay biểu thức `dtb` theo đúng thứ tự ưu tiên của các phép toán trong Python (phép nhân và phép chia được thực hiện trước phép cộng).",
        socratic:
          "Trong biểu thức `dtb` hiện tại, thành phần nào đang được chia cho 6?",
        steps: [
          "Thay bộ dữ liệu của phản ví dụ vào biểu thức `dtb` và tính giá trị sau từng phép toán.",
          "Xác định phép toán đầu tiên khiến kết quả tính theo chương trình lệch khỏi công thức đề bài."
        ]
      },
      tier3: {
        conceptTag: "Biểu thức tính trung bình có hệ số",
        explanation:
          "Điểm trung bình có hệ số bằng **tổng các điểm đã nhân hệ số** chia cho **tổng các hệ số**. Trong Python, dấu ngoặc tròn được dùng để ưu tiên thực hiện phép cộng trước phép chia. Đối chiếu với mã giả dưới đây:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - tính chu vi hình chữ nhật):\ndef chu_vi(dai, rong):\n    return (dai + rong) * 2`,
        socratic:
          "Bước nào trong mã giả trên đang khác với biểu thức tính `dtb` trong chương trình của em?",
        steps: [
          "Nếu có điểm nằm ngoài đoạn từ 0 đến 10 thì trả về -1.",
          "Tính tổng ba điểm đã nhân với hệ số tương ứng.",
          "Lấy toàn bộ tổng đó chia cho tổng các hệ số.",
          "Làm tròn kết quả đến 1 chữ số thập phân rồi trả về."
        ]
      },
      refinementFocus:
        "Kiểm tra xem có thể viết điều kiện hợp lệ gọn hơn bằng phép so sánh liên tiếp (`0 <= diem <= 10`) hoặc dùng biến trung gian rõ nghĩa kèm chú thích ngắn gọn."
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
      errorTypes: ["WrongAnswer"],
      tier1: {
        conceptTag: "Kiểm thử vùng biên",
        explanation:
          "Chương trình cho kết quả đúng với các điểm nằm giữa khoảng nhưng sai ở các mốc ranh giới và giá trị ngoài miền cho phép. Đây là **lỗi logic vùng biên** tại các điều kiện của câu lệnh rẽ nhánh.",
        socratic:
          "Các giá trị đầu vào bị báo Sai trong Bảng kiểm thử có vị trí như thế nào so với các mốc xếp loại của đề bài?",
        steps: [
          "Quan sát các dòng có nhãn Vùng biên bị báo Sai trong Bảng kiểm thử.",
          "Đối chiếu từng mốc điểm trong đề bài để xác định mức xếp loại tương ứng."
        ]
      },
      tier2: {
        conceptTag: "Giá trị đúng, sai của điều kiện",
        explanation:
          "Hãy kiểm tra lần lượt từng điều kiện rẽ nhánh từ trên xuống dưới với giá trị đầu vào của phản ví dụ và ghi nhận giá trị Đúng hoặc Sai của mỗi điều kiện.",
        socratic:
          "Với giá trị đầu vào của phản ví dụ, chương trình đi vào nhánh nào và nhánh đó khác với yêu cầu đề bài ở điểm nào?",
        steps: [
          "Xét từng điều kiện từ trên xuống, dừng lại ở điều kiện đúng đầu tiên.",
          "Thực hiện tương tự với một điểm nằm ngoài đoạn từ 0 đến 10 (ví dụ 10.5)."
        ]
      },
      tier3: {
        conceptTag: "Thứ tự các nhánh trong câu lệnh rẽ nhánh",
        explanation:
          "Python kiểm tra các điều kiện rẽ nhánh từ trên xuống và chỉ thực hiện **nhánh đúng đầu tiên**, do đó cần đặt điều kiện kiểm tra miền hợp lệ trước các nhánh xếp loại. Đối chiếu với mã giả dưới đây:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - phân loại nhiệt độ):\nif nhiet_do >= 37.5:\n    print("Sốt")`,
        socratic:
          "Chương trình của em đang thiếu nhánh nào hoặc có điều kiện nào chưa khớp với mã giả?",
        steps: [
          "Nếu điểm nhỏ hơn 0 hoặc lớn hơn 10 thì trả về \"Không hợp lệ\".",
          "Ngược lại, nếu điểm lớn hơn hoặc bằng 8.0 thì trả về \"Giỏi\".",
          "Ngược lại, nếu điểm lớn hơn hoặc bằng 6.5 thì trả về \"Khá\".",
          "Ngược lại, nếu điểm lớn hơn hoặc bằng 5.0 thì trả về \"Trung bình\".",
          "Các trường hợp còn lại trả về \"Yếu\"."
        ]
      },
      refinementFocus:
        "Kiểm tra tính dễ đọc: có thể bổ sung chú thích ngắn giải thích quy ước các khoảng điểm và đảm bảo mọi trường hợp biên (0.0, 10.0, số âm, lớn hơn 10) đều được kiểm soát tường minh."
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
      errorTypes: ["WrongAnswer"],
      tier1: {
        conceptTag: "Câu lệnh lặp với số lần biết trước",
        explanation:
          "Chương trình trả về đúng kết quả với một số giá trị `n` nhưng bị thiếu với các giá trị khác. Đây là **lỗi logic** nằm tại phạm vi duyệt của câu lệnh lặp `for`.",
        socratic:
          "Các giá trị `n` bị báo Sai trong Bảng kiểm thử có đặc điểm chung là gì?",
        steps: [
          "So sánh cột Mong đợi và cột Thực tế trong Bảng kiểm thử để xác định giá trị bị thiếu.",
          "Đọc lại yêu cầu đề bài, đặc biệt chú ý cụm từ \"nhỏ hơn hoặc bằng\"."
        ]
      },
      tier2: {
        conceptTag: "Dãy số do hàm range() tạo ra",
        explanation:
          "Hãy mở công cụ Theo dõi biến với phản ví dụ bên dưới và ghi lại lần lượt các giá trị mà biến `i` nhận qua từng bước lặp.",
        socratic:
          "Giá trị lớn nhất mà biến `i` nhận được trong câu lệnh lặp là bao nhiêu so với giá trị `n` của đề bài?",
        steps: [
          "Bấm nút Theo dõi biến với trường hợp này và bấm Sau qua từng bước để ghi lại dãy giá trị của `i`.",
          "Xác định số chẵn thuộc yêu cầu đề bài nhưng chưa xuất hiện trong dãy giá trị của `i`."
        ]
      },
      tier3: {
        conceptTag: "Cận trên của hàm range()",
        explanation:
          "Hàm `range(start, stop)` sinh dãy số nguyên bắt đầu từ `start` và kết thúc tại `stop - 1` (không bao gồm `stop`). Đối chiếu với mã giả dưới đây:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - in các số từ 1 đến 5):\nfor k in range(1, 5 + 1):\n    print(k)`,
        socratic:
          "Để dãy giá trị của `i` bao gồm cả `n`, giá trị cận trên truyền vào hàm `range` cần bằng bao nhiêu?",
        steps: [
          "Khởi tạo biến tổng bằng 0.",
          "Cho `i` duyệt từ 1 đến hết `n` (bao gồm cả `n`).",
          "Nếu `i` chia hết cho 2 thì cộng `i` vào tổng.",
          "Sau khi kết thúc câu lệnh lặp, trả về giá trị tổng."
        ]
      },
      refinementFocus:
        "Sau khi đạt kết quả chính xác, có thể tối ưu câu lệnh lặp bằng `range(2, n + 1, 2)` để không cần kiểm tra `if i % 2 == 0` ở mỗi bước lặp."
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
      errorTypes: ["InfiniteLoopError"],
      tier1: {
        conceptTag: "Câu lệnh lặp với số lần chưa biết trước",
        explanation:
          "Hệ thống đã dừng thực thi do phát hiện **vòng lặp vô hạn**: điều kiện của câu lệnh lặp `while` luôn đúng nên chương trình không thể kết thúc.",
        socratic:
          "Điều kiện của câu lệnh `while` chỉ dừng lại khi mối quan hệ giữa `m` và `n` thỏa mãn điều gì?",
        steps: [
          "Mở công cụ Theo dõi biến ở thanh dưới bảng mã và quan sát giá trị `m`, `n` trong vài bước lặp đầu tiên.",
          "Xác định bước lặp mà từ đó giá trị `m` và `n` không còn tiến gần tới nhau."
        ]
      },
      tier2: {
        conceptTag: "Theo dõi biến trong câu lệnh lặp",
        explanation:
          "Thuật toán trừ Euclid giảm dần số lớn hơn bằng cách trừ đi số nhỏ hơn cho đến khi hai số bằng nhau. Hãy tính tay ba lượt lặp đầu tiên với phản ví dụ rồi đối chiếu với công cụ Theo dõi biến.",
        socratic:
          "Sau lượt lặp đầu tiên với phản ví dụ, giá trị thực tế của `m` và `n` trong Theo dõi biến khác với kết quả tính tay ở dòng lệnh nào?",
        steps: [
          "Lập bảng hai cột `m`, `n` và tính tay ba lượt lặp đầu tiên theo thuật toán Euclid.",
          "Bấm nút Theo dõi biến với trường hợp này để tìm dòng lệnh làm giá trị `m` hoặc `n` lệch khỏi bảng tính tay."
        ]
      },
      tier3: {
        conceptTag: "Thuật toán trừ Euclid",
        explanation:
          "Ở mỗi lượt lặp của thuật toán trừ Euclid, ta lấy **số lớn trừ số nhỏ** và cập nhật lại số lớn; trước khi lặp cần xử lý số âm và trường hợp có một số bằng 0. Đối chiếu với mã giả dưới đây:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - đếm ngược về 0):\nwhile dem > 0:\n    dem = dem - 1`,
        socratic:
          "Bước nào trong mã giả trên chưa được thực hiện đúng trong chương trình của em?",
        steps: [
          "Đổi `m` và `n` sang giá trị tuyệt đối của chúng.",
          "Nếu một số bằng 0 thì trả về số còn lại.",
          "Trong khi hai số khác nhau: lấy số lớn trừ đi số nhỏ, gán kết quả cho số lớn.",
          "Khi hai số bằng nhau thì trả về một trong hai số."
        ]
      },
      refinementFocus:
        "Sau khi hoàn thành bằng phép trừ, có thể tối ưu tốc độ thực thi bằng thuật toán Euclid dùng phép chia lấy dư (`%`) để xử lý nhanh ngay cả khi `m` và `n` rất lớn."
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
      errorTypes: ["IndexError"],
      tier1: {
        conceptTag: "Chỉ số của danh sách",
        explanation:
          "Lỗi **IndexError** xảy ra khi chương trình truy cập một phần tử theo chỉ số vượt ngoài phạm vi hợp lệ của danh sách `ds_diem`.",
        socratic:
          "Dòng lệnh bị tô đỏ đang truy cập phần tử của danh sách `ds_diem` tại chỉ số nào?",
        steps: [
          "Xem số dòng lỗi ở hộp kết quả phía trên và đối chiếu với dòng được tô đỏ trên bảng mã.",
          "Mở công cụ Theo dõi biến để kiểm tra độ dài danh sách và giá trị chỉ số trước khi phát sinh lỗi."
        ]
      },
      tier2: {
        conceptTag: "Phạm vi hợp lệ của chỉ số",
        explanation:
          "Với danh sách có N phần tử, chỉ số hợp lệ chạy từ 0 đến N - 1. Hãy mở công cụ Theo dõi biến với phản ví dụ bên dưới và quan sát giá trị của biến `i` ở các bước lặp cuối.",
        socratic:
          "Ở bước cuối cùng trước khi phát sinh lỗi, biến `i` nhận giá trị bao nhiêu trong khi chỉ số lớn nhất hợp lệ của danh sách là bao nhiêu?",
        steps: [
          "Bấm nút Theo dõi biến với trường hợp này và di chuyển tới bước cuối cùng.",
          "Đối chiếu giá trị của `i` với số phần tử hiện có của danh sách `ds_diem`."
        ]
      },
      tier3: {
        conceptTag: "Duyệt danh sách",
        explanation:
          "Danh sách có N phần tử có chỉ số chạy **từ 0 đến N - 1**; danh sách rỗng không có phần tử ở chỉ số 0 nên cần kiểm tra trước khi truy cập. Đối chiếu với mã giả dưới đây:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - duyệt danh sách tên):\nfor ten in ["An", "Binh"]:\n    print(ten)`,
        socratic:
          "Chương trình của em đã xử lý đủ trường hợp danh sách rỗng và giới hạn chỉ số theo mã giả chưa?",
        steps: [
          "Nếu danh sách rỗng thì trả về cặp giá trị `(0, 0)`.",
          "Lấy phần tử đầu tiên làm điểm cao nhất tạm thời và đặt số học sinh Giỏi bằng 0.",
          "Duyệt lần lượt từng điểm trong danh sách, không vượt quá phần tử cuối.",
          "Cập nhật điểm cao nhất nếu gặp điểm lớn hơn; tăng số học sinh Giỏi thêm 1 nếu điểm từ 8.0 trở lên.",
          "Trả về điểm cao nhất và số học sinh Giỏi."
        ]
      },
      refinementFocus:
        "Hoàn thiện chương trình theo phong cách Python rõ ràng hơn: duyệt trực tiếp `for diem in ds_diem:` thay vì dùng chỉ số `i`, đặt tên biến rõ nghĩa và bổ sung chú thích ngắn gọn."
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
      errorTypes: ["IndexError"],
      tier1: {
        conceptTag: "Tách xâu ký tự",
        explanation:
          "Lỗi **IndexError** xảy ra khi chương trình truy cập ký tự ở chỉ số không tồn tại trong một phần tử của danh sách `cac_tu`.",
        socratic:
          "Những trường hợp kiểm thử nào gây ra lỗi IndexError và điểm chung trong dữ liệu đầu vào của chúng là gì?",
        steps: [
          "Quan sát Bảng kiểm thử để phân biệt các trường hợp báo lỗi IndexError với các trường hợp trả về sai kết quả.",
          "Mở công cụ Theo dõi biến để xem các phần tử bên trong danh sách `cac_tu`."
        ]
      },
      tier2: {
        conceptTag: "Phần tử rỗng sau khi tách xâu",
        explanation:
          "Hãy mở công cụ Theo dõi biến với phản ví dụ bên dưới và quan sát các phần tử được tạo ra trong danh sách `cac_tu` sau câu lệnh tách xâu.",
        socratic:
          "Trong danh sách `cac_tu` khi chạy phản ví dụ, phần tử nào không có ký tự đầu tiên để truy cập `tu[0]`?",
        steps: [
          "Bấm nút Theo dõi biến với trường hợp này và dừng ở dòng ngay sau câu lệnh tách xâu.",
          "Kiểm tra độ dài của từng phần tử trong danh sách `cac_tu`."
        ]
      },
      tier3: {
        conceptTag: "Tách, chuẩn hóa và ghép xâu ký tự",
        explanation:
          "Khi xâu có nhiều dấu cách liên tiếp hoặc chỉ gồm khoảng trắng, việc tách theo một dấu cách cố định sẽ sinh ra **xâu rỗng**. Phương thức `split` không truyền đối số sẽ tự động loại bỏ mọi khoảng trắng thừa. Đối chiếu với mã giả dưới đây:",
        sgkExample: `# Ví dụ SGK (ngữ cảnh khác - tách và nối từ):\nds_tu = "tin   hoc  10".split()\nprint("-".join(ds_tu))`,
        socratic:
          "Với xâu đầu vào chỉ gồm khoảng trắng, danh sách thu được sau bước đầu tiên của mã giả có bao nhiêu phần tử?",
        steps: [
          "Tách họ tên thành danh sách các từ và loại bỏ toàn bộ khoảng trắng thừa.",
          "Với mỗi từ: viết hoa chữ cái đầu và viết thường các chữ cái còn lại.",
          "Ghép các từ lại, giữa hai từ có đúng một dấu cách và không có dấu cách ở cuối.",
          "Trả về xâu kết quả."
        ]
      },
      refinementFocus:
        "Kiểm tra tính súc tích và chuẩn PEP 8: có thể bổ sung docstring mô tả chức năng hàm, đặt tên biến rõ nghĩa và tránh nối xâu thủ công gây dư khoảng trắng ở cuối."
    }
  }
];
