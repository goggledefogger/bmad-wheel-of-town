import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { maskPhrase, countOccurrences } from "@/lib/game";

export async function POST(req: NextRequest) {
  const { letter } = await req.json();
  const game = await prisma.game.findFirst({ orderBy: { createdAt: "desc" }, include: { puzzle: true } });
  if (!game) return NextResponse.json({ error: "No game" }, { status: 400 });
  const L = String(letter ?? "").toUpperCase();
  if (!/^[A-Z]$/.test(L)) return NextResponse.json({ error: "Invalid letter" }, { status: 400 });

  const revealedSet = new Set(game.revealed.split("").filter(Boolean));
  if (revealedSet.has(L)) return NextResponse.json({ error: "Already revealed" }, { status: 400 });

  const occ = countOccurrences(game.puzzle.phrase, L);
  if (occ > 0) {
    revealedSet.add(L);
    const bank = game.bank + occ * 500;
    const masked = maskPhrase(game.puzzle.phrase, revealedSet);
    const status = masked.includes("_") ? "IN_PROGRESS" : "WON";
    const updated = await prisma.game.update({
      where: { id: game.id },
      data: {
        revealed: [...revealedSet].join(""),
        bank,
        status,
        total: status === "WON" ? game.total + bank : game.total,
      },
      include: { puzzle: true }
    });
    return NextResponse.json({ game: {
      id: updated.id,
      masked,
      category: updated.puzzle.category,
      bank: updated.bank,
      total: updated.total,
      status: updated.status,
    }});
  } else {
    return NextResponse.json({ game: {
      id: game.id,
      masked: maskPhrase(game.puzzle.phrase, revealedSet),
      category: game.puzzle.category,
      bank: game.bank,
      total: game.total,
      status: game.status,
    }});
  }
}
