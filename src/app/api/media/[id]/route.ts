import { NextResponse } from "next/server";
import { getMediaById } from "@/lib/mediaStore";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: { id: string } }
) {
  const id = context.params?.id;
  if (!id) {
    return new NextResponse("Not found", { status: 404 });
  }

  const media = await getMediaById(id);
  if (!media) {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(new Uint8Array(media.buffer), {
    status: 200,
    headers: {
      "Content-Type": media.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
