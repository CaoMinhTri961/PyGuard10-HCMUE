import json
import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).resolve().parent.parent
HARNESS_PY = ROOT / "web" / "src" / "core" / "harness.py"


def load_harness():
    harness_code = HARNESS_PY.read_text(encoding="utf-8")
    ns = {}
    exec(harness_code, ns)
    return ns


HARNESS = load_harness()
EVAL_FN = HARNESS["evaluate_student_code"]
AST_SIG_FN = HARNESS["_compute_ast_signature"]


class TestPyodideHarness(unittest.TestCase):
    def setUp(self):
        self.tcs_ex03 = json.dumps([
            {"name": "Test thường: n=5", "type": "normal", "args": [5], "expected": 6},
            {"name": "Test biên: n=6", "type": "boundary", "args": [6], "expected": 12},
            {"name": "Test biên: n=2", "type": "boundary", "args": [2], "expected": 2},
            {"name": "Test biên: n=1", "type": "boundary", "args": [1], "expected": 0},
            {"name": "Test biên: n=-4", "type": "boundary", "args": [-4], "expected": 0},
        ])

    def test_ast_signature_ignores_whitespace_and_comments(self):
        c1 = "def f(x):\n    return x + 1\n"
        c2 = "# comment line\n\ndef f(x):\n    return x + 1   # inline comment\n\n"
        c3 = "def f(x):\n    return x + 2\n"
        self.assertEqual(AST_SIG_FN(c1), AST_SIG_FN(c2))
        self.assertNotEqual(AST_SIG_FN(c1), AST_SIG_FN(c3))
        self.assertTrue(AST_SIG_FN(c1).startswith("AST:"))

    def test_ast_signature_syntax_fallback_ignores_comments(self):
        bad1 = "def f(x)\n    return x\n"
        bad2 = "# thêm chú thích\ndef f(x)   \n    return x  # note\n"
        bad3 = "def f(x):\n    return x +\n"
        self.assertEqual(AST_SIG_FN(bad1), AST_SIG_FN(bad2))
        self.assertNotEqual(AST_SIG_FN(bad1), AST_SIG_FN(bad3))
        self.assertTrue(AST_SIG_FN(bad1).startswith("RAW:"))

    def test_syntax_error_classification(self):
        code = "def tong_so_chan(n)\n    return 0\n"
        res = json.loads(EVAL_FN(code, "tong_so_chan", self.tcs_ex03))
        self.assertEqual(res["state_code"], "SYNTAX_ERR")
        self.assertEqual(res["error_category"], "syntax")
        self.assertEqual(res["error_type"], "SyntaxError")
        self.assertEqual(res["error_line"], 1)
        self.assertFalse(res["refinement_unlocked"])
        self.assertIsNone(res["minimal_counterexample"])

    def test_runtime_error_index_error(self):
        tcs = json.dumps([
            {"name": "t1", "type": "normal", "args": [[7.5, 8.0]], "expected": [8.0, 1]},
            {"name": "t2", "type": "boundary", "args": [[]], "expected": [0, 0]},
        ])
        code = (
            "def thong_ke_diem(ds):\n"
            "    m = ds[0]\n"
            "    for i in range(len(ds) + 1):\n"
            "        if ds[i] > m: m = ds[i]\n"
            "    return (m, 1)\n"
        )
        res = json.loads(EVAL_FN(code, "thong_ke_diem", tcs))
        self.assertEqual(res["state_code"], "RUNTIME_ERR")
        self.assertEqual(res["error_category"], "runtime")
        self.assertEqual(res["error_type"], "IndexError")
        self.assertFalse(res["refinement_unlocked"])

    def test_runtime_error_infinite_loop_guard(self):
        code = "def tong_so_chan(n):\n    while True:\n        x = 1\n"
        res = json.loads(EVAL_FN(code, "tong_so_chan", self.tcs_ex03))
        self.assertEqual(res["state_code"], "RUNTIME_ERR")
        self.assertEqual(res["error_category"], "runtime")
        self.assertEqual(res["error_type"], "InfiniteLoopError")
        self.assertFalse(res["refinement_unlocked"])

    def test_logic_error_and_minimal_counterexample(self):
        code = (
            "def tong_so_chan(n):\n"
            "    tong = 0\n"
            "    for i in range(1, n):\n"
            "        if i % 2 == 0:\n"
            "            tong += i\n"
            "    return tong\n"
        )
        res = json.loads(EVAL_FN(code, "tong_so_chan", self.tcs_ex03))
        self.assertEqual(res["state_code"], "LOGIC_ERR")
        self.assertEqual(res["passed_count"], 3)
        self.assertEqual(res["total_count"], 5)
        self.assertFalse(res["refinement_unlocked"])
        self.assertIsNotNone(res["minimal_counterexample"])
        self.assertIn(res["minimal_counterexample"]["args"], ([2], [6]))
        self.assertGreater(len(res["trace_steps"]), 0)

    def test_refinement_ready_at_80_percent(self):
        # Passes 4/5 = 80%, fails only n=2
        code = (
            "def tong_so_chan(n):\n"
            "    if n <= 2:\n"
            "        return 0\n"
            "    tong = 0\n"
            "    for i in range(2, n + 1, 2):\n"
            "        tong += i\n"
            "    return tong\n"
        )
        res = json.loads(EVAL_FN(code, "tong_so_chan", self.tcs_ex03))
        self.assertEqual(res["passed_count"], 4)
        self.assertEqual(res["state_code"], "REFINEMENT_READY")
        self.assertTrue(res["refinement_unlocked"])
        self.assertFalse(res["all_passed"])
        self.assertEqual(res["minimal_counterexample"]["args"], [2])

    def test_full_pass_and_rubric_quality(self):
        code = (
            "# Tính tổng số chẵn từ 1 đến n\n"
            "# Dùng bước nhảy 2 (Pythonic, không cần if)\n"
            "def tong_so_chan(n):\n"
            "    tong_chan = 0\n"
            "    for so in range(2, n + 1, 2):\n"
            "        tong_chan += so\n"
            "    return tong_chan\n"
        )
        res = json.loads(EVAL_FN(code, "tong_so_chan", self.tcs_ex03))
        self.assertTrue(res["all_passed"])
        self.assertEqual(res["state_code"], "REFINEMENT_READY")
        self.assertEqual(res["quality"]["scale"], 10)
        self.assertEqual(res["quality"]["total"], 10.0)
        self.assertEqual(res["quality"]["breakdown"], {"correctness": 4.0, "boundary": 2.0, "structure": 2.0, "readability": 2.0})
        self.assertEqual(res["quality"]["feedback"], [])
        self.assertIsNone(res["minimal_counterexample"])

    def test_rubric_does_not_penalize_exercise_param_names(self):
        # Bài 4 dùng đúng tên tham số m, n của đề bài vẫn phải đạt 10/10
        tcs4 = json.dumps([
            {"name": "thuong", "type": "normal", "args": [12, 18], "expected": 6},
            {"name": "bien0", "type": "boundary", "args": [0, 8], "expected": 8},
            {"name": "bien_am", "type": "boundary", "args": [-12, 18], "expected": 6},
        ])
        code4 = (
            "# Tìm ƯCLN Euclid\n"
            "# Xử lý số âm và 0\n"
            "def tim_ucln(m, n):\n"
            "    m, n = abs(m), abs(n)\n"
            "    if m == 0:\n"
            "        return n\n"
            "    if n == 0:\n"
            "        return m\n"
            "    while m != n:\n"
            "        if m > n:\n"
            "            m = m - n\n"
            "        else:\n"
            "            n = n - m\n"
            "    return m\n"
        )
        res4 = json.loads(EVAL_FN(code4, "tim_ucln", tcs4))
        self.assertTrue(res4["all_passed"])
        self.assertEqual(res4["quality"]["total"], 10.0)

    def test_trace_follows_minimal_counterexample(self):
        # n = 60 sai trước nhưng n = 6 mới là phản ví dụ nhỏ nhất
        tcs = json.dumps([
            {"name": "lớn", "type": "boundary", "args": [60], "expected": 930},
            {"name": "nhỏ", "type": "boundary", "args": [6], "expected": 12},
        ])
        code = "def f(n):\n    t = 0\n    for i in range(1, n):\n        if i % 2 == 0:\n            t += i\n    return t\n"
        res = json.loads(EVAL_FN(code, "f", tcs))
        self.assertEqual(res["minimal_counterexample"]["name"], "nhỏ")
        self.assertEqual(res["trace_source_test"], "nhỏ")
        self.assertEqual(res["trace_steps"][0]["vars"]["n"], "6")

    def test_top_level_assign_infinite_loop_does_not_hang(self):
        tcs = json.dumps([{"name": "t1", "type": "normal", "args": [12, 18], "expected": 6}])
        code = (
            "def tim_ucln(m, n):\n"
            "    while m != n:\n"
            "        if m > n: m = m - n\n"
            "        else: n = n - n\n"
            "    return m\n"
            "kq = tim_ucln(12, 18)\n"
        )
        res = json.loads(EVAL_FN(code, "tim_ucln", tcs))
        self.assertEqual(res["state_code"], "RUNTIME_ERR")
        self.assertEqual(res["error_type"], "InfiniteLoopError")

    def test_mutable_list_arg_preserved_in_test_results(self):
        tcs = json.dumps([
            {"name": "t1", "type": "normal", "args": [[7.5, 8.0, 9.5, 6.0]], "expected": [9.5, 2]},
        ])
        code = (
            "def thong_ke_diem(ds):\n"
            "    ds.sort()\n"
            "    return (ds.pop(), 0)\n"
        )
        res = json.loads(EVAL_FN(code, "thong_ke_diem", tcs))
        self.assertEqual(res["test_results"][0]["args"], [[7.5, 8.0, 9.5, 6.0]])

    def test_top_level_print_error_does_not_mask_logic_error(self):
        tcs = json.dumps([
            {"name": "t1", "type": "normal", "args": [8, 7.5, 9], "expected": 8.3},
            {"name": "t2", "type": "boundary", "args": [0, 0, 0], "expected": 0.0},
        ])
        code = (
            "def tinh_dtb(tx, gk, ck):\n"
            "    return round(tx + gk * 2 + ck * 3 / 6, 1)\n"
            "print(tinh_dtb(8, 7.5))\n"
        )
        res = json.loads(EVAL_FN(code, "tinh_dtb", tcs))
        self.assertEqual(res["state_code"], "LOGIC_ERR")
        self.assertEqual(res["error_type"], "WrongAnswer")

    def test_counterexample_trace_and_error_line_synchronized(self):
        # Bài 4: (0, 8) dừng sau 5 bước (WrongAnswer), (12, 18) mới bị InfiniteLoopError
        tcs4 = json.dumps([
            {"name": "thuong", "type": "normal", "args": [12, 18], "expected": 6},
            {"name": "bien0", "type": "boundary", "args": [0, 8], "expected": 8},
        ])
        code4 = (
            "def tim_ucln(m, n):\n"
            "    while m != n:\n"
            "        if m > n: m = m - n\n"
            "        else: n = n - n\n"
            "    return m\n"
        )
        res4 = json.loads(EVAL_FN(code4, "tim_ucln", tcs4))
        self.assertEqual(res4["error_type"], "InfiniteLoopError")
        self.assertEqual(res4["minimal_counterexample"]["name"], "thuong")
        self.assertEqual(res4["trace_source_test"], "thuong")
        self.assertEqual(len(res4["trace_steps"]), 60)

        # Bài 5: [8.0] lỗi dòng 5 trong vòng lặp (>1 bước), [] lỗi dòng 2 (1 bước)
        tcs5 = json.dumps([
            {"name": "mot_pt", "type": "boundary", "args": [[8.0]], "expected": [8.0, 1]},
            {"name": "rong", "type": "boundary", "args": [[]], "expected": [0, 0]},
        ])
        code5 = (
            "def thong_ke_diem(ds):\n"
            "    m = ds[0]\n"
            "    for i in range(len(ds) + 1):\n"
            "        if ds[i] > m:\n"
            "            m = ds[i]\n"
            "    return (m, 1)\n"
        )
        res5 = json.loads(EVAL_FN(code5, "thong_ke_diem", tcs5))
        self.assertEqual(res5["minimal_counterexample"]["name"], "mot_pt")
        self.assertEqual(res5["trace_source_test"], "mot_pt")
        self.assertEqual(res5["error_line"], 4)
        self.assertGreater(len(res5["trace_steps"]), 1)

    def test_input_call_returns_friendly_vietnamese_error(self):
        tcs = json.dumps([{"name": "t1", "type": "normal", "args": [5], "expected": 6}])
        code = "def tong_so_chan(n):\n    x = int(input('Nhap n: '))\n    return x\n"
        res = json.loads(EVAL_FN(code, "tong_so_chan", tcs))
        self.assertEqual(res["state_code"], "RUNTIME_ERR")
        self.assertEqual(res["error_type"], "RuntimeError")
        self.assertIn("tham số của hàm 'tong_so_chan'", res["error_message"])


if __name__ == "__main__":
    unittest.main()
