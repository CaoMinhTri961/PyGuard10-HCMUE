/**
 * Quy trình giàn giáo sư phạm (Hàng rào Lớp 1), tách khỏi DOM để kiểm thử được.
 *
 * Chạy thử -> Tìm lỗi & tự sửa (Tầng 1-3) -> Hoàn thiện (Tầng 4) -> Phản tư
 *
 * Điều kiện mở tầng (docs/Kien_Truc_He_Thong.md, mục 4):
 *  - Tầng 1: đã chạy và chưa đạt 100%.
 *  - Tầng 2: đã xem Tầng 1, sửa thực chất rồi chạy lại mà vẫn còn lỗi.
 *  - Tầng 3: đã xem Tầng 2, đã trả lời câu hỏi Socratic, sửa thực chất thêm một lần mà vẫn còn lỗi.
 *  - Tầng 4: đạt từ 80% bộ dữ liệu kiểm thử.
 * "Sửa thực chất" = ast_signature chưa từng xuất hiện ở bài này. Quay về mã cũ hoặc mã gốc không được tính.
 */

export const PHASES = [
  { id: "run", label: "Chạy thử" },
  { id: "fix", label: "Tìm lỗi, tự sửa" },
  { id: "refine", label: "Hoàn thiện" },
  { id: "reflect", label: "Phản tư" }
];

export const MAX_SOCRATIC_CHARS = 150;
export const MIN_REFLECTION_CHARS = 10;

export function createProgress(code = null) {
  return {
    code,
    lastRunCode: null,
    evalResult: null,
    lastSig: null,
    seenSigs: [],
    firstErrorCategory: "",
    viewedTier1: false,
    viewedTier2: false,
    editedAfterTier1: false,
    editedAfterTier2: false,
    socraticAnswer: "",
    hints: {},
    reflections: []
  };
}

export function recordRun(progress, evalResult, code) {
  const sig = evalResult.ast_signature;
  const before = tierAccess(progress);
  const astChanged = progress.lastSig !== null && sig !== progress.lastSig;
  const isNewVersion = progress.seenSigs.length > 0 && !progress.seenSigs.includes(sig);

  if (isNewVersion && !evalResult.all_passed) {
    if (progress.viewedTier2) progress.editedAfterTier2 = true;
    else if (progress.viewedTier1) progress.editedAfterTier1 = true;
  }
  if (!progress.seenSigs.includes(sig)) progress.seenSigs.push(sig);
  if (!progress.firstErrorCategory && !evalResult.all_passed) {
    progress.firstErrorCategory = evalResult.error_category;
  }
  progress.lastSig = sig;
  progress.lastRunCode = code;
  progress.evalResult = evalResult;

  const after = tierAccess(progress);
  const newlyUnlocked = [2, 3, 4].filter((t) => after[t].open && !before[t].open);
  return { astChanged, newlyUnlocked };
}

/** Phản hồi bị hàng rào giữ lại thì chưa phải là hỗ trợ, nên không tính là đã xem tầng. */
export function recordHint(progress, tier, response, usedMode) {
  if (response.injection_blocked || response.canary_leaked) return false;
  progress.hints[tier] = { response, usedMode, sig: progress.lastSig };
  if (tier === 1) progress.viewedTier1 = true;
  if (tier === 2) progress.viewedTier2 = true;
  return true;
}

export function recordSocraticAnswer(progress, answer) {
  const clean = String(answer || "").trim().slice(0, MAX_SOCRATIC_CHARS);
  if (clean.length < 3) return false;
  progress.socraticAnswer = clean;
  return true;
}

export function tierAccess(progress) {
  const res = progress.evalResult;
  const ran = Boolean(res);
  const failing = ran && !res.all_passed;
  const answered = Boolean(progress.socraticAnswer);
  const p = progress;

  return {
    1: {
      open: failing,
      requirements: [{ label: "Chạy & Kiểm thử ít nhất một lần", met: ran }]
    },
    2: {
      open: failing && p.editedAfterTier1,
      requirements: [
        { label: "Xem gợi ý Hiểu lỗi", met: p.viewedTier1 },
        { label: "Tự sửa câu lệnh, chạy lại mà vẫn còn lỗi", met: p.editedAfterTier1 }
      ]
    },
    3: {
      open: failing && p.editedAfterTier2 && answered,
      requirements: [
        { label: "Xem gợi ý Truy vết", met: p.viewedTier2 },
        { label: "Trả lời câu hỏi truy vết", met: answered },
        { label: "Tự sửa thêm một lần, chạy lại mà vẫn còn lỗi", met: p.editedAfterTier2 }
      ]
    },
    4: {
      open: ran && Boolean(res.refinement_unlocked),
      requirements: [
        { label: "Đạt từ 80% bộ dữ liệu kiểm thử", met: ran && Boolean(res.refinement_unlocked) }
      ]
    }
  };
}

export function currentPhase(progress) {
  const res = progress.evalResult;
  if (!res) return "run";
  if (!res.refinement_unlocked) return "fix";
  if (!res.all_passed) return "refine";
  return progress.reflections.length ? "done" : "reflect";
}

/** Một việc duy nhất học sinh nên làm tiếp theo. `focus` cho giao diện biết cần dẫn tới đâu. */
export function nextStep(progress) {
  const p = progress;
  const phase = currentPhase(p);

  if (phase === "run") {
    return {
      title: "Chạy chương trình trước khi chỉnh sửa",
      body: "Đọc kỹ đề bài, dự đoán nguyên nhân lỗi rồi nhấn Chạy & Kiểm thử để kiểm chứng.",
      focus: "run"
    };
  }
  if (phase === "done") {
    return {
      title: "Hoàn thành bài tập",
      body: "Chương trình đã đạt toàn bộ trường hợp kiểm thử và nhật ký phản tư đã được lưu.",
      focus: "next"
    };
  }
  if (phase === "reflect") {
    return p.hints[4]
      ? {
          title: "Hoàn thành nhật ký phản tư",
          body: "Ghi lại nguyên nhân lỗi và cách kiểm tra lần sau. Bài tập được tính hoàn thành sau bước này.",
          focus: "reflection"
        }
      : {
          title: "Đạt 100% kiểm thử — Rà soát và hoàn thiện mã",
          body: "Mở bước Hoàn thiện để xem điểm Rubric và tối ưu mã nguồn, sau đó viết nhật ký phản tư.",
          focus: "tier4"
        };
  }
  if (phase === "refine") {
    const failedTests = (p.evalResult?.test_results || []).filter((t) => !t.passed);
    const hasBoundaryFail = failedTests.length === 0 || failedTests.some((t) => t.type === "boundary");
    return p.hints[4]
      ? {
          title: "Xử lý các trường hợp kiểm thử chưa đạt",
          body: "Xem các dòng Sai trong Bảng kiểm thử ở trên và xác định điểm đặc biệt của dữ liệu đầu vào đó.",
          focus: "edit"
        }
      : {
          title: hasBoundaryFail ? "Đạt trên 80% — Còn trường hợp vùng biên" : "Đạt trên 80% — Còn trường hợp chưa đạt",
          body: "Mở bước Hoàn thiện để xem điểm Rubric và xử lý các trường hợp kiểm thử còn lại.",
          focus: "tier4"
        };
  }

  const access = tierAccess(p);
  if (!p.viewedTier1) {
    const hasTests = (p.evalResult?.test_results || []).length > 0;
    return {
      title: "Đọc kết quả kiểm thử trước khi mở gợi ý",
      body: hasTests
        ? "Quan sát thông báo lỗi và Bảng kiểm thử ở trên rồi thử chỉnh sửa. Nếu chưa rõ nguyên nhân, mở gợi ý Hiểu lỗi."
        : "Quan sát mục Toàn bộ thông báo của Python và dòng được tô đỏ trên bảng mã rồi thử chỉnh sửa. Nếu chưa rõ, mở gợi ý Hiểu lỗi.",
      focus: "tier1"
    };
  }
  if (!p.editedAfterTier1) {
    return {
      title: "Chỉnh sửa câu lệnh và chạy lại",
      body: "Vận dụng gợi ý vừa đọc để chỉnh sửa câu lệnh Python rồi nhấn Chạy & Kiểm thử. Chỉ thêm khoảng trắng, chú thích hoặc quay lại mã cũ chưa được tính là chỉnh sửa.",
      focus: "edit"
    };
  }
  if (!p.viewedTier2) {
    return {
      title: "Chương trình vẫn còn lỗi sau khi chỉnh sửa",
      body: "Kiểm tra lại kết quả mới rồi thử sửa tiếp, hoặc mở bước Truy vết để phân tích với một phản ví dụ nhỏ nhất.",
      focus: "tier2"
    };
  }
  if (!p.socraticAnswer) {
    return {
      title: "Trả lời câu hỏi truy vết",
      body: "Ghi ngắn gọn kết quả em tính tay hoặc quan sát được vào ô bên dưới trước khi tiếp tục chỉnh sửa.",
      focus: "socratic"
    };
  }
  if (!access[3].open) {
    return {
      title: "Chỉnh sửa dựa trên kết quả vừa phân tích",
      body: "Chỉnh sửa câu lệnh rồi nhấn Chạy & Kiểm thử. Nếu chương trình vẫn còn lỗi, bước Khái niệm sẽ mở.",
      focus: "edit"
    };
  }
  return p.hints[3]
    ? {
        title: "Chuyển mã giả thành câu lệnh Python",
        body: "Thực hiện lần lượt từng bước của mã giả, sau mỗi lần chỉnh sửa hãy nhấn Chạy & Kiểm thử để kiểm chứng.",
        focus: "edit"
      }
    : {
        title: "Xem lại khái niệm và mã giả",
        body: "Mở bước Khái niệm để ôn lại kiến thức sách giáo khoa và đối chiếu với mã giả gợi ý.",
        focus: "tier3"
      };
}

export function validateReflection(cause, prevention) {
  const errors = {};
  if (String(cause || "").trim().length < MIN_REFLECTION_CHARS) {
    errors.cause = `Viết ít nhất ${MIN_REFLECTION_CHARS} ký tự về nguyên nhân lỗi.`;
  }
  if (String(prevention || "").trim().length < MIN_REFLECTION_CHARS) {
    errors.prevention = `Viết ít nhất ${MIN_REFLECTION_CHARS} ký tự về cách kiểm tra lần sau.`;
  }
  return errors;
}
