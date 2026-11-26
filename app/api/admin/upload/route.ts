import { NextResponse } from "next/server";
import { cloud, cloudReady, mediaKind } from "@/lib/cloudinary";
import { currentAdmin } from "@/lib/permissions";
import { db } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { siteUrl } from "@/lib/content";
export async function POST(request: Request) {
  const json = (message: string, status: number) =>
    NextResponse.json({ message }, { status });
  const origin = request.headers.get("origin");
  if (
    !origin ||
    ![new URL(request.url).origin, new URL(siteUrl()).origin].includes(origin)
  )
    return json("Invalid origin.", 403);
  const user = await currentAdmin();
  if (!user) return json("Access denied.", 403);
  if (!cloudReady) return json("Cloudinary is not configured.", 503);
  if (Number(request.headers.get("content-length")) > 4_000_000)
    return json(
      "Use an asset under 3.8 MB or paste an existing Cloudinary URL.",
      413,
    );
  if (!(await rateLimit("admin-upload", user.id, 80, 10)))
    return json("Upload limit reached. Try again soon.", 429);
  try {
    const form = await request.formData(),
      file = form.get("file"),
      expected = form.get("kind");
    if (!(file instanceof File) || file.size < 12 || file.size > 3_800_000)
      return json("Select a file under 3.8 MB.", 422);
    const bytes = Buffer.from(await file.arrayBuffer()),
      kind = mediaKind(bytes);
    if (!kind || kind !== expected)
      return json(
        "Use a JPEG, PNG, WebP, MP4 or WebM file matching the media type.",
        422,
      );
    const result = await new Promise<{ secure_url: string; public_id: string }>(
      (resolve, reject) => {
        const stream = cloud.uploader.upload_stream(
          {
            resource_type: kind,
            folder: "starshine",
            allowed_formats:
              kind === "video"
                ? ["mp4", "webm"]
                : ["jpg", "jpeg", "png", "webp"],
          },
          (error, item) => (error || !item ? reject(error) : resolve(item)),
        );
        stream.end(bytes);
      },
    );
    await db.auditLog.create({
      data: {
        userId: user.id,
        entity: "media",
        action: "UPLOAD",
        recordId: result.public_id,
      },
    });
    return NextResponse.json({ url: result.secure_url });
  } catch {
    return json("The asset could not be uploaded.", 502);
  }
}
