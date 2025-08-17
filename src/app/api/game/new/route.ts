import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getOrCreatePlayerId } from "@/lib/player";
import { maskPhrase } from "@/lib/game";

interface Puzzle {
  id: string;
  phrase: string;
  category: string;
}

export async function POST() {
  const playerId = await getOrCreatePlayerId();
  const count = await prisma.puzzle.count();
  if (count === 0) {
    await prisma.puzzle.createMany({ data: [
      { phrase: "HELLO WORLD", category: "PHRASE" },
      { phrase: "WHEEL OF FORTUNE", category: "TITLE" },
      { phrase: "FULL STACK", category: "TECH" },
    ]});
  }
  const [puzzle] = await prisma.$queryRawUnsafe<Puzzle[]>(
    `SELECT * FROM "Puzzle" ORDER BY RANDOM() LIMIT 1;`
  );
  const game = await prisma.game.create({ data: { playerId, puzzleId: puzzle.id } });
  const masked = maskPhrase(puzzle.phrase, new Set());
  return NextResponse.json({
    id: game.id,
    masked,
    category: puzzle.category,
    bank: game.bank,
    total: game.total,
    status: game.status,
  });
}
