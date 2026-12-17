import { NextResponse, type NextRequest } from "next/server";
import { ensureSeeded } from "@/lib/seed";
import { SiteSettings } from "@/models/SiteSettings";
import { processAndStoreUploadedImage } from "@/lib/media";
import { checkRateLimit, getAuthenticatedAdmin, getClientIp } from "@/lib/security";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`upload:${ip}`, 30, 60 * 1000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Upload rate limit reached. Please wait a moment." },
      { status: 429 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Expected multipart form data." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No image file provided." }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "Image must be between 1 byte and 10 MB." },
      { status: 400 }
    );
  }

  await ensureSeeded();
  const settings = await SiteSettings.findOne({ key: "primary" }).lean();

  const folderRaw = String(formData.get("folder") || "products");
  const folder =
    folderRaw === "brand" || folderRaw === "hero" ? folderRaw : "products";

  const enhanceParam = formData.get("enhance");
  const removeBgParam = formData.get("removeBg");
  const baseName = String(formData.get("baseName") || file.name.replace(/\.[^.]+$/, ""));

  const enhance =
    enhanceParam !== null
      ? enhanceParam === "true"
      : settings?.autoEnhanceUploads ?? true;

  const removeBg =
    removeBgParam !== null
      ? removeBgParam === "true"
      : settings?.autoRemoveBgDefault ?? false;

  const buffer = Buffer.from(await file.arrayBuffer());

  try {
    const processed = await processAndStoreUploadedImage(buffer, {
      folder,
      baseName,
      enhance,
      removeBg,
    });

    // If uploading a brand logo directly with setAsLogo=true, sync SiteSettings logo fields too
    if (folder === "brand" && formData.get("setAsLogo") === "true") {
      await SiteSettings.findOneAndUpdate(
        { key: "primary" },
        {
          $set: {
            logoUrl: processed.imageUrl,
            logoCupDecalUrl: processed.imageUrl,
          },
        }
      );
    }

    return NextResponse.json({ media: processed }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Failed to process uploaded image.",
      },
      { status: 400 }
    );
  }
}
