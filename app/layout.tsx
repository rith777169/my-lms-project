"use client";
import { useState, useEffect } from "react";
import Header from "./components/Header";
import CookieNotice from "./components/CookieNotice";



function Footer() {
  const today = new Date().toISOString().slice(0, 10);
  return (
    <footer
      style={{
        marginTop: 40,
        padding: 12,
        borderTop: "1px solid #eee",
        fontSize: 12,
      }}
    >
      © {new Date().getFullYear()} • Sodararith Suong • Student # 21134584 • {today}
    </footer>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");

  // load saved theme from cookie
  useEffect(() => {
    const match = document.cookie.match(/theme=(light|dark)/);
    if (match) setTheme(match[1] as "light" | "dark");
  }, []);

  // save theme to cookie whenever it changes
  useEffect(() => {
    document.cookie = `theme=${theme};path=/;max-age=31536000`; // 1 year
  }, [theme]);

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  const bg = theme === "light" ? "#fff" : "#111";
  const fg = theme === "light" ? "#000" : "#fff";

  return (
    <html lang="en">
      <body style={{ fontFamily: "Arial, Helvetica, sans-serif", background: bg, color: fg }}>
        <Header />
        <div style={{ padding: 16 }}>
          <button onClick={toggleTheme} style={{ marginBottom: 12 }}>
            Switch to {theme === "light" ? "Dark" : "Light"} Mode
          </button>
          {children}
        </div>
        <CookieNotice />
        <Footer />
      </body>
    </html>
  );
}
