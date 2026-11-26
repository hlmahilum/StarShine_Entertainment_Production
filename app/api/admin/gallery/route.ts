import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/prisma";
import { currentAdmin } from "@/lib/permissions";
import { siteUrl } from "@/lib/content";
export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (
    !origin ||
    ![new URL(request.url).origin, new URL(siteUrl()).origin].includes(origin)
  )
    return new NextResponse(null, { status: 403 });
  const user = await currentAdmin();
  if (!user) return new NextResponse(null, { status: 403 });
  const schema = z.object({
    albumId: z.string().regex(/^[\w-]{1,80}$/),
    url: z
      .string()
      .max(500)
      .regex(/^https:\/\/res\.cloudinary\.com\/[\w-]+\/image\/upload\//),
  });
  try {
    const { albumId, url } = schema.parse(await request.json());
    await db.$transaction(async (tx) => {
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${"order:photos:" + albumId}))`;
      const result = await tx.galleryImage.aggregate({
        where: { albumId },
        _max: { position: true },
      });
      const image = await tx.galleryImage.create({
        data: {
          albumId,
          url,
          caption: "",
          position: (result._max.position ?? -1) + 1,
        },
      });
      await tx.auditLog.create({
        data: {
          userId: user.id,
          entity: "photos",
          action: "CREATE",
          recordId: image.id,
        },
      });
    });
    return new NextResponse(null, { status: 201 });
  } catch {
    return new NextResponse(null, { status: 422 });
  }
}
