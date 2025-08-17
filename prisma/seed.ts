// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

// Pick a stable UUID for the default player so your API can use it.
const DEFAULT_PLAYER_ID = "00000000-0000-0000-0000-000000000001";

async function main() {
  // 1) Ensure a default player exists
  await prisma.player.upsert({
    where: { id: DEFAULT_PLAYER_ID },
    update: {},
    create: { id: DEFAULT_PLAYER_ID, createdAt: new Date() },
  });

  // 2) Ensure we have some puzzles (note: Puzzle requires phrase + category)
  const puzzleCount = await prisma.puzzle.count();
  if (puzzleCount === 0) {
    await prisma.puzzle.createMany({
      data: [
        { phrase: "HELLO WORLD", category: "General" },
        { phrase: "WHEEL OF TOWN", category: "Game" },
        { phrase: "NEXT JS TURBOPACK", category: "Tech" },
      ],
      skipDuplicates: true,
    });
  }

  console.log("Seed complete. Default player:", DEFAULT_PLAYER_ID);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
