/**
 * Bộ thực thi, kiểm thử, phân loại lỗi & theo dõi biến Python phía trình duyệt
 * Sử dụng Pyodide (CPython WebAssembly) — An toàn tuyệt đối, không cần máy chủ chạy code.
 */

const PYTHON_HARNESS_CODE = `
import ast
import copy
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

def _analyze_code_quality(code, target_fn_name, all_passed, passed_ratio, test_results=None):
    """
    Chấm điểm hoàn thiện chương trình Python lớp 10 theo Rubric thang 10
    (thống nhất với Đề cương Mục 3.2: Đúng đắn 40% | Xử lý biên 20% | Cấu trúc 20% | Dễ đọc & PEP 8 20%).
    """
    max_pts = {"correctness": 4.0, "boundary": 2.0, "structure": 2.0, "readability": 2.0}
    test_results = test_results or []
    score_correctness = round(4.0 * passed_ratio, 1)
    feedback = []

    lines = code.splitlines()
    comment_lines = [ln for ln in lines if ln.strip().startswith("#")]

    try:
        tree = ast.parse(code)
    except SyntaxError:
        return {
            "total": 0.0,
            "scale": 10,
            "breakdown": {
                "correctness": 0.0,
                "boundary": 0.0,
                "structure": 0.0,
                "readability": 0.0
            },
            "max": max_pts,
            "feedback": ["Cần sửa hết lỗi cú pháp trước khi hệ thống chấm điểm hoàn thiện chương trình."]
        }

    # 1. Xử lý dữ liệu & Trường hợp biên (2.0 điểm — 20%)
    boundary_tests = [t for t in test_results if t.get("type") == "boundary"]
    if boundary_tests:
        b_passed = sum(1 for t in boundary_tests if t.get("passed"))
        score_boundary = round(2.0 * (b_passed / len(boundary_tests)), 1)
        if b_passed < len(boundary_tests):
            feedback.append(
                f"Còn {len(boundary_tests) - b_passed}/{len(boundary_tests)} trường hợp vùng biên chưa đạt."
            )
    else:
        score_boundary = round(2.0 * passed_ratio, 1)

    # 2. Cấu trúc thuật toán & Hàm (2.0 điểm — 20%)
    func_defs = [n for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)]
    target_fn_node = next((f for f in func_defs if f.name == target_fn_name), None)
    has_docstring = any(ast.get_docstring(f) for f in func_defs)

    score_structure = 0.0
    if target_fn_node is not None:
        score_structure += 1.0
        has_return = any(isinstance(n, ast.Return) for n in ast.walk(target_fn_node))
        if has_return:
            score_structure += 1.0
        else:
            feedback.append(f"Hàm '{target_fn_name}' cần có câu lệnh return trả về kết quả thay vì chỉ in ra.")
    else:
        feedback.append(f"Cần định nghĩa đúng tên hàm '{target_fn_name}' theo yêu cầu đề bài.")

    # 3. Tính dễ đọc, đặt tên biến PEP 8 & Chú thích (2.0 điểm — 20%)
    long_lines = [idx + 1 for idx, ln in enumerate(lines) if len(ln) > 90]
    semicolon_lines = [idx + 1 for idx, ln in enumerate(lines) if ";" in ln.split("#")[0]]

    param_names = set()
    if target_fn_node is not None:
        for arg in target_fn_node.args.args:
            param_names.add(arg.arg)

    assigned_names = set()
    walk_root = target_fn_node if target_fn_node is not None else tree
    for node in ast.walk(walk_root):
        if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store):
            assigned_names.add(node.id)

    custom_vars = assigned_names - param_names - {"i", "j", "k", "_"}
    style_pts = 1.0
    if long_lines:
        style_pts -= 0.3
        feedback.append(f"Dòng {long_lines[:3]} hơi dài (>90 ký tự), nên tách gọn theo chuẩn PEP 8.")
    if semicolon_lines:
        style_pts -= 0.3
        feedback.append(f"Dòng {semicolon_lines[:3]} có dấu ';' cuối dòng không cần thiết trong Python.")
    meaningful_vars = [v for v in custom_vars if len(v) >= 2]
    if custom_vars and len(meaningful_vars) == 0:
        style_pts -= 0.4
        feedback.append("Nên đặt tên biến có ý nghĩa (VD: tong_chan, diem_max) thay vì chỉ dùng 1 chữ cái.")
    style_pts = max(0.0, round(style_pts, 1))

    if len(comment_lines) >= 2 or has_docstring:
        comment_pts = 1.0
    elif len(comment_lines) == 1:
        comment_pts = 0.6
        feedback.append("Có thể bổ sung thêm 1 chú thích ngắn (hoặc docstring) giải thích cách xử lý trường hợp biên.")
    else:
        comment_pts = 0.2
        feedback.append("Chưa có chú thích (#) hoặc docstring giải thích ý tưởng thuật toán.")

    score_readability = round(style_pts + comment_pts, 1)

    if all_passed and not feedback:
        feedback.append("Tuyệt vời! Chương trình đã vượt qua 100% kiểm thử thường và vùng biên, cấu trúc sạch sẽ và dễ đọc.")

    total = min(10.0, round(score_correctness + score_boundary + score_structure + score_readability, 1))
    return {
        "total": total,
        "scale": 10,
        "breakdown": {
            "correctness": score_correctness,
            "boundary": score_boundary,
            "structure": score_structure,
            "readability": score_readability
        },
        "max": max_pts,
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

def _pick_minimal_counterexample(test_results, failing_meta=None, preferred_error_type=""):
    failed = [t for t in test_results if not t.get("passed")]
    if not failed:
        return None
    candidates = failed
    if preferred_error_type and failing_meta:
        matching = [t for t in failed if failing_meta.get(t["name"], {}).get("error_type") == preferred_error_type]
        if matching:
            candidates = matching

    def _complexity(tc):
        meta = (failing_meta or {}).get(tc["name"], {})
        steps_len = len((meta.get("trace") or ("", [], False))[1])
        # Khi có nhiều ca cùng loại lỗi thực thi, ưu tiên ca đi được >= 2 bước để Theo dõi biến có ích
        trace_rank = 0 if (not meta.get("is_runtime") or steps_len >= 2) else 1
        args_repr = json.dumps(tc.get("args", []), ensure_ascii=False)
        type_rank = 0 if tc.get("type") == "normal" else 1
        return (trace_rank, len(args_repr), type_rank)

    best = min(candidates, key=_complexity)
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
    main_err = None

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
        main_err = {
            "category": "runtime",
            "type": "InfiniteLoopError",
            "message": str(e),
            "line": None,
            "traceback": f"InfiniteLoopError: {str(e)}"
        }
    except Exception as e:
        result["stdout"] = stdout_buf.getvalue()
        tb = traceback.extract_tb(e.__traceback__)
        user_frames = [f for f in tb if f.filename == "<hoc_sinh.py>"]
        main_err = {
            "category": "runtime",
            "type": type(e).__name__,
            "message": str(e),
            "line": user_frames[-1].lineno if user_frames else None,
            "traceback": traceback.format_exc()
        }

    # Tải lại chỉ các định nghĩa hàm/hằng số (có bảo vệ chống lặp vô hạn khi gán biến gọi hàm)
    fn_namespace = {"__name__": "__test__"}
    try:
        tree = ast.parse(code, filename="<hoc_sinh.py>")
        def_only_body = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef, ast.Assign))]
        def_module = ast.Module(body=def_only_body, type_ignores=[])
        ast.fix_missing_locations(def_module)
        def_steps = [0]
        def _def_guard(frame, event, arg):
            if frame.f_code.co_filename == "<hoc_sinh.py>" and event == "line":
                def_steps[0] += 1
                if def_steps[0] > MAX_STEPS:
                    raise InfiniteLoopError(
                        f"Khởi tạo mức đầu vượt quá {MAX_STEPS} bước (nghi ngờ vòng lặp vô hạn)."
                    )
            return _def_guard
        with redirect_stdout(io.StringIO()), redirect_stderr(io.StringIO()):
            sys.settrace(_def_guard)
            try:
                exec(compile(def_module, "<hoc_sinh.py>", "exec"), fn_namespace)
            finally:
                sys.settrace(None)
    except Exception:
        # Nếu một lệnh Assign mức đầu gây lỗi/lặp vô hạn, chỉ nạp Import + FunctionDef
        fn_namespace = {"__name__": "__test__"}
        try:
            tree = ast.parse(code, filename="<hoc_sinh.py>")
            strict_body = [n for n in tree.body if isinstance(n, (ast.Import, ast.ImportFrom, ast.FunctionDef))]
            strict_mod = ast.Module(body=strict_body, type_ignores=[])
            ast.fix_missing_locations(strict_mod)
            exec(compile(strict_mod, "<hoc_sinh.py>", "exec"), fn_namespace)
        except Exception:
            fn_namespace = namespace

    target_fn = fn_namespace.get(target_fn_name) or namespace.get(target_fn_name)
    if not callable(target_fn):
        result["status"] = "error"
        result["state_code"] = "RUNTIME_ERR"
        if main_err:
            result["error_category"] = main_err["category"]
            result["error_type"] = main_err["type"]
            result["error_message"] = main_err["message"]
            result["error_line"] = main_err["line"]
            result["traceback"] = main_err["traceback"]
        else:
            result["error_category"] = "runtime"
            result["error_type"] = "NameError"
            result["error_message"] = f"Không tìm thấy hàm '{target_fn_name}' trong chương trình."
            result["traceback"] = f"NameError: Không tìm thấy hàm '{target_fn_name}'."
        result["quality"] = _analyze_code_quality(code, target_fn_name, False, 0.0)
        return json.dumps(result, ensure_ascii=False)

    # Bước 3: Chạy bộ Test Cases tự động (Thường & Vùng biên) + Ghi nhận Variable Trace
    failing_meta = {}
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
        original_args = copy.deepcopy(tc["args"])
        call_args = copy.deepcopy(tc["args"])
        tc_res = {
            "name": tc["name"],
            "type": tc["type"],
            "args": original_args,
            "expected": tc["expected"],
            "actual": None,
            "passed": False,
            "error": ""
        }

        try:
            with redirect_stdout(tc_out):
                sys.settrace(_make_tracer(tc_steps, tc_step_count, tc_truncated))
                try:
                    actual = target_fn(*call_args)
                finally:
                    sys.settrace(None)
            tc_res["actual"] = _normalize_value(actual)
            tc_res["passed"] = _values_equal(actual, tc["expected"])
            if tc_res["passed"]:
                result["passed_count"] += 1
                if first_passing_trace is None:
                    first_passing_trace = (tc["name"], tc_steps, tc_truncated[0])
            else:
                msg = (
                    f"Sai kết quả tại '{tc['name']}': đầu vào {original_args} trả về {repr(actual)} "
                    f"nhưng mong đợi {repr(tc['expected'])}."
                )
                failing_meta[tc["name"]] = {
                    "is_runtime": False,
                    "error_category": "logic",
                    "error_type": "WrongAnswer",
                    "error_message": msg,
                    "error_line": None,
                    "traceback": "",
                    "trace": (tc["name"], tc_steps, tc_truncated[0])
                }
                if result["error_category"] == "none":
                    result["error_category"] = "logic"
                    result["error_type"] = "WrongAnswer"
                    result["error_message"] = msg
        except InfiniteLoopError as e:
            tc_res["error"] = str(e)
            tb_text = f"InfiniteLoopError: {str(e)}"
            failing_meta[tc["name"]] = {
                "is_runtime": True,
                "error_category": "runtime",
                "error_type": "InfiniteLoopError",
                "error_message": str(e),
                "error_line": tc_steps[-1]["line"] if tc_steps else None,
                "traceback": tb_text,
                "trace": (tc["name"], tc_steps, True)
            }
            if result["error_type"] != "InfiniteLoopError":
                result["error_category"] = "runtime"
                result["error_type"] = "InfiniteLoopError"
                result["error_message"] = str(e)
                result["traceback"] = tb_text
        except Exception as e:
            tc_res["error"] = f"{type(e).__name__}: {str(e)}"
            tb = traceback.extract_tb(e.__traceback__)
            user_frames = [f for f in tb if f.filename == "<hoc_sinh.py>"]
            err_ln = user_frames[-1].lineno if user_frames else None
            tb_text = traceback.format_exc()
            failing_meta[tc["name"]] = {
                "is_runtime": True,
                "error_category": "runtime",
                "error_type": type(e).__name__,
                "error_message": str(e),
                "error_line": err_ln,
                "traceback": tb_text,
                "trace": (tc["name"], tc_steps, tc_truncated[0])
            }
            if result["error_category"] in ("none", "logic"):
                result["error_category"] = "runtime"
                result["error_type"] = type(e).__name__
                result["error_message"] = str(e)
                result["error_line"] = err_ln
                result["traceback"] = tb_text

        result["test_results"].append(tc_res)

    # Đồng bộ phản ví dụ nhỏ nhất, dòng lỗi và bảng Theo dõi biến trên CÙNG một trường hợp kiểm thử
    preferred_type = result["error_type"] if result["error_category"] == "runtime" else ""
    counterexample = _pick_minimal_counterexample(result["test_results"], failing_meta, preferred_type)
    if counterexample and counterexample["name"] in failing_meta:
        chosen_meta = failing_meta[counterexample["name"]]
        chosen_trace = chosen_meta["trace"]
        result["error_category"] = chosen_meta["error_category"]
        result["error_type"] = chosen_meta["error_type"]
        result["error_message"] = chosen_meta["error_message"]
        result["error_line"] = chosen_meta["error_line"]
        result["traceback"] = chosen_meta["traceback"]
    else:
        chosen_trace = first_passing_trace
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
        result["error_line"] = None
        result["traceback"] = ""
    elif refinement_ready:
        result["status"] = "refinement_ready"
        result["state_code"] = "REFINEMENT_READY"
        if result["error_category"] == "none":
            result["error_category"] = "logic"
    else:
        result["status"] = "failed"
        result["state_code"] = "RUNTIME_ERR" if result["error_category"] == "runtime" else "LOGIC_ERR"

    result["quality"] = _analyze_code_quality(code, target_fn_name, all_passed, passed_ratio, result["test_results"])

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
