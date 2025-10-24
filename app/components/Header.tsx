"use client";
import { useState } from "react";

export default function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: 12,
        borderBottom: "1px solid #eee",
      }}
    >
      <div><strong>Student #: 21134584 • Sodararith</strong></div>


      <nav aria-label="Main" style={{ position: "relative" }}>
        <button
          aria-label="Menu"
          onClick={() => setOpen(!open)}
          id="burger"
          style={{
            width: 34, height: 34, border: "1px solid #ddd", borderRadius: 6,
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            transition: "transform 200ms",
            transform: open ? "rotate(90deg)" : "rotate(0deg)", // CSS transform
          }}
        >
          <div style={{ width: 16, height: 2, background: "#333" }} />
        </button>

        {open && (
          <div
            role="menu"
            style={{
              position: "absolute", right: 0, top: 42,
              border: "1px solid #ddd", background: "#fff",
              padding: 8, borderRadius: 8, minWidth: 120,
            }}
          >
            <a href="/" role="menuitem" style={{ display: "block", padding: 6 }}>Home</a>
            <a href="/about" role="menuitem" style={{ display: "block", padding: 6 }}>About</a>
          </div>
        )}
      </nav>
    </header>
  );
}

<a href="/escape-room" role="menuitem" style={{ display: "block", padding: 6 }}>
  Escape Room
</a>

// ChatGPT is used to assist in code generation.