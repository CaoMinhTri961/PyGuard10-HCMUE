export type Tier = 1 | 2 | 3 | 4;
export type StudyGroup = "EG" | "CG" | "TEST";

export interface TestCase { name: string; type: "normal" | "boundary"; args: unknown[]; expected: unknown }
export interface TestResult extends TestCase { actual: unknown; passed: boolean; error?: string }
export interface TraceStep { line: number; code: string; vars: Record<string, string> }

export interface Exercise {
  id: string; code: string; title: string; shortTitle: string; topic: string;
  description: string; starterCode: string; functionName: string; testCases: TestCase[];
}

export interface EvalResult {
  state_code: string; error_category: string; error_type: string; error_line: number | null; error_message: string;
  traceback: string; stdout: string; test_results: TestResult[]; passed_count: number; total_count: number;
  all_passed: boolean; refinement_unlocked: boolean; ast_signature: string;
  quality?: {
    total: number;
    scale?: number;
    breakdown: Record<"correctness" | "boundary" | "structure" | "readability", number>;
    max?: Record<"correctness" | "boundary" | "structure" | "readability", number>;
    feedback: string[];
  };
  trace_steps: TraceStep[]; trace_source_test: string; trace_truncated: boolean; minimal_counterexample: TestResult | null;
}

export interface HintResponse {
  headline: string; explanation: string; socratic_question: string; action_steps: string[];
  sgk_example?: string; refinement_tips: string[]; counterexample?: TestResult | null;
  guardrail_triggered?: boolean; injection_blocked?: boolean; canary_leaked?: boolean;
}

export interface Progress {
  code: string; lastRunCode: string | null; evalResult: EvalResult | null; lastSig: string | null; seenSigs: string[];
  firstErrorCategory: string; viewedTier1: boolean; viewedTier2: boolean; socraticAnswer: string;
  hints: Partial<Record<Tier, { response: HintResponse; usedMode: string; sig: string }>>; reflections: string[];
}

export interface AISettings {
  mode: "offline_demo" | "gemini" | "openai";
  geminiKey: string; geminiModel: string; openaiBaseUrl: string; openaiKey: string; openaiModel: string;
}

export interface LogEntry {
  id: number; timestamp: string; session_id?: string; study_group?: string; student_id: string; exercise_id: string; event_type: string; error_type: string; error_category: string;
  passed_tests: number; total_tests: number; hint_tier: number; quality_score: number;
  reflection_text: string; socratic_answer: string; note: string;
}

export interface Notice { tier: Tier; title: string; body: string; recovery: string }

export interface SessionState {
  studentId: string;
  studyGroup: StudyGroup;
  exerciseId: string;
  progress: Record<string, Progress>;
  python: { status: "loading" | "ready" | "error"; message: string };
  running: boolean;
  pendingTier: Tier | null;
  notice: Notice | null;
  settings: AISettings;
  toast: string;
  logVersion: number;
}
