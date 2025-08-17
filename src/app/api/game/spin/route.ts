import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { spinWheel } from "@/lib/game";

export async function POST() {
  const game = await prisma.game.findFirst({ orderBy: { createdAt: "desc" }, include: { puzzle: true } });
  if (!game) return NextResponse.json({ error: "No game" }, { status: 400 });
  const outcome = spinWheel();
  let bank = game.bank;
  if (outcome === "BANKRUPT") bank = 0;
  if (outcome === "LOSE_TURN") { /* nothing for v1 */ }
  const updated = await prisma.game.update({ where: { id: game.id }, data: { bank }, include: { puzzle: true } });
  return NextResponse.json({ outcome, game: {
    id: updated.id,
    masked: "",
    category: updated.puzzle.category,
    bank: updated.bank,
    total: updated.total,
    status: updated.status,
  }});
}
