import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";

const UPLOADS_ROOT = path.resolve(process.cwd(), "uploads");

const MIME_BY_EXT: Record<string, string> = {
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
};

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string[] }> }
) {
  const { slug } = await context.params;
  if (!slug || slug.length === 0) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Strict path traversal prevention
  const safeParts = slug.map((part) => path.basename(part));
  const resolved = path.resolve(UPLOADS_ROOT, ...safeParts);
  if (!resolved.startsWith(UPLOADS_ROOT + path.sep)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const ext = path.extname(resolved).toLowerCase();
  const contentType = MIME_BY_EXT[ext];
  if (!contentType) {
    return NextResponse.json({ error: "Unsupported media type" }, { status: 404 });
  }

  try {
    const fileBuf = await fs.readFile(resolved);
    return new NextResponse(fileBuf, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Media file not found" }, { status: 404 });
  }
}
