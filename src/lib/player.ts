import { cookies } from "next/headers";
import { prisma } from "@/lib/db";
import { v4 as uuid } from "uuid";

export async function getOrCreatePlayerId(): Promise<string> {
  const jar = await cookies(); // Next 15: await is correct
  let id = jar.get("playerId")?.value?.trim();

  if (!id) {
    id = uuid();
    jar.set("playerId", id, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    // ensure row exists for this brand-new id
    await prisma.player.create({ data: { id } });
  } else {
    // cookie might be from before a DB reset; make sure row exists
    await prisma.player.upsert({
      where: { id },
      update: {},
      create: { id },
    });
  }

  return id;
}
