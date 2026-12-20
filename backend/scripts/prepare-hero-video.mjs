import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
import sharp from "sharp";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, "..", "..");
const SRC_VIDEO = path.join(PROJECT_ROOT, "frontend", "images-LD-coffee", "gemini_generated_video_39533ce6.mp4");
const MEDIA_DIR = path.join(PROJECT_ROOT, "frontend", "public", "media");
const OUT_LOOP_VIDEO = path.join(MEDIA_DIR, "hero-coffee-loop.mp4");
const OUT_MOBILE_LOOP_VIDEO = path.join(MEDIA_DIR, "hero-coffee-loop-mobile.mp4");
const OUT_POSTER = path.join(MEDIA_DIR, "hero-poster.jpg");

async function resolveFfmpegPath() {
  try {
    const ffmpegMod = await import("ffmpeg-static");
    if (ffmpegMod.default) return ffmpegMod.default;
  } catch {
    // Optional dependency; fall back to system ffmpeg binary on PATH
  }
  return "ffmpeg";
}

function buildLoopFilter(width, height) {
  // Source clip is 24fps (10.0s / 240 frames). Keeping native 24fps with
  // exact 1.0s fade crossfade [1.0..10.0] + [0.0..1.0] yields 9.000s (216 frames),
  // which divides cleanly by a 24-frame (1s) IDR GOP for zero-hitch looping.
  return [
    `[0:v]crop=1110:624:0:16,scale=${width}:${height}:flags=lanczos,fps=24,format=yuv420p,split=2[vA][vB]`,
    "[vA]trim=start=1.0:end=10.0,setpts=PTS-STARTPTS[main]",
    "[vB]trim=start=0.0:end=1.0,setpts=PTS-STARTPTS[tail]",
    "[main][tail]xfade=transition=fade:duration=1.0:offset=8.0,format=yuv420p[outv]",
  ].join(";");
}

function encodeLoopVideo(ffmpegPath, { width, height, crf, maxrate, bufsize, profile, level, outPath }) {
  execFileSync(
    ffmpegPath,
    [
      "-y",
      "-i",
      SRC_VIDEO,
      "-filter_complex",
      buildLoopFilter(width, height),
      "-map",
      "[outv]",
      "-an",
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-profile:v",
      profile,
      "-level",
      level,
      "-pix_fmt",
      "yuv420p",
      "-crf",
      String(crf),
      "-maxrate",
      maxrate,
      "-bufsize",
      bufsize,
      "-g",
      "24",
      "-keyint_min",
      "24",
      "-sc_threshold",
      "0",
      "-force_key_frames",
      "expr:gte(t,n_forced*1)",
      "-movflags",
      "+faststart",
      outPath,
    ],
    { stdio: "inherit" }
  );
}

async function main() {
  const ffmpegPath = await resolveFfmpegPath();

  await fs.mkdir(MEDIA_DIR, { recursive: true });

  // Desktop 720p24 seamless loop (~1.1-1.5 MB)
  encodeLoopVideo(ffmpegPath, {
    width: 1280,
    height: 720,
    crf: 23,
    maxrate: "1400k",
    bufsize: "2800k",
    profile: "high",
    level: "4.0",
    outPath: OUT_LOOP_VIDEO,
  });

  // Mobile / light 480p24 seamless loop (~500-750 KB)
  encodeLoopVideo(ffmpegPath, {
    width: 854,
    height: 480,
    crf: 25,
    maxrate: "750k",
    bufsize: "1500k",
    profile: "main",
    level: "3.1",
    outPath: OUT_MOBILE_LOOP_VIDEO,
  });

  const tempPosterPng = path.join(MEDIA_DIR, ".tmp-hero-poster.png");
  execFileSync(
    ffmpegPath,
    ["-y", "-ss", "7.1", "-i", OUT_LOOP_VIDEO, "-vframes", "1", tempPosterPng],
    { stdio: "inherit" }
  );
  await sharp(tempPosterPng).jpeg({ quality: 84, mozjpeg: true }).toFile(OUT_POSTER);
  await fs.unlink(tempPosterPng);

  const journeyStills = [
    { ts: "0.2", out: path.join(MEDIA_DIR, "journey-harvest.jpg") },
    { ts: "4.5", out: path.join(MEDIA_DIR, "journey-roast.jpg") },
  ];
  for (const item of journeyStills) {
    const tmp = path.join(MEDIA_DIR, ".tmp-journey-still.png");
    execFileSync(
      ffmpegPath,
      ["-y", "-ss", item.ts, "-i", OUT_LOOP_VIDEO, "-vframes", "1", tmp],
      { stdio: "inherit" }
    );
    await sharp(tmp).jpeg({ quality: 86, mozjpeg: true }).toFile(item.out);
    await fs.unlink(tmp);
  }

  console.log("Generated dual desktop/mobile seamless hero videos & stills in frontend/public/media.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
