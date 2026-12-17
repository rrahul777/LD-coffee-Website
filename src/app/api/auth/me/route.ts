import { NextResponse } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/security";

export async function GET() {
  const session = await getAuthenticatedAdmin();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ user: session });
}
