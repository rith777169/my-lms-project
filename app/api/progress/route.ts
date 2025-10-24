import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

type ProgressPayload = {
  inputs?: Record<string, string>;
  done?: Record<string, boolean>;
  secondsLeft?: number;
  mode?: string;
};

const savingDisabled = process.env.NEXT_PUBLIC_ENABLE_SAVE !== "true";

export async function POST(req: NextRequest) {
  if (savingDisabled) {
    // No-op in cloud (keeps Vercel happy without a DB)
    return NextResponse.json({ disabled: true }, { status: 200 });
  }

  try {
    const body = (await req.json()) as ProgressPayload;
    const { inputs = {}, done = {}, secondsLeft = 0, mode } = body;

    if (!mode) {
      return NextResponse.json({ error: "mode required" }, { status: 400 });
    }

    console.log("[metric] progress.create", { mode, secondsLeft });

    const rec = await prisma.progress.create({
      data: {
        mode,
        inputsJson: JSON.stringify(inputs),
        doneJson: JSON.stringify(done),
        secondsLeft: Number(secondsLeft),
      },
    });
    return NextResponse.json({ id: rec.id });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET() {
  if (savingDisabled) {
    return NextResponse.json({ disabled: true, items: [] }, { status: 200 });
  }

  const rows = await prisma.progress.findMany({
    orderBy: { id: "desc" },
    take: 20,
  });
  return NextResponse.json(rows);
}
