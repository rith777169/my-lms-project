import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // if '@' alias isn't set, use: "../../../lib/prisma"

export async function POST(req: NextRequest) {
  try {
    const { inputs, done, secondsLeft, mode } = await req.json();
    if (!mode) return NextResponse.json({ error: "mode required" }, { status: 400 });

    // basic instrumentation
    console.log("[metric] progress.create", { mode, secondsLeft });

    const rec = await prisma.progress.create({
      data: {
        mode,
        inputsJson: JSON.stringify(inputs ?? {}),
        doneJson: JSON.stringify(done ?? {}),
        secondsLeft: Number(secondsLeft ?? 0),
      },
    });
    return NextResponse.json({ id: rec.id });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function GET() {
  const rows = await prisma.progress.findMany({ orderBy: { id: "desc" }, take: 20 });
  return NextResponse.json(rows);
}
