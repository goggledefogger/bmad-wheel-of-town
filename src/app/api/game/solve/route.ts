import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { normalizePhrase, maskPhrase } from "@/lib/game";

export async function POST(req: NextRequest) {
  const { guess } = await req.json();
  const game = await prisma.game.findFirst({ orderBy: { createdAt: "desc" }, include: { puzzle: true } });
  if (!game) return NextResponse.json({ error: "No game" }, { status: 400 });
  const ok = normalizePhrase(guess) === normalizePhrase(game.puzzle.phrase);
  const status = ok ? "WON" : "LOST";
  const total = ok ? game.total + game.bank : game.total;
  const updated = await prisma.game.update({ where: { id: game.id }, data: { status, total }, include: { puzzle: true } });
  const masked = ok ? normalizePhrase(updated.puzzle.phrase) :
    maskPhrase(updated.puzzle.phrase, new Set(updated.revealed.split("").filter(Boolean)));
  return NextResponse.json({ game: {
    id: updated.id,
    masked,
    category: updated.puzzle.category,
    bank: updated.bank,
    total: updated.total,
    status: updated.status,
  }});
}
