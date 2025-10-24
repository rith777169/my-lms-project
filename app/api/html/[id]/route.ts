import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // adjust to "../../../lib/prisma" if you don't use "@/"

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> } // 👈 Next.js 15 expects params as a Promise
) {
  const { id } = await context.params; // 👈 await the params
  const numericId = Number(id);
  if (!Number.isFinite(numericId)) {
    return new NextResponse("Bad id", { status: 400 });
  }

  const rec = await prisma.progress.findUnique({ where: { id: numericId } });
  if (!rec) {
    return new NextResponse("Not found", { status: 404 });
  }

  const inputs = safeParse(rec.inputsJson);
  const done = safeParse(rec.doneJson);

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Escape Output #${rec.id}</title>
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body style="font-family:Arial,Helvetica,sans-serif;padding:16px;line-height:1.45">
  <header>
    <h1 style="margin:0 0 12px">Escape Output #${rec.id}</h1>
    <p><strong>Mode:</strong> ${escapeHtml(rec.mode)} · <strong>Seconds Left:</strong> ${rec.secondsLeft}</p>
    <p><small>Created: ${rec.createdAt.toISOString()}</small></p>
    <hr />
  </header>
  <section aria-labelledby="inputs-h2">
    <h2 id="inputs-h2">Inputs</h2>
    <pre style="background:#f6f8fa;padding:12px;border-radius:8px;overflow:auto">${escapeHtml(JSON.stringify(inputs, null, 2))}</pre>
  </section>
  <section aria-labelledby="done-h2">
    <h2 id="done-h2">Completed</h2>
    <pre style="background:#f6f8fa;padding:12px;border-radius:8px;overflow:auto">${escapeHtml(JSON.stringify(done, null, 2))}</pre>
  </section>
</body>
</html>`;

  return new NextResponse(html, {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function safeParse(s: string) {
  try {
    return JSON.parse(s || "{}");
  } catch {
    return {};
  }
}

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
