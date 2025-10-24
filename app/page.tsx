// feature: tabs builder (add/remove/edit + output)

"use client";
import { useEffect, useState } from "react";

type Tab = { title: string; content: string };

export default function Home() {
  const [tabs, setTabs] = useState<Tab[]>([
    { title: "Step 1", content: "Install VS Code" },
  ]);
  const [current, setCurrent] = useState(0);
  const [outputHtml, setOutputHtml] = useState<string>("");

  // ---------- persistence ----------
  useEffect(() => {
    const raw = localStorage.getItem("tabs");
    if (raw) {
      try {
        const saved: Tab[] = JSON.parse(raw);
        if (Array.isArray(saved) && saved.length) {
          setTabs(saved.slice(0, 15));
          setCurrent(0);
        }
      } catch {}
    }
  }, []);
  useEffect(() => {
    localStorage.setItem("tabs", JSON.stringify(tabs));
  }, [tabs]);

  // ---------- actions ----------
  const addTab = () => {
    if (tabs.length >= 15) return;
    const next = [...tabs, { title: `Step ${tabs.length + 1}`, content: "" }];
    setTabs(next);
    setCurrent(next.length - 1);
  };
  const removeCurrent = () => {
    const next = tabs.filter((_, i) => i !== current);
    setTabs(next.length ? next : [{ title: "Step 1", content: "" }]);
    setCurrent((i) => Math.max(0, Math.min(i, next.length - 1)));
  };
  const updateTitle = (v: string) =>
    setTabs((ts) => ts.map((t, i) => (i === current ? { ...t, title: v } : t)));
  const updateContent = (v: string) =>
    setTabs((ts) => ts.map((t, i) => (i === current ? { ...t, content: v } : t)));

  // ---------- generator ----------
  const buildOutput = () => {
    const safeTitle = (s: string) => escapeHtml(s || "");
    const safeContent = (s: string) =>
      escapeHtml(s || "").replace(/\n/g, "<br/>");

    // Buttons
    const buttons = tabs
      .map((t, i) => {
        const title = safeTitle(t.title || "Step " + (i + 1));
        const selected = i === 0 ? "true" : "false";
        const bg = i === 0 ? "#e0e0e0" : "#f9f9f9";
        return (
          '<button id="tab-' +
          i +
          '" role="tab" aria-selected="' +
          selected +
          '" aria-controls="panel-' +
          i +
          '" onclick="selectTab(' +
          i +
          ')" style="margin-right:6px; padding:8px 12px; border:1px solid #ccc; border-bottom:none; cursor:pointer; background:' +
          bg +
          '; border-top-left-radius:6px; border-top-right-radius:6px;">' +
          title +
          "</button>"
        );
      })
      .join("");

    // Panels
    const panels = tabs
      .map((t, i) => {
        return (
          '<div id="panel-' +
          i +
          '" role="tabpanel" aria-labelledby="tab-' +
          i +
          '" style="padding:12px; border:1px solid #ccc; border-radius:0 6px 6px 6px; display:' +
          (i === 0 ? "block" : "none") +
          ';">' +
          safeContent(t.content || "") +
          "</div>"
        );
      })
      .join("");

    const script =
      `<script>
(function(){
  var total=${tabs.length};
  function $(id){return document.getElementById(id);}
  window.selectTab=function(i){
    for(var k=0;k<total;k++){
      var b=$("tab-"+k), p=$("panel-"+k);
      var sel=k===i;
      b.setAttribute("aria-selected", sel?"true":"false");
      b.style.background = sel ? "#e0e0e0" : "#f9f9f9";
      p.style.display = sel ? "block" : "none";
    }
  };
})();
</script>`.trim();

    const html =
      '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/></head>' +
      '<body style="font-family:Arial,Helvetica,sans-serif;padding:16px">' +
      '<div role="tablist" aria-label="Tabs" style="display:flex;align-items:flex-end;margin-bottom:0">' +
      buttons +
      "</div>" +
      panels +
      script +
      "</body></html>";

    setOutputHtml(html);
  };

  const copyOutput = async () => {
    if (!outputHtml) return;
    await navigator.clipboard.writeText(outputHtml);
    alert("Output copied!");
  };

  // ---------- styles ----------
  const row: React.CSSProperties = { display: "grid", gridTemplateColumns: "260px 1fr 360px", gap: 16 };
  const panel: React.CSSProperties = { border: "1px solid #ddd", borderRadius: 8, padding: 12 };
  const topNav: React.CSSProperties = {
    display: "flex", gap: 12, alignItems: "center", borderBottom: "1px solid #ddd", paddingBottom: 8, marginBottom: 16,
  };

  return (
    <main>
      <div style={topNav}>
        <a href="#" style={{ textDecoration: "none" }}><strong>Tabs</strong></a>
        <a href="#" style={{ textDecoration: "none" }}>Pre-lab Questions</a>
        <a href="#" style={{ textDecoration: "none" }}>Escape Room</a>
        <a href="#" style={{ textDecoration: "none" }}>Coding Races</a>
        <a href="/about" style={{ marginLeft: "auto", textDecoration: "none" }}>About</a>
      </div>

      <h1 style={{ margin: "0 0 12px 0" }}>Tabs</h1>

      <div style={row}>
        {/* LEFT: Tab headers */}
        <div style={panel}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <strong>Tabs Headers:</strong>
            <button onClick={addTab} aria-label="Add tab">[+]</button>
          </div>

          <div role="tablist" aria-label="Steps">
            {tabs.map((t, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                role="tab"
                aria-selected={current === i}
                style={{
                  width: "100%",
                  textAlign: "left",
                  margin: "6px 0",
                  padding: "8px 10px",
                  border: current === i ? "2px solid #666" : "1px solid #ccc",
                  background: current === i ? "#eee" : "transparent",
                  borderRadius: 6,
                  cursor: "pointer",
                }}
              >
                {t.title || `Step ${i + 1}`}
              </button>
            ))}
          </div>
        </div>

        {/* MIDDLE: Tab editor */}
        <div style={panel}>
          <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
            <label htmlFor="title"><strong>Title</strong></label>
            <input
              id="title"
              value={tabs[current]?.title ?? ""}
              onChange={(e) => updateTitle(e.target.value)}
              style={{ flex: 1, padding: 6 }}
            />
            <button onClick={removeCurrent} aria-label="Remove current tab">Remove</button>
          </div>

          <div>
            <label htmlFor="content"><strong>Tabs Content</strong></label>
            <textarea
              id="content"
              value={tabs[current]?.content ?? ""}
              onChange={(e) => updateContent(e.target.value)}
              rows={12}
              style={{ width: "100%", marginTop: 6 }}
              placeholder="Write the content for this tab..."
            />
          </div>
        </div>

        {/* RIGHT: Output area */}
        <div style={panel}>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button onClick={buildOutput}>Output</button>
            <button onClick={copyOutput} disabled={!outputHtml}>Copy</button>
          </div>
          <textarea
            readOnly
            value={outputHtml}
            placeholder="Click Output to generate the HTML..."
            rows={16}
            style={{ width: "100%", marginTop: 8, fontFamily: "Consolas, monospace", fontSize: 12 }}
          />
        </div>
      </div>
    </main>
  );
}

// helper to escape HTML entities
function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}


// ChatGPT is used to assist in code generation.