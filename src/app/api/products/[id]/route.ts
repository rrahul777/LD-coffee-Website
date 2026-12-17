import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { ensureSeeded } from "@/lib/seed";
import { Product } from "@/models/Product";
import { productSchema } from "@/lib/validation";
import { computeEffectiveNprPrice, getEffectiveRates } from "@/lib/currency";
import { getAuthenticatedAdmin } from "@/lib/security";

export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = productSchema.partial().safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update fields." },
      { status: 400 }
    );
  }

  await ensureSeeded();
  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: parsed.data },
    { new: true }
  ).lean();

  if (!updated) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const rates = await getEffectiveRates(false);
  return NextResponse.json({
    product: {
      ...updated,
      _id: String(updated._id),
      effectivePriceNpr: computeEffectiveNprPrice(updated, rates),
    },
  });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  await ensureSeeded();
  const deleted = await Product.findByIdAndDelete(id);
  if (!deleted) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, id });
}
