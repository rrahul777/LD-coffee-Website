import { NextResponse } from "next/server";
import { ensureSeeded } from "@/lib/seed";
import { Product } from "@/models/Product";

export async function GET() {
  try {
    await ensureSeeded();
    const productCount = await Product.countDocuments({ isActive: true });
    return NextResponse.json({
      status: "ok",
      database: "connected",
      activeProducts: productCount,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: "error",
        database: "disconnected",
        error: err instanceof Error ? err.message : "Database check failed",
      },
      { status: 500 }
    );
  }
}
