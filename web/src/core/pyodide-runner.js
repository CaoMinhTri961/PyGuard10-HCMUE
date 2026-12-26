/**
 * Bộ thực thi, kiểm thử, phân loại lỗi & theo dõi biến Python phía trình duyệt
 * Sử dụng Pyodide (CPython WebAssembly) — An toàn tuyệt đối, không cần máy chủ chạy code.
 * Mã nguồn Python chấm bài nằm riêng tại ./harness.py (nạp bằng Vite ?raw).
 */

import PYTHON_HARNESS_CODE from "./harness.py?raw";

export class PyodideRunner {
  constructor() {
    this.pyodide = null;
    this.isReady = false;
    this.isLoading = false;
  }

  async init(onStatusChange) {
    if (this.isReady) return;
    if (this.isLoading) return;
    this.isLoading = true;

    try {
      onStatusChange?.("loading", "Đang tải trình thông dịch Python (Pyodide)...");
      if (typeof window.loadPyodide !== "function") {
        throw new Error(
          "Không tải được thư viện Pyodide từ CDN. Vui lòng kiểm tra kết nối Internet và tải lại trang."
        );
      }

      this.pyodide = await window.loadPyodide();
      await this.pyodide.runPythonAsync(PYTHON_HARNESS_CODE);
      this.isReady = true;
      onStatusChange?.("ready", "Python (Pyodide) sẵn sàng");
    } catch (err) {
      onStatusChange?.("error", "Lỗi khởi tạo Pyodide: " + err.message);
      throw err;
    } finally {
      this.isLoading = false;
    }
  }

  async runAndEvaluate(code, exercise) {
    if (!this.isReady) {
      throw new Error("Trình thông dịch Python (Pyodide) chưa sẵn sàng. Vui lòng chờ vài giây.");
    }

    const evalFn = this.pyodide.globals.get("evaluate_student_code");
    try {
      const jsonStr = evalFn(
        code,
        exercise.functionName,
        JSON.stringify(exercise.testCases)
      );
      return JSON.parse(jsonStr);
    } finally {
      evalFn.destroy();
    }
  }
}
