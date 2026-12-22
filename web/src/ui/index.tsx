import { X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import type { ComponentProps, KeyboardEvent, ReactNode } from "react";

type Variant = "primary" | "outline" | "quiet" | "danger" | "run" | "chalk";

export function Button({ variant = "outline", className = "", ...rest }: ComponentProps<"button"> & { variant?: Variant }) {
  return <button type="button" className={`btn btn--${variant} ${className}`} {...rest} />;
}

interface FieldProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
  children: (a11y: { id: string; "aria-describedby"?: string; "aria-invalid"?: boolean }) => ReactNode;
}

/** Nhãn, gợi ý và lỗi luôn được nối với ô nhập cho trình đọc màn hình. */
export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId();
  const described = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children({ id, "aria-describedby": described || undefined, "aria-invalid": error ? true : undefined })}
      {hint && <span id={`${id}-hint`} className="field__hint">{hint}</span>}
      {error && <span id={`${id}-error`} className="field__error" role="alert">{error}</span>}
    </div>
  );
}

export function Dialog({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const el = ref.current;
    if (el && !el.open) el.showModal();
  }, []);
  return (
    <dialog ref={ref} className="dialog" aria-labelledby={titleId} onClose={onClose} onClick={(e) => e.target === ref.current && ref.current.close()}>
      <div className="dialog__head">
        <h2 id={titleId}>{title}</h2>
        <Button variant="quiet" aria-label="Đóng" onClick={() => ref.current?.close()}><X size={22} /></Button>
      </div>
      {children}
    </dialog>
  );
}

/** Phím mũi tên, Home, End cho một nhóm tab. */
export function moveTabFocus(e: KeyboardEvent<HTMLElement>) {
  const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'));
  const i = tabs.indexOf(document.activeElement as HTMLElement);
  const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
  if (i < 0 || to === undefined) return;
  e.preventDefault();
  const next = tabs[(to + tabs.length) % tabs.length];
  next.focus();
  next.click();
}

/** Hiển thị **đậm** và `mã` trong văn bản gợi ý mà không dùng HTML thô. */
export function RichText({ text }: { text: string }) {
  return String(text ?? "").split(/(\*\*[^*]+\*\*|`[^`]+`|\n)/).map((part, i) => {
    if (part === "\n") return <br key={i} />;
    if (/^\*\*.+\*\*$/.test(part)) return <strong key={i}><RichText text={part.slice(2, -2)} /></strong>;
    if (/^`.+`$/.test(part)) return <code key={i}>{part.slice(1, -1)}</code>;
    return part;
  });
}
