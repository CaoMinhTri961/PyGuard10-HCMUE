/**
 * Bộ thực thi, kiểm thử, phân loại lỗi & theo dõi biến Python phía trình duyệt
 * Sử dụng Pyodide (CPython WebAssembly) — An toàn tuyệt đối, không cần máy chủ chạy code.
 */

const PYTHON_HARNESS_CODE = `
import ast
import hashlib
import io
import json
import sys
import traceback
from contextlib import redirect_stdout, redirect_stderr

class InfiniteLoopError(Exception):
    pass

def _safe_repr(val, max_len=48):
    try:
        r = repr(val)
        return r if len(r) <= max_len else r[:max_len - 3] + "..."
    except Exception:
        return "<không hiển thị>"

def _normalize_value(val):
    if isinstance(val, tuple):
        return [_normalize_value(x) for x in val]
    if isinstance(val, list):
        return [_normalize_value(x) for x in val]
    return val

def _values_equal(actual, expected):
    if isinstance(actual, (int, float)) and isinstance(expected, (int, float)) and not isinstance(actual, bool) and not isinstance(expected, bool):
        return abs(float(actual) - float(expected)) < 1e-6
    return _normalize_value(actual) == _normalize_value(expected)

def _analyze_code_quality(code, target_fn_name, all_passed, passed_ratio):
    score_correctness = round(50 * passed_ratio)
    score_structure = 0
    score_naming = 0
    score_comments = 0
    feedback = []

    lines = code.splitlines()
    non_empty_lines = [ln for ln in lines if ln.strip()]
    comment_lines = [ln for ln in lines if ln.strip().startswith("#")]

    try:
        tree = ast.parse(code)
    except SyntaxError:
        return {
            "total": 0,
            "breakdown": {
                "correctness": 0,
                "structure": 0,
                "naming": 0,
                "comments": 0
            },
            "feedback": ["Cần sửa hết lỗi cú pháp trước khi hệ thống chấm điểm hoàn thiện chương trình."]
        }

    # 1. Cấu trúc & Hàm (20 điểm)
    func_defs = [n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)]
    has_target_fn = any(f.name == target_fn_name for f in func_defs)
    has_docstring = any(ast.get_docstring(f) for f in func_defs)
    has_edge_guard = any(isinstance(n, ast.If) for n in ast.walk(tree))

    if has_target_fn:
        score_structure += 10
    else:
        feedback.append(f"Cần định nghĩa đúng tên hàm '{target_fn_name}' theo yêu cầu đề bài.")

    if has_edge_guard:
        score_structure += 10
    else:
        feedback.append("Nên kiểm tra tường minh điều kiện dữ liệu đầu vào / trường hợp biên bằng câu lệnh if.")

    # 2. Đặt tên biến & Chuẩn PEP 8 cơ bản (15 điểm)
    long_lines = [idx + 1 for idx, ln in enumerate(lines) if len(ln) > 90]
    semicolon_lines = [idx + 1 for idx, ln in enumerate(lines) if ";" in ln.split("#")[0]]
    assigned_names = set()
    for node in ast.walk(tree):
        if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store):
            assigned_names.add(node.id)

    naming_pts = 15
    if long_lines:
        naming_pts -= 4
        feedback.append(f"Dòng {long_lines[:3]} hơi dài (>90 ký tự), nên tách gọn theo chuẩn PEP 8.")
    if semicolon_lines:
        naming_pts -= 4
        feedback.append(f"Dòng {semicolon_lines[:3]} có dấu ';' cuối dòng không cần thiết trong Python.")
    meaningful_vars = [v for v in assigned_names if len(v) >= 2]
    if assigned_names and len(meaningful_vars) == 0:
        naming_pts -= 5
        feedback.append("Nên đặt tên biến có ý nghĩa (VD: tong_chan, diem_max) thay vì chỉ dùng 1 chữ cái.")
    score_naming = max(0, naming_pts)

    # 3. Chú thích & Tài liệu hóa (15 điểm)
    if len(comment_lines) >= 2 or has_docstring:
        score_comments = 15
    elif len(comment_lines) == 1:
        score_comments = 10
        feedback.append("Có thể bổ sung thêm 1 chú thích ngắn (hoặc docstring) giải thích cách xử lý trường hợp biên.")
    else:
        score_comments = 4
        feedback.append("Chưa có chú thích (#) hoặc docstring giải thích ý tưởng thuật toán.")

    if all_passed and not feedback:
        feedback.append("Tuyệt vời! Chương trình đã vượt qua 100% test thường và vùng biên, cấu trúc sạch sẽ và dễ đọc.")

    total = min(100, score_correctness + score_structure + score_naming + score_comments)
    return {
        "total": total,
        "breakdown": {
            "correctness": score_correctness,
            "structure": score_structure,
            "naming": score_naming,
            "comments": score_comments
        },
        "feedback": feedback
    }

def _compute_ast_signature(code):
    try:
        tree = ast.parse(code)
        dumped = ast.dump(tree, include_attributes=False)
        return "AST:" + hashlib.sha256(dumped.encode("utf-8")).hexdigest()[:16]
    except SyntaxError:
        cleaned_lines = []
        for ln in code.splitlines():
            stripped = ln.split("#", 1)[0].strip()
            if stripped:
                cleaned_lines.append(" ".join(stripped.split()))
        normalized = "\\n".join(cleaned_lines)
        return "RAW:" + hashlib.sha256(normalized.encode("utf-8")).hexdigest()[:16]

def _pick_minimal_counterexample(test_results):
    failed = [t for t in test_results if not t.get("passed")]
    if not failed:
        return None
    def _complexity(tc):
        args_repr = json.dumps(tc.get("args", []), ensure_ascii=False)
        type_rank = 0 if tc.get("type") == "normal" else 1
        return (len(args_repr), type_rank)
    best = min(failed, key=_complexity)
    return {
        "name": best["name"],
        "type": best["type"],
        "args": best["args"],
        "expected": best["expected"],
        "actual": best["actual"],
        "error": best["error"]
    }

def evaluate_student_code(code, target_fn_name, test_cases_json):
    test_cases = json.loads(test_cases_json)
    ast_sig = _compute_ast_signature(code)
    result = {
        "status": "ok",
        "state_code": "LOGIC_ERR",
        "error_category": "none",
        "error_type": "",
        "error_message": "",
        "error_line": None,
        "traceback": "",
        "stdout": "",
        "test_results": [],
        "passed_count": 0,
        "total_count": len(test_cases),
        "passed_ratio": 0.0,
        "all_passed": False,
        "refinement_unlocked": False,
        "ast_signature": ast_sig,
        "minimal_counterexample": None,
        "trace_steps": [],
        "trace_truncated": False,
        "trace_source_test": "",
        "quality": None
    }

    # Bước 1: Phân tích cú pháp tĩnh bằng AST (Nhóm 1: SYNTAX_ERR)
    try:
        ast.parse(code, filename="<hoc_sinh.py>")
    except SyntaxError as e:
        result["status"] = "error"
        result["state_code"] = "SYNTAX_ERR"
        result["error_category"] = "syntax"
        result["error_type"] = type(e).__name__
        result["error_message"] = str(e.msg)
        result["error_line"] = e.lineno
        err_lines = code.splitlines()
        offending = err_lines[e.lineno - 1] if e.lineno and 1 <= e.lineno <= len(err_lines) else ""
        caret = (" " * max(0, (e.offset or 1) - 1) + "^") if offending else ""
        result["traceback"] = f'File "<hoc_sinh.py>", line {e.lineno}\\n  {offending}\\n  {caret}\\n{type(e).__name__}: {e.msg}'
        result["quality"] = _analyze_code_quality(code, target_fn_name, False, 0.0)
        return json.dumps(result, ensure_ascii=False)

    # Bước 2: Chạy phần mã chính (bắt stdout cho print() tracing + kiểm tra vòng lặp vô hạn)
    MAX_STEPS = 2500
    step_counter = [0]

    def _guard_trace(frame, event, arg):
        if frame.f_code.co_filename == "<hoc_sinh.py>" and event == "line":
            step_counter[0] += 1
            if step_counter[0] > MAX_STEPS:
                raise InfiniteLoopError(
                    f"Chương trình đã vượt quá {MAX_STEPS} bước thực thi (nghi ngờ vòng lặp vô hạn)."
                )
        return _guard_trace

    namespace = {"__name__": "__main__"}
    stdout_buf = io.StringIO()
    stderr_buf = io.StringIO()
    compiled = compile(code, "<hoc_sinh.py>", "exec")

    try:
        with redirect_stdout(stdout_buf), redirect_stderr(stderr_buf):
            sys.settrace(_guard_trace)
            try:
                exec(compiled, namespace)
            finally:
                sys.settrace(None)
        result["stdout"] = stdout_buf.getvalue()
    except InfiniteLoopError as e:
        result["stdout"] = stdout_buf.getvalue()
        result["error_category"] = "runtime"
        result["error_type"] = "InfiniteLoopError"
        result["error_message"] = str(e)
        result["traceback"] = f"InfiniteLoopError: {str(e)}"
    except Exception as e:
        result["stdout"] = stdout_buf.getvalue()
        result["error_category"] = "runtime"
        result["error_type"] = type(e).__name__
        result["error_message"] = str(e)
        tb = traceback.extract_tb(e.__traceback__)
        user_frames = [f for f in tb if f.filename == "<hoc_sinh.py>"]
        if user_frames:
            result["error_line"] = user_frames[-1].lineno
        result["traceback"] = traceback.format_exc()

    # Tải lại chỉ các định nghĩa hàm (bỏ phần print mẫu cuối file nếu phần mẫu lỗi) để chạy bộ Test Cases
    fn_namespace = {"__name__": "__test__"}
    try:
        tree = ast.parse(code, filename="<hoc_sinh.py>")
        def_only_body = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef, ast.Assign))]
        def_module = ast.Module(body=def_only_body, type_ignores=[])
        ast.fix_missing_locations(def_module)
        exec(compile(def_module, "<hoc_sinh.py>", "exec"), fn_namespace)
    except Exception:
        fn_namespace = namespace

    target_fn = fn_namespace.get(target_fn_name) or namespace.get(target_fn_name)
    if not callable(target_fn):
        result["status"] = "error"
        result["state_code"] = "RUNTIME_ERR"
        if result["error_category"] == "none":
            result["error_category"] = "runtime"
            result["error_type"] = "NameError"
            result["error_message"] = f"Không tìm thấy hàm '{target_fn_name}' trong chương trình."
            result["traceback"] = f"NameError: Không tìm thấy hàm '{target_fn_name}'."
        result["quality"] = _analyze_code_quality(code, target_fn_name, False, 0.0)
        return json.dumps(result, ensure_ascii=False)

    # Bước 3: Chạy bộ Test Cases tự động (Thường & Vùng biên) + Ghi nhận Variable Trace
    failing_traces = {}
    first_passing_trace = None
    code_lines = code.splitlines()

    for tc in test_cases:
        tc_steps = []
        tc_step_count = [0]
        tc_truncated = [False]

        def _make_tracer(steps_list, counter, truncated_flag):
            def _tracer(frame, event, arg):
                if frame.f_code.co_filename == "<hoc_sinh.py>" and event == "line":
                    counter[0] += 1
                    if counter[0] > MAX_STEPS:
                        raise InfiniteLoopError(
                            f"Vòng lặp vượt quá {MAX_STEPS} bước khi chạy {tc['name']} (nghi ngờ vòng lặp vô hạn)."
                        )
                    if len(steps_list) < 60:
                        lineno = frame.f_lineno
                        src_line = code_lines[lineno - 1].strip() if 1 <= lineno <= len(code_lines) else ""
                        locs = {
                            k: _safe_repr(v)
                            for k, v in frame.f_locals.items()
                            if not k.startswith("__") and not callable(v)
                        }
                        steps_list.append({
                            "step": counter[0],
                            "line": lineno,
                            "code": src_line,
                            "vars": locs
                        })
                    else:
                        truncated_flag[0] = True
                return _tracer
            return _tracer

        tc_out = io.StringIO()
        tc_res = {
            "name": tc["name"],
            "type": tc["type"],
            "args": tc["args"],
            "expected": tc["expected"],
            "actual": None,
            "passed": False,
            "error": ""
        }

        try:
            with redirect_stdout(tc_out):
                sys.settrace(_make_tracer(tc_steps, tc_step_count, tc_truncated))
                try:
                    actual = target_fn(*tc["args"])
                finally:
                    sys.settrace(None)
            tc_res["actual"] = _normalize_value(actual)
            tc_res["passed"] = _values_equal(actual, tc["expected"])
            if tc_res["passed"]:
                result["passed_count"] += 1
                if first_passing_trace is None:
                    first_passing_trace = (tc["name"], tc_steps, tc_truncated[0])
            else:
                failing_traces[tc["name"]] = (tc["name"], tc_steps, tc_truncated[0])
                if result["error_category"] == "none":
                    result["error_category"] = "logic"
                    result["error_type"] = "WrongAnswer"
                    result["error_message"] = (
                        f"Sai kết quả tại '{tc['name']}': đầu vào {tc['args']} trả về {repr(actual)} "
                        f"nhưng mong đợi {repr(tc['expected'])}."
                    )
        except InfiniteLoopError as e:
            tc_res["error"] = str(e)
            failing_traces[tc["name"]] = (tc["name"], tc_steps, True)
            result["error_category"] = "runtime"
            result["error_type"] = "InfiniteLoopError"
            result["error_message"] = str(e)
            result["traceback"] = f"InfiniteLoopError: {str(e)}"
        except Exception as e:
            tc_res["error"] = f"{type(e).__name__}: {str(e)}"
            failing_traces[tc["name"]] = (tc["name"], tc_steps, tc_truncated[0])
            if result["error_category"] in ("none", "logic"):
                result["error_category"] = "runtime"
                result["error_type"] = type(e).__name__
                result["error_message"] = str(e)
                tb = traceback.extract_tb(e.__traceback__)
                user_frames = [f for f in tb if f.filename == "<hoc_sinh.py>"]
                if user_frames:
                    result["error_line"] = user_frames[-1].lineno
                result["traceback"] = traceback.format_exc()

        result["test_results"].append(tc_res)

    # Theo dõi biến trên đúng phản ví dụ nhỏ nhất mà Tầng 2 yêu cầu học sinh nhẩm
    counterexample = _pick_minimal_counterexample(result["test_results"])
    chosen_trace = failing_traces.get(counterexample["name"]) if counterexample else first_passing_trace
    if chosen_trace:
        result["trace_source_test"] = chosen_trace[0]
        result["trace_steps"] = chosen_trace[1]
        result["trace_truncated"] = chosen_trace[2]

    passed_ratio = (result["passed_count"] / result["total_count"]) if result["total_count"] else 0.0
    all_passed = result["passed_count"] == result["total_count"] and result["total_count"] > 0
    refinement_ready = passed_ratio >= 0.8 and result["total_count"] > 0

    result["passed_ratio"] = round(passed_ratio, 4)
    result["all_passed"] = all_passed
    result["refinement_unlocked"] = refinement_ready
    result["minimal_counterexample"] = counterexample

    if all_passed:
        result["status"] = "passed"
        result["state_code"] = "REFINEMENT_READY"
        result["error_category"] = "none"
        result["error_type"] = ""
        result["error_message"] = ""
        result["traceback"] = ""
    elif refinement_ready:
        result["status"] = "refinement_ready"
        result["state_code"] = "REFINEMENT_READY"
        if result["error_category"] == "none":
            result["error_category"] = "logic"
    else:
        result["status"] = "failed"
        result["state_code"] = "RUNTIME_ERR" if result["error_category"] == "runtime" else "LOGIC_ERR"

    result["quality"] = _analyze_code_quality(code, target_fn_name, all_passed, passed_ratio)

    return json.dumps(result, ensure_ascii=False)
`;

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
