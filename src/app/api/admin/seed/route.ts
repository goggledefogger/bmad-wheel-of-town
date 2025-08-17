import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  const token = req.headers.get("x-admin-token");
  if (token !== process.env.ADMIN_TOKEN)
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { puzzles } = await req.json();
  if (!Array.isArray(puzzles)) return NextResponse.json({ error: "Bad payload" }, { status: 400 });
  await prisma.puzzle.createMany({ data: puzzles.map((p: any) => ({
    phrase: String(p.phrase),
    category: String(p.category || "GENERAL"),
  }))});
  return NextResponse.json({ ok: true });
}
