import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { bracketMatching, HighlightStyle, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { EditorState, Prec, RangeSet, StateEffect, StateField } from "@codemirror/state";
import { Decoration, drawSelection, EditorView, GutterMarker, gutterLineClass, highlightActiveLine, keymap, lineNumbers } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { useEffect, useRef } from "react";

export interface LineMark { line: number; kind: "error" | "trace" }

const setMark = StateEffect.define<LineMark | null>();
const gutterMark = { error: new (class extends GutterMarker { elementClass = "cm-mark-error"; })(), trace: new (class extends GutterMarker { elementClass = "cm-mark-trace"; })() };

const markField = StateField.define<{ lines: ReturnType<typeof Decoration.set>; gutter: RangeSet<GutterMarker> }>({
  create: () => ({ lines: Decoration.none, gutter: RangeSet.empty }),
  update(value, tr) {
    for (const e of tr.effects) {
      if (!e.is(setMark)) continue;
      if (!e.value || e.value.line < 1 || e.value.line > tr.state.doc.lines) return { lines: Decoration.none, gutter: RangeSet.empty };
      const from = tr.state.doc.line(e.value.line).from;
      return {
        lines: Decoration.set([Decoration.line({ class: `cm-mark-${e.value.kind}` }).range(from)]),
        gutter: RangeSet.of([gutterMark[e.value.kind].range(from)])
      };
    }
    return tr.docChanged ? { lines: value.lines.map(tr.changes), gutter: value.gutter.map(tr.changes) } : value;
  },
  provide: (f) => [EditorView.decorations.from(f, (v) => v.lines), gutterLineClass.from(f, (v) => v.gutter)]
});

const chalkHighlight = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.controlKeyword, t.definitionKeyword], color: "var(--chalk-yellow)" },
  { tag: [t.string, t.special(t.string)], color: "var(--chalk-green)" },
  { tag: [t.number, t.bool, t.null], color: "var(--chalk-coral)" },
  { tag: [t.function(t.variableName), t.function(t.definition(t.variableName))], color: "var(--chalk-blue)" },
  { tag: t.comment, color: "var(--chalk-dim)" }
]);

const boardTheme = EditorView.theme(
  {
    "&": { height: "100%", color: "var(--chalk)", fontSize: "var(--code-size)", backgroundColor: "transparent" },
    "&.cm-focused": { outline: "none" },
    ".cm-scroller": { fontFamily: "var(--mono)", lineHeight: "var(--code-line)", overflow: "auto" },
    ".cm-content": { padding: "var(--code-pad) 0", caretColor: "var(--chalk-yellow)" },
    ".cm-line": { padding: "0 8px" },
    ".cm-gutters": { backgroundColor: "var(--board)", color: "var(--chalk-dim)", border: "none" },
    ".cm-lineNumbers .cm-gutterElement": { padding: "0 12px 0 16px", minWidth: "48px" },
    ".cm-activeLine": { backgroundColor: "transparent" },
    "&.cm-focused .cm-activeLine:not([class*=cm-mark])": { backgroundColor: "rgb(255 255 255 / 0.06)" },
    ".cm-cursor": { borderLeft: "2px solid var(--chalk-yellow)" },
    "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground": { backgroundColor: "#3d7561" },
    "&.cm-focused .cm-matchingBracket": { backgroundColor: "#3d7561", outline: "1px solid var(--chalk-dim)" },
    ".cm-line.cm-mark-error": { backgroundColor: "#6b2f2a" },
    ".cm-gutterElement.cm-mark-error": { backgroundColor: "#6b2f2a", color: "#fff" },
    ".cm-line.cm-mark-trace": { backgroundColor: "#285068" },
    ".cm-gutterElement.cm-mark-trace": { backgroundColor: "#285068", color: "#fff" }
  },
  { dark: true }
);

interface Props { value: string; mark: LineMark | null; onChange: (code: string) => void; onRun: () => void; onLeave: () => void }

export function CodeEditor({ value, mark, onChange, onRun, onLeave }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const handlers = useRef({ onChange, onRun, onLeave });
  handlers.current = { onChange, onRun, onLeave };

  useEffect(() => {
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: value,
        extensions: [
          lineNumbers(), history(), drawSelection({ cursorBlinkRate: 0 }), indentOnInput(), bracketMatching(), highlightActiveLine(), EditorView.lineWrapping,
          indentUnit.of("    "), EditorState.tabSize.of(4), python(), syntaxHighlighting(chalkHighlight), boardTheme, markField,
          EditorView.contentAttributes.of({ "aria-label": "Chương trình Python của em" }),
          EditorView.updateListener.of((u) => u.docChanged && handlers.current.onChange(u.state.doc.toString())),
          Prec.highest(keymap.of([
            { key: "Mod-Enter", run: () => (handlers.current.onRun(), true) },
            { key: "Ctrl-Enter", run: () => (handlers.current.onRun(), true) },
            { key: "Escape", run: () => (handlers.current.onLeave(), true) }
          ])),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab])
        ]
      })
    });
    view.current = v;
    document.fonts?.ready.then(() => v.requestMeasure());
    return () => v.destroy();
    // Đổi bài thì component được gắn lại bằng key, nên value ở đây chỉ là giá trị ban đầu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const v = view.current!;
    if (v.state.doc.toString() !== value) v.dispatch({ changes: { from: 0, to: v.state.doc.length, insert: value } });
  }, [value]);

  const line = mark?.line;
  const kind = mark?.kind;
  useEffect(() => {
    const v = view.current!;
    const effects: StateEffect<unknown>[] = [setMark.of(line && kind ? { line, kind } : null)];
    if (line && line <= v.state.doc.lines) effects.push(EditorView.scrollIntoView(v.state.doc.line(line).from, { y: "nearest", yMargin: 40 }));
    v.dispatch({ effects });
  }, [line, kind]);

  return <div ref={host} className="code" />;
}
