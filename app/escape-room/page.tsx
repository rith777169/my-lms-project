"use client";
import { useEffect, useMemo, useState } from "react";

type StageKey = "format" | "debug" | "numbers" | "transform";
type Stage = {
  id: StageKey;
  title: string;
  instructions: string;
  placeholder?: string;
  validator: (input: string) => { ok: boolean; message?: string };
};

const STAGES: Stage[] = [
  {
    id: "format",
    title: "Format Code Correctly",
    instructions:
      "Fix the indentation and missing semicolon in this tiny JS snippet so it’s valid:\n\nfunction add(a,b){\nreturn a+b\n}\n",
    placeholder:
      "function add(a, b) {\n  return a + b;\n}\n",
    validator: (s) => {
      const ok = /function\s+add\(\s*a\s*,\s*b\s*\)\s*\{\s*return\s+a\s*\+\s*b\s*;\s*\}/m.test(s.trim());
      return ok ? { ok } : { ok, message: "Still not valid/clean enough." };
    },
  },
  {
    id: "debug",
    title: "Click the Bug to Debug",
    instructions:
      "Click the 🐛 icon to ‘fix’ the bug. (Simulates a simple debugging step.)",
    validator: (s) => ({ ok: s.trim() === "bug-fixed", message: "Click the bug icon!" }),
  },
  {
    id: "numbers",
    title: "Generate 0…1000",
    instructions:
      "Write code (pseudo or JS) that outputs ALL integers from 0 to 1000 inclusive, separated by commas.",
    placeholder: "for (let i=0;i<=1000;i++){ /* output i */ }",
    validator: (s) => {
      const cleaned = s.replace(/\s/g, "").toLowerCase();
      const ok =
        cleaned.includes("for(leti=0;i<=1000;i++)") ||
        cleaned.includes("for(i=0;i<=1000;i++)");
      return ok ? { ok } : { ok, message: "Show a loop up to 1000 inclusive." };
    },
  },
  {
    id: "transform",
    title: "Transform CSV → JSON",
    instructions:
      "Given CSV:\nname,age\nAna,20\nBen,21\n\nProvide JSON array: [{\"name\":\"Ana\",\"age\":20},{\"name\":\"Ben\",\"age\":21}]",
    placeholder: '[{"name":"Ana","age":20},{"name":"Ben","age":21}]',
    validator: (s) => {
      try {
        const val = JSON.parse(s);
        const ok = Array.isArray(val) && val.length === 2 && val[0].name && val[1].name;
        return ok ? { ok } : { ok, message: "Must be valid JSON array with objects." };
      } catch {
        return { ok: false, message: "Invalid JSON." };
      }
    },
  },
];

export default function EscapeRoom() {
  const [seconds, setSeconds] = useState<number>(300); // manual timer: 5 minutes
  const [activeIdx, setActiveIdx] = useState(0);
  const [inputs, setInputs] = useState<Record<StageKey, string>>({
    format: STAGES[0].placeholder ?? "",
    debug: "",
    numbers: STAGES[2].placeholder ?? "",
    transform: STAGES[3].placeholder ?? "",
  } as any);
  const [done, setDone] = useState<Record<StageKey, boolean>>({
    format: false,
    debug: false,
    numbers: false,
    transform: false,
  } as any);
  const [bgLoaded, setBgLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  // 👇 Feature flag: enable save only when NEXT_PUBLIC_ENABLE_SAVE=true
  const canSave = process.env.NEXT_PUBLIC_ENABLE_SAVE === "true";

  // timer tick
  useEffect(() => {
    if (seconds <= 0) return;
    const t = setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [seconds]);

  const stage = STAGES[activeIdx];
  const allCleared = useMemo(() => Object.values(done).every(Boolean), [done]);
  const timeDisplay = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  // complete check for current stage
  const check = () => {
    const v = stage.validator(inputs[stage.id] ?? "");
    if (v.ok) {
      setDone((d) => ({ ...d, [stage.id]: true }));
      console.log("[metric] stage.cleared", { stage: stage.id });
    }
    alert(v.ok ? "Stage cleared!" : v.message || "Not quite, try again.");
  };

  const next = () => setActiveIdx((i) => Math.min(i + 1, STAGES.length - 1));
  const prev = () => setActiveIdx((i) => Math.max(i - 1, 0));

  const clickBug = () => {
    setInputs((x) => ({ ...x, debug: "bug-fixed" }));
  };

  const saveProgress = async () => {
    if (!canSave) {
      setSaveMsg("Saving is disabled on the cloud demo.");
      return;
    }
    try {
      setSaving(true);
      setSaveMsg("");
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ inputs, done, secondsLeft: seconds, mode: "escape-room" }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = await res.json();
      setSaveMsg(`Saved record #${data.id}`);
      console.log("[metric] progress.create", { mode: "escape-room", secondsLeft: seconds });
    } catch (e: any) {
      setSaveMsg(`Save failed: ${e.message}`);
    } finally {
      setSaving(false);
    }
  };

  const container: React.CSSProperties = {
    minHeight: "calc(100vh - 160px)",
    padding: 16,
    borderRadius: 12,
    backgroundImage: "url(/escape-bg.jpg)",
    backgroundSize: "cover",
    backgroundPosition: "center",
    color: "#fff",
  };

  const overlay: React.CSSProperties = {
    background: "rgba(0,0,0,0.55)",
    borderRadius: 12,
    padding: 16,
  };

  return (
    <main>
      <div style={container} aria-label="Escape Room" role="region">
        <img src="/escape-bg.jpg" alt="Escape room background" style={{ display: "none" }} onLoad={() => setBgLoaded(true)} />
        <div style={overlay}>
          <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 12 }}>
            <strong>⏱ Timer:</strong> <span aria-live="polite">{timeDisplay}</span>
            <button onClick={() => setSeconds((s) => s + 60)} style={{ marginLeft: "auto" }} aria-label="Add 60 seconds">+60s</button>
            <button onClick={() => setSeconds((s) => Math.max(0, s - 60))} aria-label="Minus 60 seconds">-60s</button>
          </div>

          {!canSave && (
            <p role="note" style={{ background: "#222", padding: 8, borderRadius: 8, marginBottom: 8 }}>
              💡 Saving is disabled on the cloud demo. Enable locally by setting <code>NEXT_PUBLIC_ENABLE_SAVE=true</code>.
            </p>
          )}

          <nav aria-label="Stages" style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
            {STAGES.map((st, i) => (
              <button
                key={st.id}
                onClick={() => setActiveIdx(i)}
                aria-current={i === activeIdx ? "page" : undefined}
                style={{
                  padding: "6px 10px",
                  borderRadius: 8,
                  border: "1px solid #ddd",
                  background: i === activeIdx ? "#222" : "#333",
                  color: "#fff",
                }}
              >
                {done[st.id] ? "✅ " : "⬜ "} {st.title}
              </button>
            ))}
          </nav>

          <section aria-labelledby="stageTitle" style={{ background: "#111", padding: 12, borderRadius: 8, border: "1px solid #333" }}>
            <h2 id="stageTitle">{stage.title}</h2>
            <p style={{ whiteSpace: "pre-wrap" }}>{stage.instructions}</p>

            {stage.id === "debug" ? (
              <button onClick={clickBug} aria-label="Click bug" style={{ fontSize: 18, marginTop: 8 }}>🐛 Fix bug</button>
            ) : (
              <textarea
                value={inputs[stage.id] ?? ""}
                onChange={(e) => setInputs({ ...inputs, [stage.id]: e.target.value })}
                rows={8}
                style={{ width: "100%", marginTop: 8, fontFamily: "Consolas, monospace", fontSize: 13 }}
                aria-label="Stage input"
              />
            )}

            <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
              <button onClick={prev} disabled={activeIdx === 0}>Prev</button>
              <button onClick={check}>Check</button>
              <button onClick={next} disabled={activeIdx === STAGES.length - 1}>Next</button>
              <button
                onClick={saveProgress}
                disabled={saving || !canSave}
                title={!canSave ? "Saving is disabled on the cloud demo" : undefined}
              >
                {saving ? "Saving…" : canSave ? "Save Progress" : "Save Disabled (Cloud)"}
              </button>
              {saveMsg && <span aria-live="polite">{saveMsg}</span>}
            </div>
          </section>

          <div role="status" aria-live="polite" style={{ marginTop: 10 }}>
            {allCleared ? "🎉 All stages cleared! You escaped!" : (seconds <= 0 ? "💥 Time up! Try again." : null)}
          </div>
        </div>
      </div>
    </main>
  );
}
