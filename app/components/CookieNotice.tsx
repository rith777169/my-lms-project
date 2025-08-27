"use client";
import { useState, useEffect } from "react";

export default function CookieNotice() {
  const [accepted, setAccepted] = useState(true);

  useEffect(() => {
    const seen = document.cookie.includes("cookiesAccepted=true");
    if (!seen) setAccepted(false);
  }, []);

  const accept = () => {
    document.cookie = "cookiesAccepted=true;path=/;max-age=31536000";
    setAccepted(true);
  };

  if (accepted) return null;

  return (
    <div
      style={{
        position: "fixed",
        bottom: 20,
        left: 20,
        right: 20,
        padding: 12,
        background: "#333",
        color: "#fff",
        borderRadius: 6,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        zIndex: 1000,
      }}
    >
      <span>This site uses cookies to save your settings.</span>
      <button onClick={accept} style={{ marginLeft: 12 }}>OK</button>
    </div>
  );
}
