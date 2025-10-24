"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header
      style={{
        background: "#111",
        color: "#fff",
        padding: "12px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <strong>My LMS</strong>

      <button
        onClick={() => setMenuOpen((v) => !v)}
        aria-label="Toggle navigation"
        style={{
          background: "transparent",
          color: "#fff",
          border: "1px solid #444",
          borderRadius: 6,
          padding: "4px 8px",
        }}
      >
        ☰
      </button>

      {menuOpen && (
        <nav
          role="menu"
          style={{
            position: "absolute",
            top: 60,
            right: 16,
            background: "#222",
            borderRadius: 8,
            padding: 8,
            boxShadow: "0 2px 6px rgba(0,0,0,0.4)",
          }}
        >
          <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
            <li>
              <Link
                href="/"
                role="menuitem"
                style={{
                  display: "block",
                  padding: "6px 10px",
                  background: pathname === "/" ? "#333" : "transparent",
                }}
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/escape-room"
                role="menuitem"
                style={{
                  display: "block",
                  padding: "6px 10px",
                  background: pathname === "/escape-room" ? "#333" : "transparent",
                }}
              >
                Escape Room
              </Link>
            </li>
            {/* External links can use <a> */}
            <li>
              <a
                href="https://nextjs.org"
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                style={{ display: "block", padding: "6px 10px" }}
              >
                Next.js Docs ↗
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
