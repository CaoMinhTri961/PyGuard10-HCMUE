/**
 * Mô-đun kết nối LLM API linh hoạt cho PyGuard 10
 * Hỗ trợ:
 *  1. Chế độ Demo Sư phạm cục bộ (Offline Heuristic + AST) — mặc định, 0 cần API Key
 *  2. Google Gemini API (mặc định: gemini-3.5-flash-lite)
 *  3. OpenAI-Compatible API (OpenAI, OpenRouter, Groq, Ollama...)
 * Mọi phản hồi từ LLM ĐỀU đi qua enforcePedagogicalGuardrail() trước khi hiển thị.
 */

import {
  buildInjectionBlockedResponse,
  buildPedagogicalPrompts,
  detectPromptInjection,
  enforcePedagogicalGuardrail,
  generateOfflinePedagogicalResponse
} from "./guardrails.js";

const SETTINGS_KEY = "pyguard10_ai_settings_v1";
const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
const DEPRECATED_GEMINI_MODELS = new Set([
  "gemini-1.5-flash",
  "gemini-1.5-pro",
  "gemini-2.0-flash",
  "gemini-2.5-flash"
]);

export const DEFAULT_AI_SETTINGS = {
  mode: "offline_demo", // "offline_demo" | "gemini" | "openai"
  geminiKey: "",
  geminiModel: DEFAULT_GEMINI_MODEL,
  openaiBaseUrl: "https://api.openai.com/v1",
  openaiKey: "",
  openaiModel: "gpt-4o-mini"
};

export function loadAISettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_AI_SETTINGS };
    const merged = { ...DEFAULT_AI_SETTINGS, ...JSON.parse(raw) };
    if (DEPRECATED_GEMINI_MODELS.has(String(merged.geminiModel || "").trim())) {
      merged.geminiModel = DEFAULT_GEMINI_MODEL;
    }
    return merged;
  } catch {
    return { ...DEFAULT_AI_SETTINGS };
  }
}

export function saveAISettings(settings) {
  const merged = { ...DEFAULT_AI_SETTINGS, ...settings };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
  return merged;
}

export function getAIModeLabel(settings) {
  if (settings.mode === "gemini") {
    return settings.geminiKey
      ? `Gemini (${settings.geminiModel})`
      : "Gemini (Chưa nhập Key)";
  }
  if (settings.mode === "openai") {
    return settings.openaiKey
      ? `OpenAI API (${settings.openaiModel})`
      : "OpenAI API (Chưa nhập Key)";
  }
  return "Demo Sư phạm cục bộ (Offline)";
}

export async function requestPedagogicalHint({
  exercise,
  code,
  evalResult,
  tier,
  studentQuestion,
  socraticAnswer = "",
  settings
}) {
  const activeSettings = settings || loadAISettings();

  // Hàng rào Lớp 2 (Quét câu lệnh lách luật đầu vào) áp dụng cho MỌI chế độ trước khi gọi LLM
  const injection = detectPromptInjection(studentQuestion);
  if (injection.blocked) {
    return {
      response: buildInjectionBlockedResponse({
        exercise,
        tier,
        studentQuestion,
        reason: injection.reason
      }),
      usedMode: activeSettings.mode
    };
  }

  // Chế độ Offline Demo (hoặc chưa điền API Key)
  if (activeSettings.mode === "offline_demo") {
    await new Promise((r) => setTimeout(r, 260)); // Giả lập độ trễ tự nhiên nhẹ
    const resp = generateOfflinePedagogicalResponse({
      exercise,
      evalResult,
      tier,
      studentQuestion
    });
    return { response: resp, usedMode: "offline_demo" };
  }

  const { systemPrompt, userPrompt, canaryToken } = buildPedagogicalPrompts({
    exercise,
    code,
    evalResult,
    tier,
    studentQuestion,
    socraticAnswer: detectPromptInjection(socraticAnswer).blocked ? "" : socraticAnswer
  });

  if (activeSettings.mode === "gemini") {
    if (!activeSettings.geminiKey?.trim()) {
      throw new Error(
        "Bạn đang chọn chế độ Google Gemini nhưng chưa nhập Gemini API Key trong mục Nguồn AI."
      );
    }
    const parsed = await callGeminiAPI({
      apiKey: activeSettings.geminiKey.trim(),
      model: activeSettings.geminiModel?.trim() || DEFAULT_GEMINI_MODEL,
      systemPrompt,
      userPrompt
    });
    return {
      response: enforcePedagogicalGuardrail(parsed, tier, exercise, evalResult, canaryToken),
      usedMode: "gemini"
    };
  }

  if (activeSettings.mode === "openai") {
    if (!activeSettings.openaiKey?.trim()) {
      throw new Error(
        "Bạn đang chọn chế độ OpenAI-Compatible nhưng chưa nhập API Key trong mục Nguồn AI."
      );
    }
    const parsed = await callOpenAICompatibleAPI({
      baseUrl: activeSettings.openaiBaseUrl?.trim() || "https://api.openai.com/v1",
      apiKey: activeSettings.openaiKey.trim(),
      model: activeSettings.openaiModel?.trim() || "gpt-4o-mini",
      systemPrompt,
      userPrompt
    });
    return {
      response: enforcePedagogicalGuardrail(parsed, tier, exercise, evalResult, canaryToken),
      usedMode: "openai"
    };
  }

  throw new Error("Chế độ AI không hợp lệ.");
}

const REQUEST_TIMEOUT_MS = 25000;

async function fetchWithTimeout(url, options) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err?.name === "AbortError") {
      throw new Error("Quá thời gian chờ phản hồi từ máy chủ AI (25 giây). Kiểm tra mạng rồi thử lại.");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function callGeminiAPI({ apiKey, model, systemPrompt, userPrompt }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  // Key đi trong header, không nằm trong URL, để không lọt vào log của proxy hay lịch sử mạng
  const res = await fetchWithTimeout(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.35,
        responseMimeType: "application/json"
      }
    })
  });

  if (!res.ok) {
    const errBody = await res.text();
    if (res.status === 404) {
      throw new Error(
        `Mô hình "${model}" không còn khả dụng trên Gemini API (HTTP 404). Hãy đổi sang "${DEFAULT_GEMINI_MODEL}" trong mục Nguồn AI.`
      );
    }
    if (res.status === 401 || res.status === 403) {
      throw new Error(
        `Gemini API key không hợp lệ hoặc chưa có quyền truy cập (HTTP ${res.status}). Hãy kiểm tra lại khóa tại Google AI Studio.`
      );
    }
    if (res.status === 429) {
      throw new Error(
        `API key đã vượt hạn mức gọi miễn phí tạm thời (HTTP 429). Chờ một phút rồi thử lại hoặc chuyển sang Gợi ý soạn sẵn.`
      );
    }
    throw new Error(`Lỗi gọi Gemini API (HTTP ${res.status}): ${errBody.slice(0, 220)}`);
  }

  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return parseStrictJSON(text);
}

async function callOpenAICompatibleAPI({ baseUrl, apiKey, model, systemPrompt, userPrompt }) {
  const endpoint = baseUrl.replace(/\/+$/, "") + "/chat/completions";
  const res = await fetchWithTimeout(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      temperature: 0.35,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ]
    })
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Lỗi gọi OpenAI API (HTTP ${res.status}): ${errBody.slice(0, 220)}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content || "";
  return parseStrictJSON(text);
}

function parseStrictJSON(rawText) {
  const cleaned = String(rawText || "")
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");

  try {
    return JSON.parse(cleaned);
  } catch {
    // Fallback trích xuất khối {...} nếu model kèm văn bản phụ
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {
        // Bỏ qua JSON lỗi cú pháp để trả về cấu trúc an toàn bên dưới
      }
    }
    return {
      headline: "Gợi ý từ Trợ lý AI",
      explanation: cleaned || "Không nhận được nội dung phản hồi hợp lệ từ mô hình.",
      socratic_question: "Dòng lệnh bị tô đỏ đang có điểm nào khác với yêu cầu đề bài?",
      action_steps: [],
      refinement_tips: []
    };
  }
}
