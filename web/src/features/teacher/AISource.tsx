import { useState } from "react";
import { showToast, updateSettings, useSession } from "../../session/store";
import type { AISettings } from "../../session/types";
import { Button, Field } from "../../ui";

const MODES: { id: AISettings["mode"]; label: string; body: string }[] = [
  { id: "offline_demo", label: "Gợi ý soạn sẵn", body: "Không cần API key. Gợi ý được chọn theo kết quả chạy của học sinh." },
  { id: "gemini", label: "Google Gemini", body: "Cần API key lấy tại Google AI Studio." },
  { id: "openai", label: "API tương thích OpenAI", body: "OpenAI, OpenRouter, Groq hoặc Ollama." }
];

export function AISource() {
  const { settings } = useSession();
  const [draft, setDraft] = useState(settings);
  const text = (key: keyof AISettings, label: string, type = "text", hint?: string) => (
    <Field label={label} hint={hint}>
      {(a) => <input {...a} type={type} autoComplete="off" value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />}
    </Field>
  );
  const keyHint = "Chỉ lưu trong trình duyệt của máy này.";

  return (
    <article>
      <h1>Nguồn AI</h1>
      <p className="lead">Chọn nguồn tạo gợi ý. Mọi nguồn đều đi qua hàng rào 3 lớp nên không đưa sẵn lời giải.</p>
      <form className="form" onSubmit={(e) => { e.preventDefault(); updateSettings(draft); showToast("Đã lưu nguồn AI."); }}>
        <fieldset>
          <legend className="sr-only">Nguồn gợi ý</legend>
          {MODES.map((m) => (
            <label key={m.id} className="choice">
              <input type="radio" name="mode" checked={draft.mode === m.id} onChange={() => setDraft({ ...draft, mode: m.id })} />
              <span><strong>{m.label}</strong><br />{m.body}</span>
            </label>
          ))}
        </fieldset>
        {draft.mode === "gemini" && <>{text("geminiKey", "API key", "password", keyHint)}{text("geminiModel", "Tên mô hình", "text", "Mặc định: gemini-3.5-flash-lite (khuyên dùng cho tài khoản AI Studio mới).")}</>}
        {draft.mode === "openai" && <>{text("openaiBaseUrl", "Địa chỉ API")}{text("openaiKey", "API key", "password", keyHint)}{text("openaiModel", "Tên mô hình")}</>}
        <Button variant="primary" type="submit">Lưu</Button>
      </form>
    </article>
  );
}
